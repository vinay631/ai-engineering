from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class DocumentStatus(PyEnum):
    processing = "processing"
    active = "active"
    archived = "archived"


class QuestionType(PyEnum):
    single_choice = "single_choice"


class Difficulty(PyEnum):
    easy = "easy"
    medium = "medium"
    hard = "hard"


def _now() -> datetime:
    return datetime.utcnow()


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    magic_tokens: Mapped[list["MagicToken"]] = relationship(back_populates="user")
    user_sessions: Mapped[list["UserSession"]] = relationship(back_populates="user")
    quiz_sessions: Mapped[list["QuizSession"]] = relationship(back_populates="user")


class MagicToken(Base):
    __tablename__ = "magic_tokens"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    used_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    user: Mapped["User"] = relationship(back_populates="magic_tokens")


class UserSession(Base):
    __tablename__ = "user_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String, nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    user: Mapped["User"] = relationship(back_populates="user_sessions")


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    filename: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String, nullable=False)
    source_type: Mapped[str] = mapped_column(String, nullable=False)  # "pdf" | "text"
    domain_tags: Mapped[list] = mapped_column(JSON, default=list)
    task_tags: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(
        Enum(DocumentStatus, native_enum=False),
        default=DocumentStatus.processing.value,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    chunks: Mapped[list["Chunk"]] = relationship(back_populates="document")


class Chunk(Base):
    __tablename__ = "chunks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    doc_id: Mapped[int] = mapped_column(ForeignKey("documents.id"), nullable=False)
    chunk_text: Mapped[str] = mapped_column(Text, nullable=False)
    domain_tags: Mapped[list] = mapped_column(JSON, default=list)
    task_tags: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    document: Mapped["Document"] = relationship(back_populates="chunks")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    question_type: Mapped[str] = mapped_column(
        Enum(QuestionType, native_enum=False),
        default=QuestionType.single_choice.value,
        nullable=False,
    )
    stem: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[dict] = mapped_column(JSON, nullable=False)  # {"A": "...", "B": "..."}
    correct_answer: Mapped[str] = mapped_column(String, nullable=False)  # "A", "B", etc.
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    source_chunk_ids: Mapped[list] = mapped_column(JSON, default=list)
    domain_tag: Mapped[str] = mapped_column(String, nullable=False)
    task_tag: Mapped[str] = mapped_column(String, nullable=False)
    difficulty: Mapped[str] = mapped_column(
        Enum(Difficulty, native_enum=False),
        default=Difficulty.medium.value,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    session_results: Mapped[list["SessionResult"]] = relationship(back_populates="question")


class QuizSession(Base):
    __tablename__ = "quiz_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=_now)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    user: Mapped["User"] = relationship(back_populates="quiz_sessions")
    results: Mapped[list["SessionResult"]] = relationship(back_populates="quiz_session")


class SessionResult(Base):
    __tablename__ = "session_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("quiz_sessions.id"), nullable=False)
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id"), nullable=False)
    user_answer: Mapped[str] = mapped_column(String, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    domain_tag: Mapped[str] = mapped_column(String, nullable=False)
    task_tag: Mapped[str] = mapped_column(String, nullable=False)
    answered_at: Mapped[datetime] = mapped_column(DateTime, default=_now)

    quiz_session: Mapped["QuizSession"] = relationship(back_populates="results")
    question: Mapped["Question"] = relationship(back_populates="session_results")
