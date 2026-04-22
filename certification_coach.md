# SAP-C02 RAG Study Coach Spec

## Overview

Build a retrieval-augmented study coach for **AWS Certified Solutions Architect – Professional (SAP-C02)**. The app should help a learner generate grounded, exam-style practice questions, explanations, and review sessions from a curated corpus of SAP-C02 study materials.

## Goal

Create a focused study tool that:
- Generates SAP-C02-style questions from retrieved context.
- Explains why an answer is correct or incorrect.
- Tracks weak areas by exam domain.
- Helps the user study efficiently for one professional-level AWS certification.

## Target Exam

**AWS Certified Solutions Architect – Professional (SAP-C02)**

The app should align itself to the published SAP-C02 exam structure:
- **Domain 1: Design Solutions for Organizational Complexity** — 26%
- **Domain 2: Design for New Solutions** — 29%
- **Domain 3: Continuous Improvement for Existing Solutions** — 25%
- **Domain 4: Accelerate Workload Migration and Modernization** — 20%

## User

Primary user:
- An AWS certification candidate preparing for SAP-C02.
- Wants realistic practice, domain-based drills, and source-backed explanations.

## User Jobs To Be Done

- Practice questions by domain.
- Review explanations after answering.
- Focus on weak domains.
- Learn AWS architecture tradeoffs.
- Prepare with a study flow that feels closer to the real exam than a generic chatbot.

## Core Value Proposition

The app is not a broad AWS assistant. It is a **domain-aware SAP-C02 practice coach** that uses retrieval to ground every question, answer, and explanation in specific source material.

## Key Features

### 1. Exam Dashboard
- Show exam name and domain breakdown.
- Display progress by domain.
- Highlight weak areas.
- Show recent study history.

### 2. Quiz Builder
- Choose domain or mixed mode.
- Choose number of questions.
- Choose difficulty.
- Choose question type:
  - Single-choice multiple choice.
  - Multiple-response.
- Start a timed or untimed session.

### 3. Grounded Question Generation
- Retrieve relevant source chunks before generating each question.
- Generate scenario-based SAP-C02 questions.
- Create plausible distractors.
- Attach source citations to the generated content.

### 4. Answer Review
- Show correct answer.
- Show explanation.
- Show why distractors are wrong.
- Show source passage used to ground the question.

### 5. Weak-Area Tracking
- Track performance by domain.
- Track performance by task tag if available.
- Save missed questions to a review queue.
- Support spaced review of weak areas.

### 6. Corpus Management
- Upload PDFs, text files, and notes.
- Tag documents by domain and task.
- Re-index when content changes.

## Non-Goals

Do not build these in the first version:
- A generic AWS chatbot.
- Support for every AWS certification.
- Essay grading.
- Live browser-based AWS doc scraping.
- Copying official or paid practice exams verbatim.

## Content Sources

The app should index a curated SAP-C02 corpus such as:
- Official SAP-C02 exam guide.
- AWS certification prep resources.
- AWS whitepaper summaries.
- AWS documentation excerpts.
- Personal study notes.

The corpus should be original and curated. Do not reproduce copyrighted practice exams or question banks.

## Corpus Tagging

Every source chunk should ideally include:
- `domain_tag`
- `task_tag`
- `source_type`
- `title`
- `text`

Example tags:
- `D1`, `D2`, `D3`, `D4`
- Optional finer-grained task tags from the exam guide

## Data Model

### Document
- `doc_id`
- `title`
- `source_type`
- `domain_tags`
- `task_tags`
- `text`

### Chunk
- `chunk_id`
- `doc_id`
- `chunk_text`
- `domain_tags`
- `task_tags`
- `embedding`

### Question
- `question_id`
- `question_type`
- `stem`
- `options`
- `correct_answer`
- `explanation`
- `source_chunk_ids`
- `domain_tag`
- `task_tag`
- `difficulty`

### SessionResult
- `session_id`
- `question_id`
- `user_answer`
- `is_correct`
- `domain_tag`
- `task_tag`
- `timestamp`

## Retrieval Strategy

Use **domain-aware retrieval**.

### Flow
1. User selects a domain or mixed mode.
2. The system filters to relevant domain-tagged chunks.
3. The retriever fetches the most relevant chunks.
4. The generator creates a question from those chunks.
5. The validator checks answer structure and grounding.
6. The app stores the final question and metadata.

### Retrieval Rules
- Prefer chunks matching the selected domain.
- Use top-k retrieval with reranking if available.
- Prefer concise, directly relevant chunks.
- Do not generate answers from unsupported context.

## Generation Strategy

### Question Types
Start with:
- Single-choice multiple choice.
- Multiple-response.

Later, optionally add:
- Scenario sequencing.
- Matching.
- Case-style prompts.

### Prompt Constraints
The generation prompt should require:
- Only use provided context.
- Keep the question aligned to SAP-C02.
- Make distractors plausible but wrong.
- Produce one clearly correct answer unless it is a multi-response question.
- Include explanation and source metadata.

### Question Style
Questions should resemble professional-level AWS scenario prompts:
- Architecture tradeoffs.
- Reliability and availability.
- Cost optimization.
- Security and governance.
- Migration and modernization.
- Multi-account and organizational design.

## Answer Validation

Every generated item should be validated before display.

### Validation Checks
- Is the question domain appropriate?
- Is the answer supported by retrieved context?
- Is there exactly one correct choice for single-choice questions?
- Are distractors clearly wrong but plausible?
- Is the explanation tied to source material?
- Does the question avoid unsupported claims?

## UX Flow

### Study Session
1. Choose exam mode.
2. Select domain or weak-area drill.
3. Generate question.
4. User answers.
5. Reveal correct answer and explanation.
6. Save result.
7. Move to next question.

### Review Flow
1. Open missed questions.
2. Filter by domain or task.
3. Re-read explanation and source.
4. Retry the question later.

## Screens

### Home
- Exam title.
- Domain progress.
- Quick start buttons.
- Recent score trends.

### Quiz Setup
- Domain selection.
- Question count.
- Difficulty.
- Question type.

### Question View
- Scenario stem.
- Options.
- Submit action.
- Optional timer.

### Review View
- Correct answer.
- Explanation.
- Source excerpt.
- Domain tag.

### Analytics View
- Accuracy by domain.
- Weak tasks.
- Session history.
- Review queue count.

### Corpus View
- Uploaded documents.
- Tags.
- Reindex action.

## Metrics

Track these metrics:
- Accuracy by domain.
- Retrieval hit rate.
- Groundedness rate.
- Question validity rate.
- Distractor quality.
- Review completion rate.

## MVP Scope

The first version should include:
- SAP-C02 only.
- Domain-aware retrieval.
- Question generation.
- Answer review.
- Session history.
- Weak-area tracking.
- Basic analytics.

## V1 Stretch Goals

If the MVP is working well:
- Add multiple-response support.
- Add confidence scoring.
- Add timed practice mode.
- Add spaced repetition.
- Add question bookmarking.
- Add export of missed questions to CSV or Markdown.

## Suggested Tech Stack

- **Frontend:** Next.js or React.
- **Backend:** Python + FastAPI.
- **Retrieval:** FAISS or pgvector.
- **Storage:** SQLite or Postgres.
- **Embeddings:** Any reliable text embedding model.
- **LLM:** A general-purpose model with structured output support.
- **Deployment:** Docker + cloud VM or container service.

## Success Criteria

The app is successful if:
- It generates valid SAP-C02-style questions.
- Each answer is grounded in retrieved content.
- Explanations are useful and source-backed.
- Weak areas are visible and actionable.
- The learner can use it repeatedly for exam prep.

## Suggested Build Phases

### Phase 1
- Ingest the exam guide and notes.
- Chunk and tag content.
- Build retrieval.
- Generate simple questions.

### Phase 2
- Add explanations and citations.
- Add answer review.
- Add session tracking.

### Phase 3
- Add domain analytics.
- Add weak-area drills.
- Add multiple-response questions.
- Improve validation.

## Final Product Statement

An SAP-C02 RAG Study Coach should feel like a disciplined, exam-focused tutor: source-grounded, domain-aware, and built around the structure of the certification rather than a generic conversational experience.
