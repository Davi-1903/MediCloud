from datetime import date

from pydantic import BaseModel, ConfigDict, EmailStr

from models.prontuario import SangueType, SexoType
from schemas.patient import PatientRead


class ProntuarioBase(BaseModel):
    peso: float | None = None
    altura: float | None = None
    alergias: str | None = None
    sexo: SexoType | None = None
    tipo_sanguineo: SangueType | None = None


class ProntuarioCreate(ProntuarioBase):
    patient_id: int


class ProntuarioRead(ProntuarioBase):
    id: int
    patient_id: int
    patient: PatientRead

    model_config = ConfigDict(from_attributes=True)


class ProntuarioUpdate(ProntuarioBase):
    name: str | None = None
    email: EmailStr | None = None
    tel: str | None = None
    birth_date: date | None = None
    cpf: str | None = None
    address: str | None = None
    model_config = ConfigDict(from_attributes=True)
