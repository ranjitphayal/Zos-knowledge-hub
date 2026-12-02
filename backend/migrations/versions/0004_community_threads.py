"""Add persistent community questions and threaded comments.

Revision ID: 0004_community_threads
Revises: 0003_quiz_progress
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_community_threads"
down_revision = "0003_quiz_progress"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "community_questions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("category", sa.String(length=24), nullable=False),
        sa.Column("title", sa.String(length=180), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_community_questions_user_id", "community_questions", ["user_id"])
    op.create_index("ix_community_questions_created_at", "community_questions", ["created_at"])

    op.create_table(
        "community_comments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("question_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("parent_id", sa.Integer(), nullable=True),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["question_id"], ["community_questions.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["parent_id"], ["community_comments.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_community_comments_question_id", "community_comments", ["question_id"])
    op.create_index("ix_community_comments_user_id", "community_comments", ["user_id"])
    op.create_index("ix_community_comments_parent_id", "community_comments", ["parent_id"])
    op.create_index("ix_community_comments_created_at", "community_comments", ["created_at"])


def downgrade():
    op.drop_index("ix_community_comments_created_at", table_name="community_comments")
    op.drop_index("ix_community_comments_parent_id", table_name="community_comments")
    op.drop_index("ix_community_comments_user_id", table_name="community_comments")
    op.drop_index("ix_community_comments_question_id", table_name="community_comments")
    op.drop_table("community_comments")
    op.drop_index("ix_community_questions_created_at", table_name="community_questions")
    op.drop_index("ix_community_questions_user_id", table_name="community_questions")
    op.drop_table("community_questions")
