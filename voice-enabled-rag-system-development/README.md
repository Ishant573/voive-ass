# VoiceRAG XI — Voice-Enabled RAG System on MSMARCO-XI

A complete end-to-end **voice-based Retrieval-Augmented Generation (RAG)** system built on the
[ai4bharat/MSMARCO-XI](https://huggingface.co/datasets/ai4bharat/MSMARCO-XI) dataset. Ask questions
**by voice in English or हिंदी** — the system transcribes the speech, retrieves the most relevant
passages with hybrid BM25 + vector search, generates a grounded, cited answer with an LLM, and
reads it back aloud.

```
Voice Input → Speech-to-Text → Query Embedding → Hybrid Vector Search → Context Retrieval
           → LLM Generation → Text Response (citations) → Voice Output
```

## Features

| Area | Details |
| --- | --- |
| 🎤 Voice input | Browser microphone (Web Speech API, continuous + interim results), editable transcript, Whisper fallback via `OPENAI_API_KEY` |
| 🌐 Multilingual | English + Hindi queries, script-aware tokenizer (Devanagari & other Indic scripts), metadata language filtering |
| 📚 Dataset pipeline | MSMARCO-XI fetch → clean → **semantic chunking** (sentence-boundary aware, recursive fallback) with configurable size/overlap → embedding → PostgreSQL vector store |
| 🔎 Retrieval | **Hybrid search**: Okapi BM25 + cosine similarity (weighted fusion, rerank, diversity dedupe), explainable per-hit scores, Top-K configurable |
| 🤖 LLM | Gemini → Groq (Llama) → built-in **extractive generator** (answers strictly from retrieved context, never hallucinates) |
| 📣 Voice output | speechSynthesis with voice picker (Hindi/English matching), auto-play + replay; optional ElevenLabs endpoint |
| 🧮 Analytics | Per-query timings (STT/embedding/retrieval/LLM), chunk counts, confidence score, provider info, session history |
| 🏅 Evaluation | Held-out gold pairs → **Recall@K, Precision@K, MRR**, mean retrieval latency, run history |
| ✨ Extras | Streaming SSE answers, conversational memory (multi-turn), query suggestions, source highlighting, dark mode, responsive design, feedback-driven satisfaction score |

## Architecture

```
┌────────────────────────── Browser ──────────────────────────┐
│  Mic (Web Speech API / Whisper) → editable transcript       │
│  chat UI · sources with score bars · analytics panel · TTS  │
└──────────────────────────────┬──────────────────────────────┘
                               │ POST /api/query (SSE)
┌──────────────────────────────▼──────────────────────────────┐
│  Next.js (App Router) server                                │
│   1. Query embedding — MiniLM (multilingual, q8) → hash     │
│   2. Hybrid index — BM25 ████ + cosine ████ (in-memory,     │
│      backed by PostgreSQL `chunks` table with embeddings)   │
│   3. RAG prompt → LLM (Gemini / Groq / extractive)          │
│   4. Metrics → `query_logs` (timings, confidence, sources)  │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│  PostgreSQL: chunks · gold_pairs · settings · query_logs ·  │
│              evaluations                                    │
└─────────────────────────────────────────────────────────────┘
```

## Quick start

```bash
npm install
npx drizzle-kit push          # create tables
npm run dev                   # http://localhost:3000
```

The knowledge base indexes itself on first use (watch the progress overlay). To index from the CLI:

```bash
npx tsx scripts/seed-cli.ts
```

The seeder first tries the live Hugging Face rows API for `ai4bharat/MSMARCO-XI`; when the network
or API is unavailable it uses the bundled MSMARCO-XI-format extract (English + Hindi query–passage
pairs, mirrored structure: `query`, `passages.{English_passages, Translated_passages,
is_selected}`, `query_type`), so the demo always works offline.

## Docker deployment

```bash
docker compose up --build
# app on http://localhost:3000, PostgreSQL on :5432
```

The container pushes the Drizzle schema on start and indexes the dataset automatically.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Gemini LLM (default model `gemini-2.0-flash`) |
| `GROQ_API_KEY` / `GROQ_MODEL` | Groq-hosted Llama/Mistral (default `llama-3.1-8b-instant`) |
| `OPENAI_API_KEY` | optional Whisper server-side STT |
| `ELEVENLABS_API_KEY` | optional multilingual TTS |
| `SEED_MAX_ROWS`, `SEED_CHUNK_SIZE`, `SEED_OVERLAP` | dataset pipeline configuration |

Without any LLM keys the system still works — the extractive generator composes answers from the
highest-scoring sentences of the retrieved passages with citations, and the hashed n-gram embedder
replaces the transformer model.

## API

| Endpoint | Description |
| --- | --- |
| `POST /api/query` | RAG pipeline: retrieve → generate → cite (SSE streaming with `stream: true`) |
| `GET /api/stats` | dataset + analytics dashboard (triggers background seeding) |
| `GET/POST /api/seed` | seeding status / re-run the dataset pipeline |
| `GET/POST /api/eval` | gold-pair evaluation (Recall@K, Precision@K, MRR) |
| `GET /api/suggestions` | query suggestions from dataset |
| `POST /api/feedback` | 👍/👎 satisfaction for query logs |
| `GET/POST /api/transcribe` | optional Whisper STT |
| `GET/POST /api/tts` | optional ElevenLabs TTS |
| `GET /api/health` | health check |

Full documentation with request/response schemas: **API Docs** page in the app (`/docs`).

## Evaluation metrics

Gold query→passage pairs are created at seed time from the dataset's `is_selected` annotations and
held out from normal use. The Evaluation page runs them through the hybrid retriever and reports
Recall@5, Recall@10, Precision@5, MRR@10, mean retrieval latency and mean confidence, with full run
history persisted in the `evaluations` table.

## Tech stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend**: Next.js route handlers (Node runtime), Drizzle ORM, PostgreSQL
- **Embeddings**: sentence-transformers via transformers.js
  (`paraphrase-multilingual-MiniLM-L12-v2` q8 → `all-MiniLM-L6-v2` q8 → FNV hash, 384-d)
- **Retrieval**: in-memory hybrid index (Okapi BM25 + normalized cosine), PostgreSQL vector store
- **Speech**: Web Speech API (STT + TTS), optional Whisper / ElevenLabs
- **LLM**: Gemini REST, Groq (OpenAI-compatible), deterministic extractive fallback
