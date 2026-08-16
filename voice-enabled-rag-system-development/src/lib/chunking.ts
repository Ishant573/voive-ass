// Dataset chunking: cleaning, semantic (sentence-boundary aware) chunking
// with configurable chunk size / overlap, plus a recursive token-level mode.

import { tokenize } from "./tokenizer";

export interface Chunk {
  text: string;
  index: number;
  tokens: number;
}

export interface ChunkOptions {
  chunkSize?: number; // target tokens per chunk (default 180)
  overlap?: number; // tokens carried over between chunks (default 24)
  mode?: "semantic" | "recursive";
}

const DEFAULT_CHUNK_SIZE = 180;
const DEFAULT_OVERLAP = 24;

/** Strip markup, unescape common entities and normalize whitespace. */
export function cleanText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

const SENTENCE_SPLIT = /(?<=[.!?।॥…])\s+|\n+/;

function splitSentences(text: string): string[] {
  return text
    .split(SENTENCE_SPLIT)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Recursive token-level splitting with overlap. */
function splitByTokens(text: string, tokens: string[], chunkSize: number, overlap: number): Chunk[] {
  const chunks: Chunk[] = [];
  if (tokens.length <= chunkSize) {
    chunks.push({ text, index: 0, tokens: tokens.length });
    return chunks;
  }
  let start = 0;
  let i = 0;
  while (start < tokens.length) {
    const end = Math.min(start + chunkSize, tokens.length);
    const slice = tokens.slice(start, end);
    chunks.push({ text: slice.join(" "), index: i, tokens: slice.length });
    if (end >= tokens.length) break;
    start = Math.max(end - overlap, start + 1);
    i += 1;
  }
  return chunks;
}

/**
 * Semantic chunker: prefer sentence boundaries, falling back to recursive
 * token splitting for sentences longer than the chunk size. A configurable
 * token overlap is carried between consecutive chunks.
 */
export function chunkText(text: string, options?: ChunkOptions): Chunk[] {
  const chunkSize = Math.max(8, options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
  const overlap = Math.min(Math.max(0, options?.overlap ?? DEFAULT_OVERLAP), Math.floor(chunkSize / 2));
  const mode = options?.mode ?? "semantic";
  const cleaned = cleanText(text);
  if (!cleaned) return [];

  const tokens = tokenize(cleaned);
  if (tokens.length === 0) return [];
  if (tokens.length <= chunkSize) {
    return [{ text: cleaned, index: 0, tokens: tokens.length }];
  }

  const chunks: Chunk[] = [];

  const push = (part: string, partTokens: string[]) => {
    const prev = chunks[chunks.length - 1];
    if (prev && overlap > 0) {
      const prevTokens = tokenize(prev.text);
      const tail = prevTokens.slice(Math.max(0, prevTokens.length - overlap));
      const merged = tail.join(" ") + " " + part.trim();
      chunks.push({ text: merged.trim(), index: chunks.length, tokens: tokenize(merged).length });
    } else {
      chunks.push({ text: part.trim(), index: chunks.length, tokens: partTokens.length });
    }
  };

  if (mode === "recursive") {
    return splitByTokens(cleaned, tokens, chunkSize, overlap);
  }

  // Semantic mode: merge sentences up to chunkSize tokens.
  const sentences = splitSentences(cleaned);
  let buffer: string[] = [];
  let bufferTokens = 0;

  const flush = () => {
    if (buffer.length > 0) push(buffer.join(" "), tokenize(buffer.join(" ")));
    buffer = [];
    bufferTokens = 0;
  };

  for (const sentence of sentences) {
    const sentTokens = tokenize(sentence);
    if (sentTokens.length === 0) continue;
    if (sentTokens.length > chunkSize) {
      flush();
      for (const c of splitByTokens(sentence, sentTokens, chunkSize, overlap)) {
        chunks.push(c);
      }
      continue;
    }
    if (bufferTokens + sentTokens.length > chunkSize && buffer.length > 0) {
      flush();
    }
    buffer.push(sentence);
    bufferTokens += sentTokens.length;
  }
  flush();
  return chunks;
}

/** Approximate token count for a text (word-based, multilingual). */
export function countTokens(text: string): number {
  return tokenize(text).length;
}
