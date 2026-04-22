import argparse
from pathlib import Path

import numpy as np
from pypdf import PdfReader
from sqlalchemy.orm import Session

from app.core.chunker import Chunker
from app.core.embedder import Embedder, SentenceTransformerEmbedder
from app.core.retriever import FAISSIndex
from app.db.database import SessionLocal, create_tables
from app.db.models import Chunk, Document, DocumentStatus


class IngestPipeline:
    def __init__(
        self,
        chunker: Chunker,
        embedder: Embedder,
        index: FAISSIndex,
        db: Session,
        index_dir: str,
    ) -> None:
        self.chunker = chunker
        self.embedder = embedder
        self.index = index
        self.db = db
        self.index_dir = index_dir

    def run(self, input_dir: str, domain_tags: list[str] | None = None) -> None:
        files = sorted(
            [*Path(input_dir).glob("**/*.pdf"), *Path(input_dir).glob("**/*.txt")]
        )
        for path in files:
            if self._already_ingested(path.name):
                print(f"Skipping {path.name} (already ingested)")
                continue
            print(f"Ingesting {path.name}...")
            self._ingest(path, domain_tags or [])

        self.index.save(self.index_dir)
        print("Done.")

    def reindex(self) -> None:
        """Rebuild FAISS index from all active chunks in DB."""
        self.index = FAISSIndex()
        chunks = (
            self.db.query(Chunk)
            .join(Document)
            .filter(Document.status == DocumentStatus.active)
            .all()
        )
        if chunks:
            embeddings = self.embedder.embed([c.chunk_text for c in chunks])
            self.index.add(
                chunk_ids=[c.id for c in chunks],
                domain_tags=[c.domain_tags[0] if c.domain_tags else "" for c in chunks],
                embeddings=embeddings,
            )
        self.index.save(self.index_dir)
        print(f"Reindexed {len(chunks)} chunks.")

    def _already_ingested(self, filename: str) -> bool:
        return self.db.query(Document).filter_by(filename=filename).first() is not None

    def _extract_text(self, path: Path) -> str:
        if path.suffix.lower() == ".pdf":
            reader = PdfReader(str(path))
            return "\n".join(page.extract_text() or "" for page in reader.pages)
        return path.read_text(encoding="utf-8")

    def _ingest(self, path: Path, domain_tags: list[str]) -> None:
        text = self._extract_text(path)
        doc = Document(
            filename=path.name,
            title=path.stem,
            source_type=path.suffix.lstrip("."),
            domain_tags=domain_tags,
            status=DocumentStatus.processing,
        )
        self.db.add(doc)
        self.db.flush()

        chunk_texts = self.chunker.chunk(text)
        chunks = [
            Chunk(doc_id=doc.id, chunk_text=t, domain_tags=domain_tags)
            for t in chunk_texts
        ]
        self.db.add_all(chunks)
        self.db.flush()

        if chunks:
            embeddings = self.embedder.embed([c.chunk_text for c in chunks])
            primary_tag = domain_tags[0] if domain_tags else ""
            self.index.add(
                chunk_ids=[c.id for c in chunks],
                domain_tags=[primary_tag] * len(chunks),
                embeddings=embeddings,
            )

        doc.status = DocumentStatus.active
        self.db.commit()


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest study materials into the corpus.")
    parser.add_argument("--input", required=True, help="Directory containing PDF/text files")
    parser.add_argument("--domain-tags", nargs="*", default=[], metavar="TAG")
    parser.add_argument("--reindex", action="store_true", help="Rebuild FAISS index from DB")
    parser.add_argument("--index-dir", default="data/faiss_index")
    args = parser.parse_args()

    create_tables()
    db = SessionLocal()
    try:
        pipeline = IngestPipeline(
            chunker=Chunker(),
            embedder=SentenceTransformerEmbedder(),
            index=FAISSIndex(),
            db=db,
            index_dir=args.index_dir,
        )
        if args.reindex:
            pipeline.reindex()
        else:
            pipeline.run(args.input, domain_tags=args.domain_tags)
    finally:
        db.close()


if __name__ == "__main__":
    main()
