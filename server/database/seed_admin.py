from pwdlib import PasswordHash

from database import SessionLocal
from models.administrator import Administrator
from models.user import User
from utils import get_env


ph = PasswordHash.recommended()
PASSWORD_ADMIN = get_env('PASSWORD_ADMIN')


def seed_admin():
    password = ph.hash(PASSWORD_ADMIN)
    session = SessionLocal()
    try:
        existente = session.query(User).filter(User.email == 'admin@medicloud.com').first()
        if not existente:
            admin = Administrator(
                name='Administrador',
                email='admin@medicloud.com',
                password=password,
            )
            session.add(admin)
            session.commit()
    finally:
        session.close()
