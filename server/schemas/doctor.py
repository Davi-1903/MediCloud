from models.doctor import Status
from schemas.agenda import AgendaRead
from schemas.user import UserCreate, UserRead


class DoctorRead(UserRead):
    specialty: str
    crm: str
    uf: str
    status: Status
    agenda: list[AgendaRead]


class DoctorCreate(UserCreate):
    specialty: str
    crm: str
    uf: str
