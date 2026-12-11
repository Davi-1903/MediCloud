from pydantic import BaseModel, ConfigDict

from schemas.consulta import ConsultaRead
from schemas.prescricao_medicamento import PrescricaoMedicamentoCreate, PrescricaoMedicamentoRead


class PrescricaoBase(BaseModel):
    prontuario_id: int
    consulta_id: int
    observacoes: str | None = None
    exames: str | None = None
    atestado: int | None = None


class PrescricaoCreate(PrescricaoBase):
    medicamentos: list[PrescricaoMedicamentoCreate] = []
    

class PrescricaoRead(PrescricaoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    prescricao_medicamentos: list[PrescricaoMedicamentoRead]
    consulta: ConsultaRead
