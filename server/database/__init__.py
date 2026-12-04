from collections.abc import Generator
from typing import Any

from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from utils import create_url, get_database_connection


DATABASE_URI = create_url()
engine = get_database_connection(url=DATABASE_URI)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


def init_database():
    Base.metadata.create_all(engine)


def get_session() -> Generator[Session, Any, None]:
    with SessionLocal(bind=engine) as session:
        yield session
