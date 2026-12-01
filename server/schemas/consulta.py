from pydantic import BaseModel, ConfigDict

from models.consulta import StatusType


class ConsultaBase(BaseModel):
    patient_id: int
    medico_id: int
    prescricao_id: int | None = None
    dia: str
    hora: str
    temperatura: float | None = None
    pressao: float | None = None
    diagnostico: str | None = None
    sintomas: str | None = None
    status: StatusType = StatusType.PENDENTE


class ConsultaCreate(ConsultaBase):
    pass


class ConsultaRead(ConsultaBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
