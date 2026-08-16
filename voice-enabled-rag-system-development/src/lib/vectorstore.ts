// Hybrid vector store: PostgreSQL persists chunks + embeddings; this module
// keeps a fast in-memory index (BM25 + normalized embedding matrix) that
// supports semantic similarity search, metadata (language) filtering and
// explainable per-hit scoring.

import { asc } from "drizzle-orm";
import { db } from "../db";
import { chunks } from "../db/schema";
import { isStopword, tokenize } from "./tokenizer";
import { EMBEDDING_DIM } from "./embedding";
import type { HybridWeights } from "./types";

export interface IndexChunk {
  id: string;
  docId: string;
  passageId: string;
  lang: string;
  text: string;
  chunkIndex: number;
  provider: string;
  embedding: number[] | null;
}

export interface SearchHit {
  chunk: IndexChunk;
  bm25: number; // normalized 0..1
  cosine: number; // normalized 0..1
  fused: number; // final hybrid score 0..1
  bm25Raw: number; // unnormalized BM25 score
  cosineRaw: number; // raw cosine similarity
}

/** Okapi BM25 with IDF smoothing. */
class BM25 {
  private readonly docTokens: string[][];
  private readonly docFreq = new Map<string, number>();
  private readonly docTf: Map<string, number>[] = [];
  private readonly avgdl: number;
  private readonly k1 = 1.5;
  private readonly b = 0.75;
  private readonly numDocs: number;

  constructor(docs: string[][]) {
    this.docTokens = docs;
    this.numDocs = docs.length;
    let totalLen = 0;
    for (const tokens of docs) {
      totalLen += tokens.length;
      const tf = new Map<string, number>();
      for (const tok of tokens) tf.set(tok, (tf.get(tok) ?? 0) + 1);
      this.docTf.push(tf);
      for (const tok of tf.keys()) this.docFreq.set(tok, (this.docFreq.get(tok) ?? 0) + 1);
    }
    this.avgdl = docs.length > 0 ? totalLen / docs.length : 1;
  }

  idf(term: string): number {
    const df = this.docFreq.get(term) ?? 0;
    return Math.log(1 + (this.numDocs - df + 0.5) / (df + 0.5));
  }

  get docFrequency(): Map<string, number> {
    return this.docFreq;
  }

  score(terms: string[], allowed: (docIdx: number) => boolean): Float64Array {
    const scores = new Float64Array(this.numDocs);
    const counted: string[] = [];
    const seen = new Set<string>();
    for (const term of terms) {
      if (isStopword(term) || seen.has(term)) continue;
      seen.add(term);
      if (!this.docFreq.has(term)) continue;
      counted.push(term);
    }
    for (const term of counted) {
      const idf = this.idf(term);
      for (let i = 0; i < this.numDocs; i++) {
        if (!allowed(i)) continue;
        const tf = this.docTf[i].get(term);
        if (!tf) continue;
        const dl = this.docTokens[i].length;
        const denom = tf + this.k1 * (1 - this.b + (this.b * dl) / this.avgdl);
        scores[i] += (idf * tf * (this.k1 + 1)) / denom;
      }
    }
    return scores;
  }
}

export class HybridIndex {
  readonly chunks: IndexChunk[];
  readonly corpusEmbedder: string;
  readonly hasVectors: boolean;
  private readonly bm25: BM25;
  private readonly matrix: Float32Array | null; // n x dim, L2 normalized

  constructor(rows: IndexChunk[]) {
    this.chunks = rows;
    const providers = new Set(rows.map((r) => r.provider));
    this.corpusEmbedder =
      [...providers].find((p) => p !== "hash") ??
      (rows.length > 0 ? rows[0].provider : "hash");
    this.hasVectors = rows.some((r) => Array.isArray(r.embedding) && (r.embedding?.length ?? 0) === EMBEDDING_DIM);
    this.bm25 = new BM25(rows.map((r) => tokenize(r.text)));
    if (this.hasVectors) {
      const matrix = new Float32Array(rows.length * EMBEDDING_DIM);
      for (let i = 0; i < rows.length; i++) {
        const emb = rows[i].embedding ?? [];
        let norm = 0;
        for (let d = 0; d < EMBEDDING_DIM; d++) {
          const v = emb[d] ?? 0;
          norm += v * v;
        }
        norm = Math.sqrt(norm) || 1;
        for (let d = 0; d < EMBEDDING_DIM; d++) {
          matrix[i * EMBEDDING_DIM + d] = (emb[d] ?? 0) / norm;
        }
      }
      this.matrix = matrix;
    } else {
      this.matrix = null;
    }
  }

  get numChunks(): number {
    return this.chunks.length;
  }

  /** IDF of a term across the indexed corpus. */
  idfOf(term: string): number {
    return this.bm25.idf(term);
  }

  search(
    query: string,
    queryVec: number[],
    options: { k?: number; language?: string; weights?: HybridWeights } = {}
  ): { hits: SearchHit[]; scanned: number } {
    const k = Math.max(1, options.k ?? 5);
    const lang = options.language && options.language !== "auto" ? options.language : null;
    const weights = options.weights ?? { bm25: 0.5, vector: 0.5 };
    const n = this.chunks.length;

    const allowed = (i: number) => !lang || this.chunks[i].lang === lang;
    let scanned = 0;
    for (let i = 0; i < n; i++) if (allowed(i)) scanned++;

    const terms = tokenize(query).filter((t) => !isStopword(t));
    const bm25Scores = this.bm25.score(terms, allowed);

    // cosine = dot product (both query and rows are normalized)
    const cosine = new Float64Array(n);
    let useVec = this.hasVectors && queryVec.length === EMBEDDING_DIM;
    if (useVec) {
      for (let i = 0; i < n; i++) {
        if (!allowed(i)) continue;
        const emb = this.chunks[i].embedding;
        if (!emb || emb.length !== EMBEDDING_DIM) continue;
        let dot = 0;
        for (let d = 0; d < EMBEDDING_DIM; d++) dot += queryVec[d] * emb[d];
        cosine[i] = dot; // rows are normalized in storage, query normalized on embed
      }
    }

    // min-max normalize over the filtered population
    const normalize = (arr: Float64Array) => {
      let min = Infinity;
      let max = -Infinity;
      for (let i = 0; i < n; i++) {
        if (!allowed(i)) continue;
        const v = arr[i];
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const range = max - min || 1;
      const out = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        if (allowed(i)) out[i] = (arr[i] - min) / range;
      }
      return out;
    };

    const bm25n = normalize(bm25Scores);
    const cosn = useVec ? normalize(cosine) : new Float64Array(n);

    let wb = Math.max(0, weights.bm25);
    let wv = Math.max(0, weights.vector);
    if (!useVec) {
      wv = 0;
      wb = 1;
    }
    const wSum = wb + wv || 1;

    const scored: { i: number; fused: number }[] = [];
    for (let i = 0; i < n; i++) {
      if (!allowed(i)) continue;
      const fused = (wb * bm25n[i] + wv * cosn[i]) / wSum;
      if (bm25Scores[i] <= 0 && cosine[i] <= 0) continue;
      scored.push({ i, fused });
    }
    scored.sort((a, b) => b.fused - a.fused);

    // diversity: at most 2 chunks per passage
    const perPassage = new Map<string, number>();
    const hits: SearchHit[] = [];
    for (const { i, fused } of scored) {
      if (hits.length >= k) break;
      const chunk = this.chunks[i];
      const count = perPassage.get(chunk.passageId) ?? 0;
      if (count >= 2) continue;
      perPassage.set(chunk.passageId, count + 1);
      hits.push({
        chunk,
        bm25: round4(bm25n[i]),
        cosine: round4(cosn[i]),
        fused: round4(fused),
        bm25Raw: round4(bm25Scores[i]),
        cosineRaw: round4(cosine[i]),
      });
    }
    return { hits, scanned };
  }
}

function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

let indexPromise: Promise<HybridIndex> | null = null;

async function loadIndex(): Promise<HybridIndex> {
  const rows = await db.select().from(chunks).orderBy(asc(chunks.createdAt));
  const parsed: IndexChunk[] = rows.map((r) => ({
    id: r.id,
    docId: r.docId,
    passageId: r.passageId,
    lang: r.lang,
    text: r.text,
    chunkIndex: r.chunkIndex,
    provider: r.provider,
    embedding: Array.isArray(r.embedding) ? (r.embedding as number[]) : null,
  }));
  console.log(`[vectorstore] index loaded: ${parsed.length} chunks`);
  return new HybridIndex(parsed);
}

export function getIndex(): Promise<HybridIndex> {
  if (!indexPromise) indexPromise = loadIndex().catch((err) => {
    indexPromise = null;
    throw err;
  });
  return indexPromise;
}

export function resetIndex(): void {
  indexPromise = null;
}
