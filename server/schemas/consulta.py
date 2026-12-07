from datetime import date, time

from pydantic import BaseModel, ConfigDict

from models.agenda import Days
from models.consulta import StatusType
from schemas.agenda import AgendaRead
from schemas.doctor import DoctorRead
from schemas.patient import PatientRead


class ConsultaBase(BaseModel):
    patient_id: int
    medico_id: int
    prescricao_id: int | None = None
    dia: Days | None = None
    data: date | None = None
    hora: time
    temperatura: float | None = None
    pressao: float | None = None
    diagnostico: str | None = None
    sintomas: str | None = None
    status: StatusType = StatusType.PENDENTE


class ConsultaCreate(BaseModel):
    medico_id: int
    data: date
    hora: time
    agenda_id: int


class ConsultaRead(ConsultaBase):
    id: int
    patient: PatientRead
    agenda: AgendaRead
    doctor: DoctorRead

    model_config = ConfigDict(from_attributes=True)


class ConsultaSlot(BaseModel):
    hora: time
    agenda_id: int
