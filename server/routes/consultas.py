from collections.abc import Sequence
from datetime import date, time
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from database import get_session
from models.agenda import Agenda, Days, HorarioType
from models.consulta import Consulta, StatusType
from models.prontuario import Prontuario
from models.user import User, UserType
from routes.user import get_current_user
from schemas.consulta import ConsultaCreate, ConsultaRead, ConsultaSlot


router = APIRouter(prefix='/appoitments', tags=['Consultas'])
SessionDep = Annotated[Session, Depends(get_session)]


@router.get('', response_model=Sequence[ConsultaRead])
def get_consultas_me(session: SessionDep, user: Annotated[User, Depends(get_current_user)]):
    return session.scalars(
        select(Consulta)
        .join(Consulta.patient)
        .where(
            or_(
                Consulta.patient_id == user.id,
                Consulta.medico_id == user.id,
            )
        )
        .order_by(Consulta.data, Consulta.hora)
    ).all()


@router.get('/availability', response_model=Sequence[ConsultaSlot])
def get_available_slots(
    session: SessionDep,
    doctor_id: int,
    data: date,
    type: HorarioType,
    user: Annotated[User, Depends(get_current_user)],
):
    weekday = (
        Days.SEGUNDA,
        Days.TERCA,
        Days.QUARTA,
        Days.QUINTA,
        Days.SEXTA,
        Days.SABADO,
        Days.DOMINGO,
    )[data.weekday()]
    agendas = session.scalars(
        select(Agenda)
        .where(Agenda.doctor_id == doctor_id, Agenda.date == weekday, Agenda.type == type)
        .order_by(Agenda.start_time)
    ).all()
    if not agendas:
        return []

    occupied_times = set(
        session.scalars(
            select(Consulta.hora).where(
                Consulta.medico_id == doctor_id,
                Consulta.data == data,
                Consulta.status != StatusType.CANCELADO,
            )
        ).all()
    )
    slots = []
    added_times = set()
    for agenda in agendas:
        start = agenda.start_time.hour * 60 + agenda.start_time.minute
        end = agenda.end_time.hour * 60 + agenda.end_time.minute
        for minutes in range(start, end, 30):
            slot_time = time(minutes // 60, minutes % 60)
            if slot_time not in occupied_times and slot_time not in added_times:
                slots.append({'hora': slot_time, 'agenda_id': agenda.id})
                added_times.add(slot_time)
    return slots


@router.get('/{patient_id}', response_model=Sequence[ConsultaRead])
def get_consultas(session: SessionDep, patient_id, user: Annotated[User, Depends(get_current_user)]):
    if user.type == UserType.DOCTOR:
        consultas = session.scalars(
            select(Consulta)
            .join(Consulta.patient)
            .where(
                Consulta.patient_id == patient_id,
                Consulta.medico_id == user.id,
            )
            .order_by(Consulta.data, Consulta.hora)
        ).all()

        return consultas

    raise HTTPException(status_code=500, detail='Você não tem permissão para visualizar as consultas')


@router.post('')
def create_consulta(
    session: SessionDep, new_consulta: ConsultaCreate, user: Annotated[User, Depends(get_current_user)]
):
    prontuario = session.scalar(select(Prontuario).where(Prontuario.patient_id == user.id))
    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuário do paciente não encontrado')

    PATIENT_REQUIRED = ['cpf', 'tel', 'address', 'birth_date']

    PRONTUARIO_REQUIRED = ['peso', 'altura', 'sexo']

    faltando = [c for c in PATIENT_REQUIRED if not getattr(prontuario.patient, c)]
    faltando += [c for c in PRONTUARIO_REQUIRED if not getattr(prontuario, c)]

    if faltando:
        raise HTTPException(
            status_code=403,
            detail={
                'code': 'INCOMPLETE_REGISTRATION',
                'message': 'Dados cadastrais incompletos. Complete seu prontuário.',
                'fields': faltando,
            },
        )

    appointment_date: date = new_consulta.data
    if appointment_date < date.today():
        raise HTTPException(status_code=400, detail='Não é possível agendar uma consulta em uma data passada')

    weekday = (
        Days.SEGUNDA,
        Days.TERCA,
        Days.QUARTA,
        Days.QUINTA,
        Days.SEXTA,
        Days.SABADO,
        Days.DOMINGO,
    )[appointment_date.weekday()]
    agenda = session.scalar(
        select(Agenda).where(
            Agenda.id == new_consulta.agenda_id,
            Agenda.doctor_id == new_consulta.medico_id,
            Agenda.date == weekday,
        )
    )
    if agenda is None:
        raise HTTPException(status_code=400, detail='A agenda não está disponível na data selecionada')

    hora = new_consulta.hora
    if not agenda.start_time <= hora < agenda.end_time:
        raise HTTPException(status_code=400, detail='O horário selecionado está fora do expediente')
    appointment_minutes = hora.hour * 60 + hora.minute
    agenda_start_minutes = agenda.start_time.hour * 60 + agenda.start_time.minute
    if hora.second or hora.microsecond or (appointment_minutes - agenda_start_minutes) % 30:
        raise HTTPException(status_code=400, detail='O horário selecionado não corresponde a um horário disponível')

    occupied_appointment = session.scalar(
        select(Consulta.id).where(
            Consulta.medico_id == new_consulta.medico_id,
            Consulta.data == appointment_date,
            Consulta.hora == hora,
            Consulta.status != StatusType.CANCELADO,
        )
    )
    if occupied_appointment is not None:
        raise HTTPException(status_code=409, detail='O horário selecionado já está ocupado')

    try:
        consulta = Consulta(
            patient_id=user.id,
            medico_id=new_consulta.medico_id,
            dia=weekday,
            data=appointment_date,
            hora=hora,
            prontuario=prontuario,
            agenda=agenda,
        )
        session.add(consulta)
        session.commit()
        session.refresh(consulta)
        return consulta

    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=409, detail='A consulta já está marcada')


@router.delete('/{id}', response_model=ConsultaRead)
def delete_consulta(session: SessionDep, id: int, user: Annotated[User, Depends(get_current_user)]):
    consulta = session.scalar(select(Consulta).where(Consulta.id == id, Consulta.patient_id == user.id))
    if consulta is None:
        raise HTTPException(status_code=404, detail='Consulta não encontrada')

    deleted_consulta = ConsultaRead.model_validate(consulta)
    try:
        session.delete(consulta)
        session.commit()
        return deleted_consulta

    except SQLAlchemyError as error:
        session.rollback()
        raise HTTPException(status_code=500, detail='Não foi possível apagar a consulta') from error
