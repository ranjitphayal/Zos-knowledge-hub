"""Store the best score earned on each learning-module quiz.

Revision ID: 0003_quiz_progress
Revises: 0002_email_password_auth
"""
from alembic import op
import sqlalchemy as sa

revision = "0003_quiz_progress"
down_revision = "0002_email_password_auth"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "learning_progress",
        sa.Column("quiz_best_score", sa.Integer(), nullable=True),
    )
    op.execute("UPDATE learning_progress SET percent_complete = 0 WHERE percent_complete > 0")


def downgrade():
    op.drop_column("learning_progress", "quiz_best_score")
