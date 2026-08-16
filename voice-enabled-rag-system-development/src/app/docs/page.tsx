import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Documentation — VoiceRAG XI",
};

const ENDPOINTS = [
  {
    method: "POST",
    path: "/api/query",
    desc: "Main RAG endpoint. Retrieves top-K passages (hybrid BM25 + vector search) and generates a grounded, cited answer.",
    body: `{
  "query": "Who built the Taj Mahal?",   // required
  "k": 5,                                // top-K (1..20)
  "language": "auto" | "en" | "hi",      // metadata filter + answer language
  "stream": true,                        // SSE streaming when true
  "weights": { "bm25": 0.5, "vector": 0.5 },
  "history": [{ "role": "user", "content": "..." }],
  "chunkSize": 180, "overlap": 24
}`,
    response: `// non-streaming:
{
  "logId": "...", "answer": "The Taj Mahal was commissioned by Mughal emperor Shah Jahan... [1]",
  "sources": [{ "index": 1, "docId": "msmarco-xi/...", "lang": "en", "text": "...",
                "scores": { "bm25": 0.9, "cosine": 0.7, "fused": 0.85 } }],
  "metrics": { "totalMs": 812, "embedMs": 41, "retrieveMs": 9, "llmMs": 760,
               "topK": 5, "numChunks": 1064, "confidence": 82,
               "embedder": "multilingual-minilm", "llmProvider": "gemini-2.0-flash",
               "mismatch": false, "weights": {...} },
  "notFound": false
}
// streaming: SSE events "sources", "delta"*, "done" { logId, metrics, notFound }`,
  },
  {
    method: "GET",
    path: "/api/stats",
    desc: "Dataset + analytics: chunk/passage counts, language distribution, embedder, seed source, average latencies, satisfaction, recent query log and sample passages. Triggers background seeding on an empty database.",
    body: null,
    response: `{ "status": { "status": "ready", "progress": 100, "stage": "..." }, "chunks": 1040, ... }`,
  },
  {
    method: "GET / POST",
    path: "/api/seed",
    desc: "GET returns the seeding status (polled by the UI). POST re-runs the full pipeline: fetch → clean → semantic chunk → embed → store → gold pairs.",
    body: `{ "chunkSize": 180, "overlap": 24, "maxRows": 800 }`,
    response: `{ "ok": true, "result": { "source": "bundled-extract", "rows": 60, "passages": 360, "chunks": 1040, "ms": 12000, "embedder": "multilingual-minilm" } }`,
  },
  {
    method: "GET / POST",
    path: "/api/eval",
    desc: "GET lists gold-pair count and evaluation history. POST runs retrieval evaluation over held-out pairs: Recall@5/10, Precision@5, MRR@10, mean retrieval latency.",
    body: null,
    response: `{ "numQueries": 120, "recallAt5": 87.5, "recallAt10": 94.2, "precisionAt5": 17.5, "mrrAt10": 0.71, "meanRetrievalMs": 6 }`,
  },
  {
    method: "GET",
    path: "/api/suggestions",
    desc: "Query suggestions sampled from the dataset's gold queries.",
    body: null,
    response: `{ "suggestions": [{ "query": "...", "language": "hi" }] }`,
  },
  {
    method: "POST",
    path: "/api/feedback",
    desc: "Store user satisfaction for a query log (drives the satisfaction score).",
    body: `{ "id": "<logId>", "rating": 1 | -1 | 0 }`,
    response: `{ "ok": true }`,
  },
  {
    method: "GET / POST",
    path: "/api/transcribe",
    desc: "Optional server-side speech-to-text (OpenAI Whisper). GET reports availability; POST accepts multipart audio and returns text. The browser Web Speech API is the default STT engine.",
    body: `multipart/form-data: audio=<file>, language=en|hi`,
    response: `{ "text": "..." }`,
  },
  {
    method: "GET / POST",
    path: "/api/tts",
    desc: "Optional server-side text-to-speech (ElevenLabs multilingual). GET reports availability; POST converts text to MP3. The browser speechSynthesis API is the default TTS engine.",
    body: `{ "text": "...", "voiceId": "..." }`,
    response: `audio/mpeg`,
  },
];

const PROMPT = `You are an intelligent Retrieval-Augmented Generation assistant.

Use ONLY the retrieved context below to answer the user's question.
If the answer cannot be found in the retrieved passages, respond:
"I could not find sufficient information in the dataset."

Retrieved Context:
[1] (doc: msmarco-xi/...) ...

Question:
...

Answer:`;

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6">
      <h1 className="text-xl font-bold tracking-tight">API documentation</h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Complete voice-enabled RAG system — pipeline: Voice → STT → Embedding → Vector Search →
        Context Retrieval → LLM → Text + Voice
      </p>

      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Architecture</h2>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-50 p-4 font-mono text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{`Browser (mic) ──Web Speech API/Whisper──▶ Transcript (editable)
        │
        ▼
POST /api/query ──▶ Query Embedding (MiniLM q8 / hash, 384-d)
        │
        ▼
Hybrid Retrieval  BM25 ██████  +  Cosine ██████  (weighted fusion, rerank)
        │            PostgreSQL vector store (chunks + embeddings)
        ▼
Top-K Passages ──▶ RAG Prompt ──▶ LLM (Gemini / Groq-Llama / extractive)
        │
        ▼
Cited answer ──▶ SSE stream ──▶ UI + speechSynthesis (voice out)
        │
        ▼
query_logs: timings, confidence, feedback → analytics + evaluation`}</pre>
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">RAG prompt template</h2>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-50 p-4 font-mono text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{PROMPT}</pre>
      </div>

      <div className="mt-4 space-y-3">
        {ENDPOINTS.map((ep) => (
          <div key={`${ep.method} ${ep.path}`} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold text-white ${
                  ep.method.includes("POST") ? "bg-emerald-500" : "bg-sky-500"
                }`}
              >
                {ep.method}
              </span>
              <code className="font-mono text-sm font-semibold">{ep.path}</code>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{ep.desc}</p>
            {ep.body && (
              <>
                <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-zinc-400">Request body</div>
                <pre className="mt-1.5 overflow-x-auto rounded-xl bg-zinc-50 p-3.5 font-mono text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{ep.body}</pre>
              </>
            )}
            <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-zinc-400">Response</div>
            <pre className="mt-1.5 overflow-x-auto rounded-xl bg-zinc-50 p-3.5 font-mono text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{ep.response}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
