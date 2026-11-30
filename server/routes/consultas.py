from collections.abc import Sequence
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_session
from models.consulta import Consulta
from models.prontuario import Prontuario
from models.user import User
from routes.doctor import get_current_doctor
from routes.user import get_current_user
from schemas.consulta import ConsultaCreate, ConsultaRead


router = APIRouter(prefix='/appoitments', tags=['Consultas'])
SessionDep = Annotated[Session, Depends(get_session)]


@router.get('', response_model=Sequence[ConsultaRead])
def get_consultas(session: SessionDep, user: Annotated[User, Depends(get_current_user)]):
    return session.scalars(select(Consulta).where(Consulta.patient_id == user.id).order_by(Consulta.hora)).all()


@router.post('', response_model=ConsultaRead, status_code=201)
def create_consulta(
    session: SessionDep, new_consulta: ConsultaCreate, user: Annotated[User, Depends(get_current_user)]
):
    prontuario = session.scalar(select(Prontuario).where(Prontuario.patient_id == user.id))
    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuário do paciente não encontrado')

    try:
        consulta = Consulta(
            patient_id=new_consulta.patient_id,
            medico_id=new_consulta.medico_id,
            prontuario_id=prontuario.id,
        )
        session.add(consulta)
        session.commit()
        session.refresh(consulta)
        return consulta

    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=409, detail='A consulta já está marcada')


@router.put('/{id}', response_model=ConsultaRead)
def update_consulta(
    session: SessionDep, id: int, new_consulta: ConsultaCreate, doctor: Annotated[User, Depends(get_current_doctor)]
):
    consulta = session.scalar(select(Consulta).where(Consulta.id == id).where(Consulta.medico_id == doctor.id))
    if consulta is None:
        raise HTTPException(status_code=404, detail='Consulta não encontrada')

    if new_consulta.data is None or new_consulta.hora is None:
        raise HTTPException(status_code=400, detail='Informações não enviadas')

    try:
        consulta.data = new_consulta.data
        consulta.hora = new_consulta.hora
        session.commit()
        session.refresh(consulta)
        return consulta

    except Exception:
        session.rollback()
        raise HTTPException(status_code=500, detail='Ocorreu um erro interno')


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
