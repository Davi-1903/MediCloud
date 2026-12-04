from pydantic import ConfigDict

from schemas.user import UserBase, UserCreate, UserRead, UserType


class PatientRead(UserRead):
    model_config = ConfigDict(from_attributes=True)


class PatientCreate(UserCreate):
    pass


class PatientUpdate(UserBase):
    model_config = ConfigDict(from_attributes=True)
    