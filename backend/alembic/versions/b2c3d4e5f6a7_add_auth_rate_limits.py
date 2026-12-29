"""add auth_rate_limits table

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-12-29 12:55:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = "b2c3d4e5f6a7"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create auth_rate_limits table for persistent OTP throttling."""
    op.create_table(
        "auth_rate_limits",
        sa.Column("rate_key", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("timestamps", sa.JSON(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("rate_key"),
    )


def downgrade() -> None:
    """Drop auth_rate_limits table."""
    op.drop_table("auth_rate_limits")
