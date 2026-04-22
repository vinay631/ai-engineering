import pytest

from app.core.chunker import Chunker


def test_empty_text_returns_empty():
    assert Chunker().chunk("") == []


def test_whitespace_only_returns_empty():
    assert Chunker().chunk("   \n\t  ") == []


def test_text_shorter_than_chunk_size_is_single_chunk():
    chunks = Chunker(chunk_size=100, overlap=10).chunk("hello world")
    assert chunks == ["hello world"]


def test_text_exactly_chunk_size_is_single_chunk():
    text = " ".join(f"w{i}" for i in range(10))
    chunks = Chunker(chunk_size=10, overlap=2).chunk(text)
    assert chunks == [text]


def test_produces_multiple_chunks():
    text = " ".join(f"w{i}" for i in range(20))
    chunks = Chunker(chunk_size=10, overlap=2).chunk(text)
    assert len(chunks) > 1


def test_overlap_words_are_shared():
    text = " ".join(f"w{i}" for i in range(20))
    chunks = Chunker(chunk_size=10, overlap=3).chunk(text)
    tail = chunks[0].split()[-3:]
    head = chunks[1].split()[:3]
    assert tail == head


def test_all_words_are_covered():
    words = [f"w{i}" for i in range(25)]
    chunks = Chunker(chunk_size=10, overlap=3).chunk(" ".join(words))
    covered = set()
    for chunk in chunks:
        covered.update(chunk.split())
    assert covered == set(words)


def test_invalid_overlap_raises():
    with pytest.raises(ValueError):
        Chunker(chunk_size=10, overlap=10)


def test_overlap_greater_than_chunk_size_raises():
    with pytest.raises(ValueError):
        Chunker(chunk_size=10, overlap=15)
