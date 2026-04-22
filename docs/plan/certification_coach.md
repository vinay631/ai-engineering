# SAP-C02 RAG Study Coach — Implementation Plan

## Architecture

Simple CRUD application. FastAPI endpoints read and write directly to SQLite via SQLAlchemy. No event store, no projections, no async pipeline.

Corpus preparation (chunking, embedding, FAISS indexing) is a separate offline ETL script — not part of the API. Since study materials change infrequently, this runs manually when the corpus is updated.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Storage | SQLite + SQLAlchemy | Simple for MVP, no server needed |
| Vector store | FAISS | Local, no infra, easy to swap for pgvector later |
| Embeddings | `sentence-transformers` (local) | No extra API key; fast for MVP |
| LLM | Claude via `anthropic` | Structured output, grounding |
| Backend | FastAPI | Already set up |
| Frontend | React + Vite | Lightweight, no SSR needed |
| Styling | Tailwind CSS | Utility-first, easy to keep minimal |
| Email | Resend | Simple API, generous free tier |

---

## Project Structure

```
ai-engineering/
├── main.py
├── etl/
│   └── ingest.py               # offline ETL: extract → chunk → embed → write DB + FAISS
├── app/
│   ├── api/
│   │   ├── corpus.py           # list and archive documents (no upload)
│   │   ├── quiz.py             # generate questions, run sessions, submit answers
│   │   └── analytics.py        # domain accuracy, weak areas, review queue
│   ├── core/
│   │   ├── chunker.py          # Chunker: split text into overlapping chunks
│   │   ├── embedder.py         # Embedder protocol + SentenceTransformerEmbedder
│   │   ├── retriever.py        # Retriever protocol + FAISSRetriever
│   │   ├── generator.py        # QuestionGenerator: Claude prompt → Question
│   │   └── validator.py        # QuestionValidator: second Claude call
│   ├── repositories/
│   │   ├── documents.py        # DocumentRepository — corpus queries
│   │   ├── questions.py        # QuestionRepository — question reads/writes
│   │   └── session_results.py  # SessionResultRepository — answer history + analytics
│   ├── db/
│   │   ├── models.py           # SQLAlchemy models
│   │   └── database.py         # engine + session setup
│   └── schemas.py              # Pydantic request/response models
├── data/
│   ├── raw/                    # source PDFs and text files
│   └── faiss_index/            # persisted FAISS index (output of ETL)
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx        # email input → request magic link
│   │   │   ├── Verify.tsx       # consume token from URL → establish session
│   │   │   ├── Dashboard.tsx    # domain accuracy overview + weak areas
│   │   │   ├── Quiz.tsx         # active quiz session (question + answer flow)
│   │   │   ├── Review.tsx       # wrong answers with explanations
│   │   │   └── Corpus.tsx       # document list
│   │   ├── components/
│   │   │   ├── QuestionCard.tsx  # renders stem, options, feedback
│   │   │   ├── DomainChart.tsx   # accuracy bar chart per domain
│   │   │   ├── ProgressBar.tsx   # session progress indicator
│   │   │   └── ProtectedRoute.tsx # redirects unauthenticated users to /login
│   │   ├── lib/
│   │   │   ├── api.ts           # typed fetch wrappers for all backend endpoints
│   │   │   └── auth.ts          # session token storage + auth state
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── tailwind.config.ts
│   └── vite.config.ts
└── pyproject.toml
```

---

## Data Models

```
User          — id, email, created_at
MagicToken    — id, user_id, token (hashed), expires_at, used_at
UserSession   — id, user_id, token (hashed), expires_at, created_at

Document    — id, title, source_type, domain_tags, task_tags, status, created_at
Chunk       — id, doc_id, chunk_text, domain_tags, task_tags, created_at
Question    — id, question_type, stem, options, correct_answer, explanation,
              source_chunk_ids, domain_tag, task_tag, difficulty, created_at
Session     — id, user_id, started_at, completed_at
SessionResult — id, session_id, question_id, user_answer, is_correct,
                domain_tag, task_tag, answered_at
```

---

## ETL Pipeline — Corpus Preparation

**Goal:** Prepare study materials offline. Run manually when the corpus changes.

### Script
`python etl/ingest.py --input data/raw/ [--reindex]`

### Flow
1. Scan `data/raw/` for PDF and plain text files.
2. Extract text from each file.
3. `Chunker` splits text into ~500 token chunks with 50 token overlap.
4. Write `Document` and `Chunk` rows to SQLite (`status = active`).
5. `Embedder` embeds all new chunks.
6. `VectorIndex` adds embeddings and persists to `data/faiss_index/`.

Re-running is idempotent — already-ingested files (matched by filename) are skipped. Pass `--reindex` to wipe and rebuild the FAISS index from all active chunks in DB.

---

## Phase 1 — Corpus API

**Goal:** Let the API expose corpus state managed by the ETL pipeline.

### Endpoints
- `GET /corpus/documents` — list all active documents
- `POST /corpus/documents/{doc_id}/archive` — set `status = archived`

---

## Phase 2 — Question Generation

**Goal:** Retrieve relevant chunks and use Claude to generate grounded, validated questions.

### Endpoints
- `POST /quiz/generate` — generate a question synchronously, return the question
- `GET /quiz/questions` — list all stored questions (filterable by domain/difficulty)

### Flow
1. Filter FAISS by `domain_tag`, fetch top-k chunks.
2. Send chunks to Claude with structured-output prompt; parse `Question`.
3. Second Claude call to validate structure and grounding.
4. On pass: write `Question` row and return it. On fail: return 422 with reason.

### Generation Prompt Constraints
- Use only provided context chunks
- Align to SAP-C02 style (architecture tradeoffs, multi-account, migration, security)
- Single correct answer; plausible but clearly wrong distractors
- Include explanation tied to source chunk IDs

---

## Phase 3 — Quiz Session

**Goal:** Run an interactive quiz session and record answers.

### Endpoints
- `POST /quiz/session/start` — create `Session` row, return `{session_id}`
- `GET /quiz/session/{id}/next` — return next unanswered question for the session
- `POST /quiz/session/{id}/answer` — write `SessionResult` row, return correctness + explanation
- `POST /quiz/session/{id}/complete` — mark session completed
- `GET /quiz/session/{id}/review` — return all results with explanations and source chunk text

### Flow
1. On start: pre-generate N questions by calling generation logic N times; associate with session.
2. On answer: write `SessionResult`; look up correct answer from `Question` row.
3. On complete: mark `Session.completed_at`.

---

## Phase 4 — Analytics & Weak Areas

**Goal:** Surface domain performance.

### Endpoints
- `GET /analytics/domains` — accuracy % per domain (aggregated from `SessionResult`)
- `GET /analytics/weak` — domains below threshold (default < 60%)
- `GET /review/queue` — `SessionResult` rows where `is_correct = false`
- `POST /review/queue/{question_id}/retry` — generate a new question for the same domain/difficulty

### Queries
All analytics are simple SQL aggregates over `SessionResult` — no materialized views needed at MVP scale.

---

## Phase 5 — Authentication (Magic Links)

**Goal:** Identify users so sessions and analytics are scoped per user.

### Backend Endpoints
- `POST /auth/request-link` — look up or create `User` by email; generate a secure random token; store hashed token in `MagicToken` with 15-minute expiry; send email via Resend with link `{base_url}/verify?token=<raw_token>`
- `GET /auth/verify?token=` — look up hashed token; validate not expired and not used; mark `used_at`; create `UserSession` with 30-day expiry; return session token in HTTP-only cookie
- `POST /auth/logout` — delete `UserSession` row
- `GET /auth/me` — return current user from session cookie

### Auth Flow
1. User enters email on `/login` — frontend calls `POST /auth/request-link`.
2. Backend sends magic link email via Resend.
3. User clicks link → browser opens `/verify?token=...` → frontend calls `GET /auth/verify`.
4. On success: session cookie set; redirect to `/dashboard`.
5. All subsequent API requests include the session cookie; backend validates it via a FastAPI dependency.

### Email Template
Minimal plain-text email: one sentence + the magic link. No HTML required for MVP.

---

## Phase 6 — Frontend

**Goal:** A minimal, functional UI over the existing API.

### Pages

| Route | Purpose |
|---|---|
| `/login` | Email input form; shows confirmation message after link is sent |
| `/verify` | Invisible page; consumes token from URL, redirects to `/dashboard` or shows error |
| `/dashboard` | Domain accuracy bars, weak area callouts, "Start Quiz" button |
| `/quiz` | One question at a time — stem, options, submit; shows feedback + explanation after answer; progress indicator |
| `/review` | List of wrong answers with explanation and source reference |
| `/corpus` | Read-only document list with domain tags and status |

### Design Principles
- Neutral palette (white/grey/black), single accent colour
- No sidebars or heavy chrome — top nav with logo, current page, logout only
- `QuestionCard` is the centrepiece — large readable text, clear option selection, unambiguous feedback state (correct/incorrect)
- Mobile-friendly by default via Tailwind responsive utilities

### State & Data Fetching
- No global state library — React `useState` + `useEffect` with typed fetch wrappers in `lib/api.ts`
- Session state held in `lib/auth.ts`; reads session cookie presence to determine auth status
- `ProtectedRoute` redirects unauthenticated users to `/login`

---

## Key Design Decisions

- **ETL is offline** — chunking and embedding run as a CLI script, not as part of the API. The API is read-only with respect to the corpus.
- **Soft deletes** — documents set `status = archived` via the API; chunks are filtered by doc status at query time.
- **ETL is idempotent** — re-running skips already-ingested files; `--reindex` flag rebuilds FAISS from DB.
- **Synchronous generation** — `POST /quiz/generate` blocks until the question is ready; simpler than polling.
- **Two-step generation** — generate then validate via separate Claude calls before writing to DB.
- **Claude gets only retrieved chunks** — no world knowledge fallback; enforced by prompt.
- **SQLite for MVP** — schema is compatible with Postgres for later migration.
- **Repository pattern** — `SessionResultRepository` and `QuestionRepository` encapsulate all DB access for their domains. Analytics aggregates and non-trivial queries live in repositories, not in API handlers. Simple corpus reads use `DocumentRepository`. This keeps handlers thin and makes the DB layer swappable.
- **Composition over inheritance** — `Embedder`, `VectorIndex`, and `Retriever` are defined as protocols. `IngestPipeline` and `QuestionGenerator` receive their collaborators via injection rather than subclassing. Swapping `FAISSIndex` for `PGVectorIndex`, or `SentenceTransformerEmbedder` for another embedder, requires no changes to the pipeline logic.
- **Magic link auth** — no passwords to store or reset. Token stored hashed; raw token only exists in the email link. 15-minute expiry limits exposure. Session lives in an HTTP-only cookie to prevent JS access.
- **Session scoping** — `Session` and `SessionResult` are tied to `user_id`. Analytics endpoints filter by the authenticated user derived from the session cookie.
- **No frontend state library** — at this scale, `useState` + `useEffect` with typed fetch wrappers is sufficient. Avoids Redux/Zustand overhead for a single-user-at-a-time study tool.

---

## MVP Scope (Phases 1–3)

- Offline ETL pipeline for corpus preparation
- Domain-aware retrieval
- Single-choice question generation with two-step validation
- Answer review with source citations
- Session history

## V1 Scope (Phases 4–6)

- Analytics and weak area surfacing
- Magic link authentication
- React frontend: login, quiz, review, dashboard, corpus

## V2 Stretch Goals

- Multiple-response questions
- Spaced repetition driven by per-domain accuracy
- Confidence scoring on answer submission
- Timed practice mode
- Export missed questions to CSV/Markdown
- Migrate to Postgres + pgvector if scale demands it
