from datetime import datetime, timedelta

import pytest
from sqlalchemy.exc import IntegrityError

from app.db.models import (
    Chunk,
    Difficulty,
    Document,
    DocumentStatus,
    MagicToken,
    Question,
    QuestionType,
    QuizSession,
    SessionResult,
    User,
    UserSession,
)


# ---------------------------------------------------------------------------
# User
# ---------------------------------------------------------------------------


def test_create_user(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.commit()

    result = db.query(User).filter_by(email="alice@example.com").one()
    assert result.id is not None
    assert result.created_at is not None


def test_user_email_must_be_unique(db):
    db.add(User(email="alice@example.com"))
    db.commit()

    db.add(User(email="alice@example.com"))
    with pytest.raises(IntegrityError):
        db.commit()


# ---------------------------------------------------------------------------
# MagicToken
# ---------------------------------------------------------------------------


def test_magic_token_relationship(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    token = MagicToken(
        user_id=user.id,
        token_hash="hashed_value",
        expires_at=datetime.utcnow() + timedelta(minutes=15),
    )
    db.add(token)
    db.commit()

    result = db.query(MagicToken).filter_by(user_id=user.id).one()
    assert result.used_at is None
    assert result.user.email == "alice@example.com"


def test_magic_token_used_at_is_nullable(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    token = MagicToken(
        user_id=user.id,
        token_hash="hashed_value",
        expires_at=datetime.utcnow() + timedelta(minutes=15),
        used_at=None,
    )
    db.add(token)
    db.commit()

    assert db.query(MagicToken).one().used_at is None


# ---------------------------------------------------------------------------
# UserSession
# ---------------------------------------------------------------------------


def test_user_session_relationship(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    session = UserSession(
        user_id=user.id,
        token_hash="session_hash",
        expires_at=datetime.utcnow() + timedelta(days=30),
    )
    db.add(session)
    db.commit()

    result = db.query(UserSession).one()
    assert result.created_at is not None
    assert result.user.email == "alice@example.com"


# ---------------------------------------------------------------------------
# Document + Chunk
# ---------------------------------------------------------------------------


def test_create_document(db):
    doc = Document(
        filename="sap-c02-guide.pdf",
        title="AWS SAP-C02 Guide",
        source_type="pdf",
        domain_tags=["networking", "storage"],
        task_tags=["design", "migration"],
    )
    db.add(doc)
    db.commit()

    result = db.query(Document).one()
    assert result.status == DocumentStatus.processing
    assert result.domain_tags == ["networking", "storage"]
    assert result.created_at is not None


def test_document_with_chunks(db):
    doc = Document(filename="guide.pdf", title="Guide", source_type="pdf")
    db.add(doc)
    db.flush()

    chunks = [
        Chunk(doc_id=doc.id, chunk_text=f"chunk text {i}", domain_tags=["networking"])
        for i in range(3)
    ]
    db.add_all(chunks)
    db.commit()

    result = db.query(Document).one()
    assert len(result.chunks) == 3
    assert all(c.document.id == doc.id for c in result.chunks)


def test_document_status_values(db):
    doc = Document(
        filename="guide.txt",
        title="Guide",
        source_type="text",
        status=DocumentStatus.active.value,
    )
    db.add(doc)
    db.commit()

    assert db.query(Document).one().status == DocumentStatus.active


# ---------------------------------------------------------------------------
# Question
# ---------------------------------------------------------------------------


def test_create_question(db):
    question = Question(
        stem="Which AWS service provides managed Kubernetes?",
        options={"A": "ECS", "B": "EKS", "C": "Lambda", "D": "Fargate"},
        correct_answer="B",
        explanation="EKS is the managed Kubernetes service.",
        source_chunk_ids=["chunk-1", "chunk-2"],
        domain_tag="containers",
        task_tag="design",
    )
    db.add(question)
    db.commit()

    result = db.query(Question).one()
    assert result.question_type == QuestionType.single_choice
    assert result.difficulty == Difficulty.medium
    assert result.options["B"] == "EKS"
    assert result.source_chunk_ids == ["chunk-1", "chunk-2"]


# ---------------------------------------------------------------------------
# QuizSession + SessionResult
# ---------------------------------------------------------------------------


def test_quiz_session_completed_at_nullable(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    quiz = QuizSession(user_id=user.id)
    db.add(quiz)
    db.commit()

    result = db.query(QuizSession).one()
    assert result.completed_at is None
    assert result.started_at is not None


def test_session_result_relationships(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    question = Question(
        stem="Which service is serverless?",
        options={"A": "EC2", "B": "Lambda", "C": "RDS", "D": "EKS"},
        correct_answer="B",
        explanation="Lambda is serverless.",
        domain_tag="compute",
        task_tag="design",
    )
    db.add(question)

    quiz = QuizSession(user_id=user.id)
    db.add(quiz)
    db.flush()

    result = SessionResult(
        session_id=quiz.id,
        question_id=question.id,
        user_answer="B",
        is_correct=True,
        domain_tag="compute",
        task_tag="design",
    )
    db.add(result)
    db.commit()

    sr = db.query(SessionResult).one()
    assert sr.is_correct is True
    assert sr.quiz_session.user.email == "alice@example.com"
    assert sr.question.stem == "Which service is serverless?"


def test_multiple_results_per_session(db):
    user = User(email="alice@example.com")
    db.add(user)
    db.flush()

    questions = [
        Question(
            stem=f"Question {i}",
            options={"A": "opt1", "B": "opt2"},
            correct_answer="A",
            explanation="Because.",
            domain_tag="compute",
            task_tag="design",
        )
        for i in range(3)
    ]
    db.add_all(questions)

    quiz = QuizSession(user_id=user.id)
    db.add(quiz)
    db.flush()

    results = [
        SessionResult(
            session_id=quiz.id,
            question_id=q.id,
            user_answer="A",
            is_correct=True,
            domain_tag="compute",
            task_tag="design",
        )
        for q in questions
    ]
    db.add_all(results)
    db.commit()

    assert len(db.query(QuizSession).one().results) == 3
