"""add plan lifecycle and pot spatial fields

Revision ID: a1b2c3d4e5f6
Revises: e072bd407c96
Create Date: 2026-12-28 11:52:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "e072bd407c96"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema with plan lifecycle status, spatial layout, and pot links."""
    op.add_column(
        "saved_plans",
        sa.Column("status", sqlmodel.sql.sqltypes.AutoString(), nullable=False, server_default="draft"),
    )
    op.add_column(
        "saved_plans",
        sa.Column("layout", sa.JSON(), nullable=False, server_default="{}"),
    )

    op.add_column(
        "pots",
        sa.Column("plan_id", sa.Uuid(), nullable=True),
    )
    op.add_column(
        "pots",
        sa.Column("sunlight_band", sqlmodel.sql.sqltypes.AutoString(), nullable=False, server_default="full"),
    )
    op.add_column(
        "pots",
        sa.Column("x_pct", sa.Float(), nullable=True),
    )
    op.add_column(
        "pots",
        sa.Column("y_pct", sa.Float(), nullable=True),
    )
    op.create_index(op.f("ix_pots_plan_id"), "pots", ["plan_id"], unique=False)
    op.create_foreign_key(
        "fk_pots_plan_id_saved_plans",
        "pots",
        "saved_plans",
        ["plan_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    """Revert plan lifecycle and pot spatial columns."""
    op.drop_constraint("fk_pots_plan_id_saved_plans", "pots", type_="foreignkey")
    op.drop_index(op.f("ix_pots_plan_id"), table_name="pots")
    op.drop_column("pots", "y_pct")
    op.drop_column("pots", "x_pct")
    op.drop_column("pots", "sunlight_band")
    op.drop_column("pots", "plan_id")

    op.drop_column("saved_plans", "layout")
    op.drop_column("saved_plans", "status")
