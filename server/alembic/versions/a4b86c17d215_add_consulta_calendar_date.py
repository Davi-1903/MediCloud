"""Add an exact calendar date to appointments.

Revision ID: a4b86c17d215
Revises: ffe3c0908656
Create Date: 2026-12-04 16:16:00
"""
from typing import Sequence, Union

import sqlalchemy as sa

from alembic import op


revision: str = 'a4b86c17d215'
down_revision: Union[str, Sequence[str], None] = 'ffe3c0908656'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'consultas',
        sa.Column(
            'dia',
            sa.Enum('DOMINGO', 'SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', name='days'),
            nullable=True,
        ),
    )


def downgrade() -> None:
    op.drop_column('consultas', 'dia')