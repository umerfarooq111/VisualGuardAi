"""Create missing task table when needed; add per-task inference size and outputs."""
from alembic import op
import sqlalchemy as sa

revision = "vg20261119_retry_size"
down_revision = "e20d7c236168"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "PROCESSING_TASK" not in inspector.get_table_names():
        op.create_table(
            "PROCESSING_TASK",
            sa.Column("task_id", sa.Integer(), primary_key=True, autoincrement=True),
            sa.Column("media_id", sa.Integer(), sa.ForeignKey("Media.media_id", ondelete="CASCADE"), nullable=False),
            sa.Column("status", sa.String(20), nullable=False, server_default="pending"),
            sa.Column("progress", sa.Double(), nullable=True, server_default="0"),
            sa.Column("protection_type", sa.String(50), nullable=False),
            sa.Column("blur_intensity", sa.Double(), nullable=True),
            sa.Column("error_message", sa.Text(), nullable=True),
            sa.Column("created_at", sa.DateTime(), nullable=True),
            sa.Column("updated_at", sa.DateTime(), nullable=True),
        )
    columns = {c["name"] for c in sa.inspect(bind).get_columns("PROCESSING_TASK")}
    if "image_size" not in columns:
        op.add_column("PROCESSING_TASK", sa.Column("image_size", sa.Integer(), nullable=False, server_default="640"))
    columns = {c["name"] for c in sa.inspect(bind).get_columns("PROCESSED_MEDIA")}
    if "task_id" not in columns:
        op.add_column("PROCESSED_MEDIA", sa.Column("task_id", sa.Integer(), nullable=True))
        op.create_foreign_key("fk_processed_media_task", "PROCESSED_MEDIA", "PROCESSING_TASK", ["task_id"], ["task_id"], ondelete="SET NULL")
        op.create_index("ix_PROCESSED_MEDIA_task_id", "PROCESSED_MEDIA", ["task_id"])
    # Old outputs stay unassigned: do not guess which task produced them.


def downgrade():
    raise RuntimeError("This additive migration has no automatic destructive downgrade.")
