import enum
from datetime import date

from sqlalchemy import Date, Enum, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class UserType(str, enum.Enum):
    ADMIN = 'administrator'
    DOCTOR = 'doctor'
    PATIENT = 'patient'


class User(Base):
    __tablename__ = 'users'

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(150), nullable=False, unique=True, index=True)
    password: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[UserType] = mapped_column(Enum(UserType), nullable=False)
    tel: Mapped[str | None] = mapped_column(String(11), default=None)
    cpf: Mapped[str | None] = mapped_column(String(11), default=None, unique=True)
    birth_date: Mapped[date | None] = mapped_column(Date, default=None)
    address: Mapped[str | None] = mapped_column(String(200), default=None)

    __mapper_args__ = {'polymorphic_on': 'type', 'polymorphic_identity': None}

    __table_args__ = (Index('ix_users_fulltext', 'name', 'email', mysql_prefix='FULLTEXT'),)
