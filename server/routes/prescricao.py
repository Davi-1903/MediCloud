from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_session
from models.consulta import Consulta, StatusType
from models.prescricao import Prescricao
from models.prescricao_medicamento import PrescricaoMedicamento
from models.prontuario import Prontuario
from models.user import User, UserType
from routes.user import get_current_user
from schemas.prescricao import PrescricaoCreate, PrescricaoRead


router = APIRouter(prefix='/prescricoes', tags=['prescricoes'])
SessionDep = Annotated[Session, Depends(get_session)]


@router.get('/{patient_id}', response_model=list[PrescricaoRead])
def get_prescricoes(session: SessionDep, patient_id: int, user: Annotated[User, Depends(get_current_user)]):
    if user.type != UserType.DOCTOR:
        raise HTTPException(status_code=403, detail='Você não tem permissão para acessar esses dados.')

    prescricoes = session.scalars(
        select(Prescricao)
        .join(Prescricao.prontuario)
        .join(Prescricao.consulta)
        .where(Prontuario.patient_id == patient_id, Consulta.patient_id == patient_id)
    ).all()

    if not prescricoes:
        raise HTTPException(status_code=404, detail='Prescrições não encontradas')

    return prescricoes


@router.get('', response_model=list[PrescricaoRead])
def get_prescricoes_me(session: SessionDep, user: Annotated[User, Depends(get_current_user)]):
    prescricoes = session.scalars(
        select(Prescricao).join(Prescricao.prontuario).where(Prontuario.patient_id == user.id)
    ).all()

    if not prescricoes:
        raise HTTPException(status_code=404, detail='Prescrições não encontradas')

    return prescricoes


@router.post('', response_model=PrescricaoRead)
def create_prescricao(
    session: SessionDep, prescricao: PrescricaoCreate, doctor: Annotated[User, Depends(get_current_user)]
):
    if doctor.type != UserType.DOCTOR:
        raise HTTPException(status_code=403, detail='Apenas médicos podem criar prescrições.')

    consulta = session.get(Consulta, prescricao.consulta_id)
    if not consulta:
        raise HTTPException(status_code=404, detail='Consulta não encontrada')

    if consulta.medico_id != doctor.id:
        raise HTTPException(status_code=403, detail='Consulta não realizada pelo médico')

    if consulta.status != 'atendido':
        raise HTTPException(status_code=400, detail='Não é possível criar a prescrição')

    prontuario = session.get(Prontuario, prescricao.prontuario_id)
    if not prontuario or prontuario.patient_id != consulta.patient_id:
        raise HTTPException(status_code=400, detail='Prontuário não corresponde ao paciente da consulta')

    prescricao_exists = session.scalar(select(Prescricao).where(Prescricao.consulta_id == consulta.id))
    if prescricao_exists:
        raise HTTPException(status_code=409, detail='Já existe uma prescrição cadastrada')

    try:
        new_prescricao = Prescricao(
            prontuario_id=prescricao.prontuario_id,
            consulta_id=prescricao.consulta_id,
            observacoes=prescricao.observacoes,
            exames=prescricao.exames,
            atestado=prescricao.atestado,
            prescricao_medicamentos=[PrescricaoMedicamento(**m.model_dump()) for m in prescricao.medicamentos],
        )
        session.add(new_prescricao)
        session.commit()
        session.refresh(new_prescricao)
        return new_prescricao

    except Exception:
        session.rollback()
        raise HTTPException(status_code=500, detail='Erro interno')
