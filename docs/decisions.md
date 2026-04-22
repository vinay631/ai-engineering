# Architecture & Design Decisions

A living record of significant decisions made during implementation — what was chosen, what was considered, and why. Update this when a decision changes or a new one is made.

---

## Architecture

### Simple CRUD over event sourcing

**Decision:** FastAPI endpoints read and write directly to SQLite via SQLAlchemy. No event store, no projections, no async pipeline.

**Alternatives considered:** Event-driven architecture with CQRS and event sourcing was the original design. It provided auditability, replay, and clean separation of read/write concerns.

**Why CRUD:** The app is a single-user study tool. The operational complexity of event sourcing (event store, projections, in-process bus, eventual consistency, replay logic) had no payoff at this scale. The same reliability guarantees can be added incrementally if the app grows. Start with the simplest thing that works.

---

### Repository pattern (selective)

**Decision:** `SessionResultRepository` and `QuestionRepository` encapsulate all DB access for their domains. Simple corpus reads use `DocumentRepository`. API handlers stay thin.

**Why:** Analytics aggregates and non-trivial queries belong in a dedicated class, not spread across handlers. The repository is also the single swap point if we migrate from SQLite to Postgres — query differences are contained.

**Where it is NOT applied:** Simple one-liner queries (e.g. `db.query(Document).filter_by(id=id).first()`) do not get a repository. Three similar lines of code are better than a premature abstraction.

---

### Composition over inheritance in the core pipeline

**Decision:** `Embedder`, `VectorIndex`, and `Retriever` are defined as Python `Protocol`s. `IngestPipeline` and `QuestionGenerator` receive collaborators via constructor injection.

**Why:** Swapping `FAISSIndex` for `PGVectorIndex`, or `SentenceTransformerEmbedder` for `OpenAIEmbedder`, requires no changes to pipeline logic. Tests use a `FakeEmbedder` without loading any model. No base classes needed.

---

## ETL Pipeline

### Offline ETL script, not part of the API

**Decision:** Chunking, embedding, and FAISS indexing run as a standalone CLI script (`python etl/ingest.py`), not as an API endpoint or background task.

**Alternatives considered:** Triggering ingestion on document upload via a `BackgroundTask`.

**Why:** Study materials change infrequently. Making ingestion part of the live API adds failure modes, complicates the API surface, and requires managing background task durability. An offline script is explicit, observable, and re-runnable.

---

### Idempotency by filename

**Decision:** The ETL skips files that already have a `Document` row with the same `filename`. Re-running is safe. `--reindex` wipes and rebuilds the FAISS index from DB without re-ingesting documents.

**Why:** Running the script twice should never create duplicate data. The two operations (ingest document → DB, build index → FAISS) are separated so either can be re-run independently.

---

### Domain tags via CLI argument

**Decision:** `--domain-tags networking storage` applies the same tags to all documents in the input directory. Organise materials by domain folder and run once per domain.

**Why:** A sidecar metadata file per document adds friction with no benefit at MVP scale. The folder-per-domain convention is simple and already matches how study materials are naturally organised.

---

### Word-based chunking with early termination

**Decision:** `Chunker` splits on whitespace (words, not characters or tokens) and breaks the loop as soon as `start + chunk_size >= len(words)` rather than `start >= len(words)`.

**Why the early termination:** The naive `while start < len(words)` loop produces a degenerate trailing chunk containing only the overlap words from the previous chunk (e.g. 2 words when `overlap=2`). This is semantically useless for retrieval and inflates the index. The fix: stop as soon as the current chunk's reach already covers the end of the text.

**Why word-based:** Avoids adding a tokenizer dependency (e.g. `tiktoken`) just for chunking. Words are a close enough proxy for tokens at the chunk sizes used here (300–500).

---

## Database

### Integer primary keys over UUIDs

**Decision:** All models use `Mapped[int]` with `mapped_column(Integer, primary_key=True)`. SQLAlchemy handles autoincrement automatically.

**Alternatives considered:** UUID strings as PKs (original implementation).

**Why integers:** SQLite's storage engine is built around integer rowids — integer PKs map directly to the rowid, making lookups and joins essentially free. UUIDs add 36-byte string overhead per FK with no benefit in a single-node SQLite app. The arguments for UUIDs (distributed systems, no enumeration, database merging) do not apply here.

---

### Enum columns with `native_enum=False`

**Decision:** `DocumentStatus`, `QuestionType`, and `Difficulty` are Python `Enum`s stored as `VARCHAR` using `Enum(MyEnum, native_enum=False)`.

**Why:** SQLite has no native enum type. `native_enum=False` stores the enum value as a plain string, which is portable to Postgres. SQLAlchemy automatically coerces strings back to enum instances on read — comparisons in code use the enum member (e.g. `doc.status == DocumentStatus.active`), not `.value`.

---

### JSON columns for list fields

**Decision:** `domain_tags`, `task_tags`, `options`, and `source_chunk_ids` use SQLAlchemy's `JSON` column type.

**Why:** These are small, variable-length lists that are always read and written as a unit. Normalising them into separate tables would add joins and complexity with no query benefit at this scale. SQLAlchemy's JSON type serialises/deserialises transparently.

---

### `filename` on `Document`

**Decision:** `Document` has a `filename` field with a unique constraint.

**Why:** ETL idempotency is keyed on filename. Without this field there is no reliable way to detect re-ingestion short of comparing full file contents.

---

## Frontend

### React + Vite + Tailwind CSS

**Decision:** Standard React SPA with Vite as the build tool and Tailwind v3 for styling.

**Why:** No SSR needed for an MVP study tool. Vite's dev experience is fast. Tailwind keeps styles co-located with components and avoids a separate CSS layer to maintain.

---

### IBM Plex Mono + IBM Plex Sans

**Decision:** IBM Plex Mono for brand elements, labels, and numeric data. IBM Plex Sans for body text and UI copy.

**Why:** The IBM Plex family has a technical, authoritative character appropriate for a certification study tool. The mono variant pairs naturally with the sans and reinforces the "precise, data-driven" tone. Avoided overused choices (Inter, Roboto, Space Grotesk).

---

### No global state library

**Decision:** React `useState` + `useEffect` with typed fetch wrappers in `lib/api.ts`. No Redux, Zustand, or React Query.

**Why:** At MVP scale with a handful of pages and one authenticated user, a state library adds configuration overhead and indirection without solving a real problem. If the app grows to multiple users with complex shared state, this is the first thing to revisit.

---

### Corpus page excluded from user nav

**Decision:** `/corpus` is not linked from the app nav. It is accessible directly by URL.

**Why:** Users do not manage study materials — the app owner runs the ETL pipeline. The corpus view is an admin/diagnostic tool, not a user feature. Exposing it in the nav would be confusing.

---

### Landing page separate from app nav

**Decision:** The landing page (`/`) renders its own minimal nav (logo + "Sign in") and the app nav component returns `null` for `/`, `/login`, and `/verify`.

**Why:** The landing page is a marketing surface for unauthenticated visitors. Showing the app navigation (Dashboard, Quiz, Review) before a user has an account is confusing and implies access they don't have.

---

## SEO

### Client-side rendering with `react-helmet-async`

**Decision:** Meta tags, Open Graph, Twitter Card, and JSON-LD structured data are injected per-page via `react-helmet-async`. Base defaults live in `index.html`.

**Why:** Googlebot executes JavaScript and indexes client-rendered content. For other crawlers, `index.html` contains sufficient fallback meta. Full SSR (Next.js) would give better coverage but is out of scope for MVP.

**Known limitation:** The landing page is the only SEO-relevant route. Auth-protected routes (`/dashboard`, `/quiz`, `/review`) are blocked in `robots.txt`.

---

### Auth-protected routes blocked in `robots.txt`

**Decision:** `robots.txt` disallows `/dashboard`, `/quiz`, `/review`, `/corpus`, and `/verify`.

**Why:** These pages require a session to render meaningful content. Indexing them would result in empty or login-redirect pages in search results, wasting crawl budget and producing low-quality index entries.
