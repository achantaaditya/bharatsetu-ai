"""add_otp_verifications

Revision ID: 7a8b9c0d1e2f
Revises: 53ae94125220
Create Date: 2026-09-28 20:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '7a8b9c0d1e2f'
down_revision: Union[str, Sequence[str], None] = '53ae94125220'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # Create otp_verifications table
    op.create_table(
        'otp_verifications',
        sa.Column('id', sa.String(length=36), primary_key=True),
        sa.Column('mobile', sa.String(length=20), nullable=False),
        sa.Column('otp_hash', sa.String(length=128), nullable=False),
        sa.Column('salt', sa.String(length=64), nullable=False),
        sa.Column('expires_at', sa.DateTime(), nullable=False),
        sa.Column('attempts', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('verified', sa.Boolean(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False)
    )
    op.create_index('ix_otp_verifications_mobile', 'otp_verifications', ['mobile'], unique=False)
    op.create_index('ix_otp_verifications_expires_at', 'otp_verifications', ['expires_at'], unique=False)
    op.create_index('ix_otp_mobile_expires', 'otp_verifications', ['mobile', 'expires_at'], unique=False)

    # Add is_phone_verified column to users if not exists
    try:
        op.add_column('users', sa.Column('is_phone_verified', sa.Boolean(), nullable=False, server_default='0'))
    except Exception:
        pass

def downgrade() -> None:
    op.drop_index('ix_otp_mobile_expires', table_name='otp_verifications')
    op.drop_index('ix_otp_verifications_expires_at', table_name='otp_verifications')
    op.drop_index('ix_otp_verifications_mobile', table_name='otp_verifications')
    op.drop_table('otp_verifications')
    try:
        op.drop_column('users', 'is_phone_verified')
    except Exception:
        pass
