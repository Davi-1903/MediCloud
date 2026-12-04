from datetime import datetime, timedelta, timezone
from os import getenv
from time import sleep

from dotenv import load_dotenv
from fastapi import HTTPException
from jwt import ExpiredSignatureError, InvalidTokenError, decode, encode
from sqlalchemy import Engine, create_engine, text
from sqlalchemy.exc import OperationalError


load_dotenv()


def get_env(key: str, default: str | None = None) -> str:
    value = getenv(key)
    if value is not None and value != '':
        return value
    if default is not None:
        return default
    raise ValueError(f'A variável de ambiente "{key}" não foi definida ou está vazia')


def create_url() -> str:
    user = get_env('DB_USER')
    password = get_env('DB_PASSWORD', '')
    host = get_env('DB_HOST')
    port = get_env('DB_PORT')
    database = get_env('DB_NAME')

    if password:
        return f'mysql+pymysql://{user}:{password}@{host}:{port}/{database}'
    return f'mysql+pymysql://{user}@{host}:{port}/{database}'


def get_database_connection(**kwargs) -> Engine:
    for n in range(10):
        try:
            engine = create_engine(**kwargs)
            with engine.connect() as connection:
                connection.execute(text('SELECT 1'))
            return engine
        except OperationalError:
            sleep(5)
    raise RuntimeError('Não foi possível conectar ao banco de dados após 10 tentativas')


def create_access_token(data: dict) -> str:
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=float(get_env('TOKEN_EXPIRE_MINUTES', '60')))
    payload.update({'exp': expire, 'type': 'access'})
    return encode(payload, get_env('SECRET_KEY'), algorithm=get_env('ALGORITHM'))


def decode_access_token(token: str) -> str:
    try:
        payload = decode(token, get_env('SECRET_KEY'), algorithms=[get_env('ALGORITHM')])
    except ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Token espirado')
    except InvalidTokenError:
        raise HTTPException(status_code=401, detail='Token inválido')

    if payload.get('type') != 'access':
        raise HTTPException(status_code=401, detail='Token inválido')

    email = payload.get('sub')
    if email is None:
        raise HTTPException(status_code=401, detail='Token inválido')
    return email


def create_refresh_token(data: dict) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=float(get_env('REFRESH_TOKEN_EXPIRE_DAYS', '7')))
    payload = data.copy()
    if payload.get('sub') is not None:
        payload['sub'] = str(payload['sub'])
    payload.update({'exp': expire, 'type': 'refresh'})
    return encode(payload, get_env('SECRET_KEY'), algorithm=get_env('ALGORITHM'))


def decode_refresh_token(token: str) -> str:
    try:
        payload = decode(token, get_env('SECRET_KEY'), algorithms=[get_env('ALGORITHM')])
    except ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Refresh token expirado')
    except InvalidTokenError:
        raise HTTPException(status_code=401, detail='Refresh token inválido')

    if payload.get('type') != 'refresh':
        raise HTTPException(status_code=401, detail='Token inválido')

    email = payload.get('sub')
    if email is None:
        raise HTTPException(status_code=401, detail='Refresh token inválido')
    return email
