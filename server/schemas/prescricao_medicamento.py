from pydantic import BaseModel, ConfigDict


class PrescricaoMedicamentoBase(BaseModel):
    medicamento: str 
    via: str
    posologia: str
    duracao: int


class PrescricaoMedicamentoCreate(PrescricaoMedicamentoBase):
    pass


class PrescricaoMedicamentoRead(PrescricaoMedicamentoBase):
    model_config = ConfigDict(from_attributes=True)
    prescricao_id: int
    id: int
