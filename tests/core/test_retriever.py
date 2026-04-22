import numpy as np
import pytest

from app.core.retriever import FAISSIndex


def make_embeddings(n: int, dim: int = 4) -> np.ndarray:
    return np.random.default_rng(42).random((n, dim)).astype(np.float32)


def test_search_returns_chunk_ids():
    index = FAISSIndex()
    embeddings = make_embeddings(5)
    index.add(
        chunk_ids=[10, 20, 30, 40, 50],
        domain_tags=["net", "net", "storage", "storage", "net"],
        embeddings=embeddings,
    )
    results = index.search(embeddings[0], top_k=3)
    assert 10 in results  # first vector is closest to itself
    assert len(results) <= 3


def test_top_k_is_respected():
    index = FAISSIndex()
    embeddings = make_embeddings(10)
    index.add(
        chunk_ids=list(range(10)),
        domain_tags=["net"] * 10,
        embeddings=embeddings,
    )
    assert len(index.search(embeddings[0], top_k=3)) == 3


def test_domain_filter_excludes_other_domains():
    index = FAISSIndex()
    embeddings = make_embeddings(4)
    index.add(
        chunk_ids=[1, 2, 3, 4],
        domain_tags=["net", "storage", "net", "storage"],
        embeddings=embeddings,
    )
    results = index.search(embeddings[0], top_k=10, domain_tag="net")
    assert set(results).issubset({1, 3})


def test_empty_index_returns_empty():
    assert FAISSIndex().search(make_embeddings(1)[0], top_k=5) == []


def test_save_and_load(tmp_path):
    index = FAISSIndex()
    embeddings = make_embeddings(3)
    index.add(chunk_ids=[1, 2, 3], domain_tags=["net", "storage", "net"], embeddings=embeddings)
    index.save(str(tmp_path))

    loaded = FAISSIndex.load(str(tmp_path))
    results = loaded.search(embeddings[0], top_k=3)
    assert 1 in results


def test_save_creates_index_and_meta_files(tmp_path):
    index = FAISSIndex()
    index.add(chunk_ids=[1], domain_tags=["net"], embeddings=make_embeddings(1))
    index.save(str(tmp_path))
    assert (tmp_path / "index.faiss").exists()
    assert (tmp_path / "meta.json").exists()


def test_dim_inferred_from_first_batch():
    index = FAISSIndex()
    index.add(chunk_ids=[1], domain_tags=["net"], embeddings=make_embeddings(1, dim=16))
    assert index._index.d == 16
