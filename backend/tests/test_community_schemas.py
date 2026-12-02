import pytest
from pydantic import ValidationError

from app.schemas import CommunityCommentCreate, CommunityQuestionCreate


def test_community_question_accepts_supported_categories():
    question = CommunityQuestionCreate(
        title="How should JES2 output be reviewed?",
        body="I am learning batch operations and want to understand the output safely.",
        category="zos",
    )

    assert question.category == "zos"


def test_community_question_rejects_unknown_category_and_oversized_content():
    with pytest.raises(ValidationError):
        CommunityQuestionCreate(
            title="How should JES2 output be reviewed?",
            body="I am learning batch operations and want to understand the output safely.",
            category="unknown",
        )

    with pytest.raises(ValidationError):
        CommunityQuestionCreate(
            title="A" * 181,
            body="I am learning batch operations and want to understand the output safely.",
        )


def test_community_comment_rejects_boolean_parent_ids():
    with pytest.raises(ValidationError):
        CommunityCommentCreate(body="Here is an answer.", parent_id=True)
