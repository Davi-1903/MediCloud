from datetime import time

from pydantic import BaseModel, ConfigDict

from models.agenda import Days
from models.consulta import StatusType
from schemas.agenda import AgendaRead


class ConsultaBase(BaseModel):
    patient_id: int
    medico_id: int
    prescricao_id: int | None = None
    dia: Days
    hora: time
    temperatura: float | None = None
    pressao: float | None = None
    diagnostico: str | None = None
    sintomas: str | None = None
    status: StatusType = StatusType.PENDENTE


class ConsultaCreate(ConsultaBase):
    agenda_id: int | None = None


class ConsultaRead(ConsultaBase):
    id: int
    agenda: AgendaRead

    model_config = ConfigDict(from_attributes=True)
