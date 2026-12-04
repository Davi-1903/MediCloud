from collections.abc import Sequence
from datetime import time
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_session
from models.agenda import Agenda, Days
from models.consulta import Consulta
from models.prontuario import Prontuario
from models.user import User
from routes.user import get_current_user
from schemas.consulta import ConsultaCreate, ConsultaRead


router = APIRouter(prefix='/appoitments', tags=['Consultas'])
SessionDep = Annotated[Session, Depends(get_session)]


@router.get('', response_model=Sequence[ConsultaRead])
def get_consultas(session: SessionDep, user: Annotated[User, Depends(get_current_user)]):
    return session.scalars(select(Consulta).where(Consulta.patient_id == user.id).order_by(Consulta.hora)).all()


@router.post('')
def create_consulta(
    session: SessionDep, new_consulta: ConsultaCreate, user: Annotated[User, Depends(get_current_user)]
):
    prontuario = session.scalar(select(Prontuario).where(Prontuario.patient_id == user.id))
    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuário do paciente não encontrado')

    dia = Days(new_consulta.dia)
    hora = time(*map(int, new_consulta.hora.split(':')))
    agenda_stmt = select(Agenda).where(Agenda.doctor_id == new_consulta.medico_id, Agenda.date == dia)
    if new_consulta.agenda_id is not None:
        agenda_stmt = agenda_stmt.where(Agenda.id == new_consulta.agenda_id)
    agendas = session.scalars(agenda_stmt.order_by(Agenda.start_time)).all()
    agenda = next((item for item in agendas if item.start_time <= hora < item.end_time), None)
    if agenda is None:
        raise HTTPException(status_code=400, detail='O horário selecionado não está disponível')

    try:
        consulta = Consulta(
            patient_id=new_consulta.patient_id,
            medico_id=new_consulta.medico_id,
            dia=dia,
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
    consulta = session.scalar(select(Consulta).where(Consulta.id == id).where(Consulta.medico_id == user.id))
    if consulta is None:
        raise HTTPException(status_code=404, detail='Agenda não encontrada')

    try:
        session.delete(consulta)
        session.commit()
        return consulta

    except Exception:
        session.rollback()
        raise HTTPException(status_code=500, detail='Ocorreu um erro interno')
