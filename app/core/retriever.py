import json
import os
from typing import Protocol

import faiss
import numpy as np


class VectorIndex(Protocol):
    def add(self, chunk_ids: list[int], domain_tags: list[str], embeddings: np.ndarray) -> None: ...
    def search(self, query_embedding: np.ndarray, top_k: int, domain_tag: str | None = None) -> list[int]: ...
    def save(self, directory: str) -> None: ...


class FAISSIndex:
    _INDEX_FILE = "index.faiss"
    _META_FILE = "meta.json"

    def __init__(self) -> None:
        self._index: faiss.Index | None = None
        self._meta: list[dict] = []  # position i → {chunk_id, domain_tag}

    def add(self, chunk_ids: list[int], domain_tags: list[str], embeddings: np.ndarray) -> None:
        vectors = embeddings.astype(np.float32)
        if self._index is None:
            self._index = faiss.IndexFlatL2(vectors.shape[1])
        self._index.add(vectors)
        for cid, tag in zip(chunk_ids, domain_tags):
            self._meta.append({"chunk_id": cid, "domain_tag": tag})

    def search(self, query_embedding: np.ndarray, top_k: int, domain_tag: str | None = None) -> list[int]:
        if self._index is None or self._index.ntotal == 0:
            return []

        # Oversample when filtering by domain so we still get top_k after filtering
        k = min(top_k * 10 if domain_tag else top_k, self._index.ntotal)
        _, indices = self._index.search(query_embedding.reshape(1, -1).astype(np.float32), k)

        results: list[int] = []
        for idx in indices[0]:
            if idx == -1:
                continue
            meta = self._meta[idx]
            if domain_tag and meta["domain_tag"] != domain_tag:
                continue
            results.append(meta["chunk_id"])
            if len(results) >= top_k:
                break

        return results

    def save(self, directory: str) -> None:
        os.makedirs(directory, exist_ok=True)
        if self._index is not None:
            faiss.write_index(self._index, os.path.join(directory, self._INDEX_FILE))
        with open(os.path.join(directory, self._META_FILE), "w") as f:
            json.dump(self._meta, f)

    @classmethod
    def load(cls, directory: str) -> "FAISSIndex":
        instance = cls()
        index_path = os.path.join(directory, cls._INDEX_FILE)
        if os.path.exists(index_path):
            instance._index = faiss.read_index(index_path)
        with open(os.path.join(directory, cls._META_FILE)) as f:
            instance._meta = json.load(f)
        return instance
