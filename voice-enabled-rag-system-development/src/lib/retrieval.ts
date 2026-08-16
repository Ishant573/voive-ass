// Retrieval orchestration: query embedding → hybrid search → ranking
// → explainable source hits, with per-stage timing.

import { getIndex, type SearchHit } from "./vectorstore";
import { embedFor, type EmbedderName } from "./embedding";
import { detectLanguage, isStopword, tokenize } from "./tokenizer";
import { clamp } from "./utils";
import type { HybridWeights, SourceHit } from "./types";

export interface RetrieveOptions {
  k?: number;
  language?: string;
  weights?: HybridWeights;
}

export interface RetrieveResult {
  sources: SourceHit[];
  hits: SearchHit[];
  queryLanguage: string;
  embedder: EmbedderName;
  corpusEmbedder: string;
  mismatch: boolean;
  embedMs: number;
  retrieveMs: number;
  scanned: number;
  confidence: number;
  /** IDF-weighted fraction of query terms covered by retrieved passages */
  coverage: number;
  /** true when raw scores / coverage are too low to trust the passages */
  weak: boolean;
}

function computeConfidence(hits: SearchHit[]): number {
  if (hits.length === 0) return 8;
  const top = hits[0].fused;
  const mean = hits.slice(0, Math.min(3, hits.length)).reduce((s, h) => s + h.fused, 0) / Math.min(3, hits.length);
  const last = hits[hits.length - 1].fused;
  const margin = Math.max(0, top - last);
  const value = 100 * (0.8 * mean + 0.35 * top + 0.45 * margin);
  return clamp(Math.round(value), 8, 97);
}

/** A query is "weak" when raw (unnormalized) scores are too low to trust. */
export function isWeakSignal(hits: SearchHit[]): boolean {
  if (hits.length === 0) return true;
  const top = hits[0];
  if (top.bm25Raw >= 4) return false;
  if (top.cosineRaw >= 0.4) return false;
  return true;
}

/**
 * IDF-weighted query coverage: how much of the query's information content is
 * present in the retrieved passages. Rare terms that never match (e.g. an
 * out-of-domain "France") drag the score towards zero.
 */
function computeCoverage(query: string, index: Awaited<ReturnType<typeof getIndex>>, hits: SearchHit[]): number {
  const terms = tokenize(query).filter((t) => !isStopword(t));
  if (terms.length === 0) return 1;
  const hitTexts = hits.map((h) => h.chunk.text.toLowerCase());
  let totalIdf = 0;
  let matchedIdf = 0;
  for (const term of terms) {
    const idf = index.idfOf(term);
    totalIdf += idf;
    if (hitTexts.some((text) => text.includes(term))) matchedIdf += idf;
  }
  return totalIdf > 0 ? matchedIdf / totalIdf : 1;
}

export async function retrieve(
  query: string,
  options: RetrieveOptions = {}
): Promise<RetrieveResult> {
  const tIndex = Date.now();
  const index = await getIndex();
  const queryLanguage =
    options.language && options.language !== "auto" ? options.language : detectLanguage(query);
  const tEmbed = Date.now();

  const { vectors, embedder, mismatch } = await embedFor(index.corpusEmbedder, [query]);
  const tSearch = Date.now();

  const { hits, scanned } = index.search(query, vectors[0], {
    k: options.k ?? 5,
    language: queryLanguage,
    weights: options.weights ?? { bm25: 0.5, vector: 0.5 },
  });
  const tDone = Date.now();

  const sources: SourceHit[] = hits.map((h, i) => ({
    index: i + 1,
    chunkId: h.chunk.id,
    docId: h.chunk.docId,
    passageId: h.chunk.passageId,
    lang: h.chunk.lang,
    text: h.chunk.text,
    chunkIndex: h.chunk.chunkIndex,
    rank: i + 1,
    scores: { bm25: h.bm25, cosine: h.cosine, fused: h.fused },
  }));

  const coverage = computeCoverage(query, index, hits);
  const weak = isWeakSignal(hits) || coverage < 0.45;
  return {
    sources,
    hits,
    queryLanguage,
    embedder,
    corpusEmbedder: index.corpusEmbedder,
    mismatch,
    embedMs: tSearch - tEmbed,
    retrieveMs: tDone - tSearch,
    scanned,
    coverage,
    confidence: weak ? clamp(Math.round(computeConfidence(hits) * 0.4), 5, 35) : computeConfidence(hits),
    weak,
    _indexMs: tEmbed - tIndex,
  } as RetrieveResult & { _indexMs: number };
}
