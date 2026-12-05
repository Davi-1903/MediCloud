from dotenv import load_dotenv
from pwdlib import PasswordHash
from sqlalchemy import select

from database import SessionLocal
from models.administrator import Administrator
from utils import get_env


load_dotenv()

ph = PasswordHash.recommended()
PASSWORD_ADMIN = get_env('PASSWORD_ADMIN')


def seed_admin():
    password_hash = ph.hash(PASSWORD_ADMIN)

    with SessionLocal() as session:
        existente = session.scalar(select(Administrator).where(Administrator.email == 'admin@medicloud.com'))
        if existente is None:
            admin = Administrator(
                name='Administrador',
                email='admin@medicloud.com',
                password=password_hash,
            )
            session.add(admin)
            session.commit()
