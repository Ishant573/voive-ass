// End-to-end RAG workflow: retrieve → prompt → generate → log metrics.

import { db } from "../db";
import { queryLogs } from "../db/schema";
import { retrieve } from "./retrieval";
import { generateAnswer } from "./llm";
import type { QueryMetrics, QueryRequest, QueryResponse, SourceHit } from "./types";

export interface RagHooks {
  onDelta?: (text: string) => void;
  onSources?: (sources: SourceHit[]) => void;
}

export async function runRagPipeline(
  req: QueryRequest,
  hooks: RagHooks = {}
): Promise<QueryResponse> {
  const t0 = Date.now();
  const k = Math.min(20, Math.max(1, req.k ?? 5));
  const weights = req.weights ?? { bm25: 0.5, vector: 0.5 };

  const ret = await retrieve(req.query, { k, language: req.language ?? "auto", weights });
  hooks.onSources?.(ret.sources);
  const tRetrieved = Date.now();

  const contexts = ret.sources.map((s) => ({
    index: s.index,
    text: s.text,
    docId: s.docId,
    lang: s.lang,
  }));

  const llm = await generateAnswer(contexts, req.query, ret.queryLanguage, {
    stream: Boolean(req.stream),
    onDelta: hooks.onDelta,
    history: req.history,
    weak: ret.weak,
  });
  const tDone = Date.now();

  let confidence = ret.confidence;
  if (llm.notFound) confidence = Math.min(confidence, 35);

  const metrics: QueryMetrics = {
    totalMs: tDone - t0,
    sttMs: 0,
    embedMs: ret.embedMs,
    retrieveMs: ret.retrieveMs,
    llmMs: tDone - tRetrieved,
    topK: k,
    numChunks: ret.scanned,
    confidence,
    embedder: ret.embedder,
    llmProvider: llm.provider,
    mismatch: ret.mismatch,
    weights,
  };

  let logId = "";
  try {
    const inserted = await db
      .insert(queryLogs)
      .values({
        query: req.query,
        language: ret.queryLanguage,
        answer: llm.answer,
        sources: ret.sources,
        metrics,
        confidence,
        totalMs: metrics.totalMs,
      })
      .returning({ id: queryLogs.id });
    logId = inserted[0]?.id ?? "";
  } catch (err) {
    console.warn("[rag] failed to persist query log:", err instanceof Error ? err.message : err);
  }

  return {
    logId,
    answer: llm.answer,
    sources: ret.sources,
    metrics,
    notFound: llm.notFound,
  };
}
