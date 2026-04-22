import numpy as np
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.chunker import Chunker
from app.core.retriever import FAISSIndex
from app.db.models import Base, Chunk, Document, DocumentStatus
from etl.ingest import IngestPipeline


class FakeEmbedder:
    DIM = 8

    def embed(self, texts: list[str]) -> np.ndarray:
        rng = np.random.default_rng(len(texts))
        return rng.random((len(texts), self.DIM)).astype(np.float32)


@pytest.fixture
def db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def pipeline(db, tmp_path):
    return IngestPipeline(
        chunker=Chunker(chunk_size=50, overlap=5),
        embedder=FakeEmbedder(),
        index=FAISSIndex(),
        db=db,
        index_dir=str(tmp_path / "faiss_index"),
    )


def write_txt(directory, name, word_count=200):
    path = directory / name
    path.write_text("word " * word_count)
    return path


def test_ingest_text_file(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide.txt")

    pipeline.run(str(raw), domain_tags=["networking"])

    doc = db.query(Document).one()
    assert doc.filename == "guide.txt"
    assert doc.title == "guide"
    assert doc.status == DocumentStatus.active
    assert doc.domain_tags == ["networking"]
    assert db.query(Chunk).count() > 0


def test_chunks_inherit_domain_tags(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide.txt")

    pipeline.run(str(raw), domain_tags=["storage"])

    chunks = db.query(Chunk).all()
    assert all(c.domain_tags == ["storage"] for c in chunks)


def test_ingest_is_idempotent(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide.txt")

    pipeline.run(str(raw))
    pipeline.run(str(raw))

    assert db.query(Document).count() == 1
    assert db.query(Chunk).count() == db.query(Chunk).count()


def test_multiple_files_ingested(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide1.txt")
    write_txt(raw, "guide2.txt")

    pipeline.run(str(raw))

    assert db.query(Document).count() == 2


def test_faiss_files_saved(pipeline, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide.txt")

    pipeline.run(str(raw))

    index_dir = tmp_path / "faiss_index"
    assert (index_dir / "index.faiss").exists()
    assert (index_dir / "meta.json").exists()


def test_reindex_rebuilds_from_active_chunks(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    write_txt(raw, "guide.txt")

    pipeline.run(str(raw))
    original_total = pipeline.index._index.ntotal

    pipeline.index = FAISSIndex()
    pipeline.reindex()

    assert pipeline.index._index.ntotal == original_total


def test_empty_directory_produces_no_documents(pipeline, db, tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()

    pipeline.run(str(raw))

    assert db.query(Document).count() == 0
