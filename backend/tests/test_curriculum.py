import asyncio
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from app import curriculum
from app.main import COURSES, submit_learning_quiz
from app.models import LearningActivity, LearningProgress
from app.schemas import QuizSubmission


def _answer_key(course_slug: str) -> dict[str, int]:
    questions = curriculum._QUIZ_DATA[course_slug]
    presented = curriculum.quiz_for_course(course_slug)
    return {
        question["id"]: question["options"].index(options[correct_index])
        for question, (_, options, correct_index, _) in zip(presented, questions)
    }


def _answers_with_correct_count(course_slug: str, correct_count: int) -> dict[str, int]:
    answers = _answer_key(course_slug)
    for question_id in list(answers)[correct_count:]:
        answers[question_id] = (answers[question_id] + 1) % 4
    return answers


class FakeSession:
    def __init__(self, progress=None):
        self.progress = progress
        self.added = []

    async def scalar(self, _query):
        return self.progress

    def add(self, instance):
        self.added.append(instance)
        if isinstance(instance, LearningProgress):
            self.progress = instance

    async def commit(self):
        pass


def test_all_courses_have_ten_quiz_questions_without_answer_keys():
    course_slugs = {course["slug"] for course in COURSES}
    assert course_slugs == set(curriculum._QUIZ_DATA)

    for course_slug in course_slugs:
        questions = curriculum.quiz_for_course(course_slug)
        assert len(questions) == 10
        assert all(set(question) == {"id", "prompt", "options"} for question in questions)
        assert all(len(question["options"]) == 4 for question in questions)


def test_quiz_pass_threshold_is_exactly_eighty_percent():
    passing = curriculum.grade_quiz("jcl-fundamentals", _answers_with_correct_count("jcl-fundamentals", 8))
    failing = curriculum.grade_quiz("jcl-fundamentals", _answers_with_correct_count("jcl-fundamentals", 7))

    assert passing["score"] == 80
    assert passing["passed"] is True
    assert failing["score"] == 70
    assert failing["passed"] is False


def test_quiz_rejects_missing_answers_and_invalid_option_indexes():
    answers = _answer_key("tso-ispf")
    with pytest.raises(ValueError, match="exactly once"):
        curriculum.grade_quiz("tso-ispf", {key: value for key, value in answers.items() if key != next(iter(answers))})

    answers[next(iter(answers))] = 4
    with pytest.raises(ValueError, match="valid option"):
        curriculum.grade_quiz("tso-ispf", answers)


def test_quiz_submission_rejects_boolean_option_indexes():
    with pytest.raises(ValidationError):
        QuizSubmission(answers={"jcl-fundamentals-q1": True})


def test_quiz_endpoint_persists_completion_only_after_passing():
    course_slug = "mainframe-foundations"
    failed_session = FakeSession()
    failed_result = asyncio.run(
        submit_learning_quiz(
            course_slug,
            QuizSubmission(answers=_answers_with_correct_count(course_slug, 7)),
            SimpleNamespace(id=12),
            failed_session,
        )
    )
    progress = failed_session.progress

    assert failed_result["passed"] is False
    assert progress.percent_complete == 0
    assert progress.quiz_best_score == 70

    passed_session = FakeSession(progress)
    passed_result = asyncio.run(
        submit_learning_quiz(
            course_slug,
            QuizSubmission(answers=_answers_with_correct_count(course_slug, 8)),
            SimpleNamespace(id=12),
            passed_session,
        )
    )

    assert passed_result["passed"] is True
    assert passed_result["percent_complete"] == 100
    assert progress.percent_complete == 100
    assert progress.quiz_best_score == 80
    assert any(isinstance(item, LearningActivity) for item in passed_session.added)


def test_failed_retake_preserves_prior_completion_and_best_score():
    course_slug = "mainframe-foundations"
    progress = LearningProgress(
        user_id=12,
        course_slug=course_slug,
        percent_complete=100,
        quiz_best_score=90,
    )
    session = FakeSession(progress)

    result = asyncio.run(
        submit_learning_quiz(
            course_slug,
            QuizSubmission(answers=_answers_with_correct_count(course_slug, 7)),
            SimpleNamespace(id=12),
            session,
        )
    )

    assert result["passed"] is False
    assert result["percent_complete"] == 100
    assert result["best_score"] == 90
    assert progress.percent_complete == 100
    assert progress.quiz_best_score == 90
