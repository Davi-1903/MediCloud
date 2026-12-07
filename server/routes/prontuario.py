from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from database import get_session
from models.prontuario import Prontuario
from models.user import User, UserType
from routes.doctor import get_current_doctor
from routes.user import get_current_user
from schemas.prontuario import ProntuarioRead, ProntuarioUpdate


router = APIRouter(prefix='/prontuario', tags=['prontuario'])
SessionDep = Annotated[Session, Depends(get_session)]


@router.get('/{patient_id}', response_model=ProntuarioRead)
def get_prontuario(session: SessionDep, patient_id: int, user: Annotated[User, Depends(get_current_user)]):
    if user.type != UserType.DOCTOR:
        raise HTTPException(status_code=403, detail='Você não tem permissão para acessar esses dados.')

    prontuario = session.scalars(select(Prontuario).where(Prontuario.patient_id == patient_id)).first()
    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuário ou paciente não existentes')

    return prontuario


@router.get('', response_model=ProntuarioRead)
def get_prontuario_me(session: SessionDep, user: Annotated[User, Depends(get_current_user)]):
    prontuario = session.scalars(
        select(Prontuario).options(joinedload(Prontuario.patient)).where(Prontuario.patient_id == user.id)
    ).first()

    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuário não encontrado')

    return prontuario


@router.patch('', response_model=ProntuarioRead)
def update_prontuario(
    session: SessionDep, new_prontuario: ProntuarioUpdate, user: Annotated[User, Depends(get_current_user)]
):
    prontuario = session.scalar(
        select(Prontuario).options(joinedload(Prontuario.patient)).where(Prontuario.patient_id == user.id)
    )

    if prontuario is None:
        raise HTTPException(status_code=404, detail='Prontuario não encontrado')

    dados = new_prontuario.model_dump(exclude_unset=True)

    for campo, valor in dados.items():
        if campo in ['name', 'address', 'cpf', 'birth_date', 'tel', 'email']:
            setattr(prontuario.patient, campo, valor)
        else:
            setattr(prontuario, campo, valor)

    try:
        session.commit()

    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=409, detail='Problemas com os dados cadastrados')

    session.refresh(prontuario)
    return prontuario
