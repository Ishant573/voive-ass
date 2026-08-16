// Embedding providers:
//  1. multilingual-minilm  (Xenova/paraphrase-multilingual-MiniLM-L12-v2, q8)
//  2. all-minilm            (Xenova/all-MiniLM-L6-v2, q8, English-only)
//  3. hash                  (FNV hashed word + char n-gram bag, zero download)
// The provider chain is resolved once and cached; every failure falls back
// to the next provider, ending with the deterministic hash embedder so the
// pipeline always works offline.

import { tokenize } from "./tokenizer";

export const EMBEDDING_DIM = 384;

export type EmbedderName = "multilingual-minilm" | "all-minilm" | "hash";

export interface Embedder {
  name: EmbedderName;
  multilingual: boolean;
  dim: number;
  embed(texts: string[], onProgress?: (done: number, total: number) => void): Promise<number[][]>;
}

function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Deterministic lexical embedding: hashed bag of words + character n-grams.
 * Works for every script (English, Devanagari, ...). L2-normalized.
 */
export function hashEmbed(text: string): number[] {
  const vec = new Float64Array(EMBEDDING_DIM);
  const terms = new Map<string, number>();

  const add = (gram: string, weight: number) => {
    terms.set(gram, (terms.get(gram) ?? 0) + weight);
  };

  for (const word of tokenize(text)) {
    add(`w:${word}`, 2);
    if (word.length >= 3) {
      for (let i = 0; i <= word.length - 3; i++) add(`c3:${word.slice(i, i + 3)}`, 1);
    } else if (word.length === 2) {
      add(`c2:${word}`, 1);
    }
  }

  for (const [gram, tf] of terms) {
    const h = fnv1a(gram);
    const bucket = h % EMBEDDING_DIM;
    const sign = h % 2 === 0 ? 1 : -1;
    vec[bucket] += sign * Math.sqrt(tf);
  }

  let norm = 0;
  for (let i = 0; i < EMBEDDING_DIM; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  const out = new Array<number>(EMBEDDING_DIM);
  for (let i = 0; i < EMBEDDING_DIM; i++) out[i] = vec[i] / norm;
  return out;
}

export function hashEmbedBatch(texts: string[]): number[][] {
  return texts.map((t) => hashEmbed(t));
}

export const HASH_EMBEDDER: Embedder = {
  name: "hash",
  multilingual: true,
  dim: EMBEDDING_DIM,
  async embed(texts, onProgress) {
    const out: number[][] = [];
    for (let i = 0; i < texts.length; i++) {
      out.push(hashEmbed(texts[i]));
      onProgress?.(i + 1, texts.length);
    }
    return out;
  },
};

interface ModelSpec {
  id: string;
  name: EmbedderName;
  multilingual: boolean;
  timeoutMs: number;
}

const MODEL_CHAIN: ModelSpec[] = [
  { id: "Xenova/paraphrase-multilingual-MiniLM-L12-v2", name: "multilingual-minilm", multilingual: true, timeoutMs: 200_000 },
  { id: "Xenova/all-MiniLM-L6-v2", name: "all-minilm", multilingual: false, timeoutMs: 120_000 },
];

let embedderPromise: Promise<Embedder> | null = null;

async function loadModel(): Promise<Embedder | null> {
  for (const spec of MODEL_CHAIN) {
    const started = Date.now();
    try {
      const t = await import("@huggingface/transformers");
      if (t.env) {
        t.env.allowLocalModels = false;
        t.env.useBrowserCache = false;
        t.env.cacheDir = "/tmp/hf-transformers-cache";
      }
      const pipe = await Promise.race([
        t.pipeline("feature-extraction", spec.id, { dtype: "q8" }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`model load timeout after ${spec.timeoutMs}ms`)), spec.timeoutMs)
        ),
      ]);
      if (!pipe) continue;
      const embed = async (texts: string[], onProgress?: (done: number, total: number) => void) => {
        const out: number[][] = [];
        const batchSize = 32;
        for (let start = 0; start < texts.length; start += batchSize) {
          const batch = texts.slice(start, start + batchSize);
          const tensor = await pipe(batch, { pooling: "mean", normalize: true });
          const n = tensor.dims[0];
          const d = tensor.dims[1];
          if (d !== EMBEDDING_DIM) throw new Error(`unexpected embedding dim ${d}`);
          const data = tensor.data as Float32Array;
          for (let i = 0; i < n; i++) {
            out.push(Array.from(data.slice(i * d, (i + 1) * d)));
          }
          onProgress?.(Math.min(start + batch.length, texts.length), texts.length);
        }
        return out;
      };
      console.log(`[embedding] using ${spec.id} (loaded in ${((Date.now() - started) / 1000).toFixed(1)}s)`);
      return { name: spec.name, multilingual: spec.multilingual, dim: EMBEDDING_DIM, embed };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[embedding] provider ${spec.id} failed (${(Date.now() - started) / 1000}s): ${msg}`);
    }
  }
  return null;
}

export function getEmbedder(): Promise<Embedder> {
  if (!embedderPromise) {
    embedderPromise = loadModel().then((model) => model ?? HASH_EMBEDDER);
  }
  return embedderPromise;
}

/**
 * Embed a batch of texts in a way that is consistent with the corpus.
 * If the corpus was embedded with a model that is unavailable now, the
 * hashing embedder is used and `mismatch` is reported (retrieval then
 * leans more heavily on BM25).
 */
export async function embedFor(
  corpusProvider: string,
  texts: string[],
  onProgress?: (done: number, total: number) => void
): Promise<{ vectors: number[][]; embedder: EmbedderName; mismatch: boolean }> {
  const embedder = await getEmbedder();
  if (corpusProvider === embedder.name) {
    return { vectors: await embedder.embed(texts, onProgress), embedder: embedder.name, mismatch: false };
  }
  if (corpusProvider === "hash") {
    return { vectors: hashEmbedBatch(texts), embedder: "hash", mismatch: false };
  }
  try {
    const vectors = await embedder.embed(texts, onProgress);
    return { vectors, embedder: embedder.name, mismatch: true };
  } catch (err) {
    console.warn("[embedding] fallback to hash embedder:", err);
    return { vectors: hashEmbedBatch(texts), embedder: "hash", mismatch: true };
  }
}
