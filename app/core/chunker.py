from dataclasses import dataclass


@dataclass
class Chunker:
    chunk_size: int = 500  # words (proxy for tokens)
    overlap: int = 50  # words

    def __post_init__(self) -> None:
        if self.overlap >= self.chunk_size:
            raise ValueError("overlap must be less than chunk_size")

    def chunk(self, text: str) -> list[str]:
        words = text.split()
        if not words:
            return []

        step = self.chunk_size - self.overlap
        chunks = []
        start = 0

        while start < len(words):
            chunks.append(" ".join(words[start : start + self.chunk_size]))
            if start + self.chunk_size >= len(words):
                break  # current chunk already covers the end of the text
            start += step

        return chunks
