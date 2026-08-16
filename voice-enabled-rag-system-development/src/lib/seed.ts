// Dataset processing pipeline for MSMARCO-XI:
//   fetch (live HF rows API) → clean → chunk (semantic + overlap) → embed
//   → store in PostgreSQL vector store → build gold pairs for evaluation.
// Falls back to a bundled MSMARCO-XI-format extract when HF is unreachable.

import { eq, sql } from "drizzle-orm";
import { db } from "../db";
import { chunks, goldPairs, settings } from "../db/schema";
import { chunkText, cleanText } from "./chunking";
import { getEmbedder, type EmbedderName } from "./embedding";
import { resetIndex } from "./vectorstore";
import { SAMPLE_ROWS, type SampleRow } from "./fallback-dataset";
import type { SeedStatus } from "./types";

export interface SeedOptions {
  maxRows?: number;
  chunkSize?: number;
  overlap?: number;
}

export interface SeedResult {
  source: string;
  rows: number;
  passages: number;
  chunks: number;
  ms: number;
  embedder: EmbedderName;
}

interface NormalizedRow {
  queryId: string;
  queryType: string;
  engQuery: string;
  otherQuery: string;
  otherLang: string;
  passages: { en: string; other: string; selected: boolean }[];
}

const TARGET_LANG_MAP: Record<string, string> = {
  hin: "hi",
  eng: "en",
  asm: "as",
  ben: "bn",
  guj: "gu",
  kan: "kn",
  mal: "ml",
  mar: "mr",
  nep: "ne",
  ori: "or",
  pan: "pa",
  san: "sa",
  tam: "ta",
  tel: "te",
  urd: "ur",
};

const STATUS_KEY = "seed_status";
const VERSION_KEY = "seed_version";

let currentStatus: SeedStatus = { status: "empty", progress: 0, stage: "not started" };
let seedPromise: Promise<SeedResult> | null = null;

function setStatus(partial: Partial<SeedStatus>): Promise<void> {
  currentStatus = { ...currentStatus, ...partial };
  return db
    .insert(settings)
    .values({ key: STATUS_KEY, value: JSON.stringify(currentStatus) })
    .onConflictDoUpdate({ target: settings.key, set: { value: sql`excluded.value` } })
    .then(() => undefined)
    .catch((err) => {
      console.warn("[seed] status write failed:", err);
    });
}

export function getSeedStatus(): SeedStatus {
  return currentStatus;
}

/** Read the persisted seeding status from the database (fresh process-safe). */
export async function getStoredStatus(): Promise<SeedStatus> {
  try {
    const stored = await db.select().from(settings).where(eq(settings.key, STATUS_KEY));
    if (stored[0]?.value) {
      const parsed = JSON.parse(stored[0].value) as SeedStatus;
      currentStatus = parsed;
      return parsed;
    }
  } catch {
    // fall through to in-memory status
  }
  return currentStatus;
}

async function putSetting(key: string, value: string) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value: sql`excluded.value` } });
}

/* ------------------------------------------------------------------ */
/* Live fetch attempts                                                 */
/* ------------------------------------------------------------------ */

interface HfRow {
  query?: string;
  Eng_Query?: string;
  query_id?: number | string;
  query_type?: string;
  target_lang?: string;
  passages?: {
    is_selected?: (number | boolean)[];
    English_passages?: string[];
    Translated_passages?: string[];
  };
}

async function fetchFromDatasetsServer(maxRows: number): Promise<NormalizedRow[]> {
  const base = "https://datasets-server.huggingface.co/rows";
  const params = new URLSearchParams({
    dataset: "ai4bharat/MSMARCO-XI",
    config: "default",
    split: "train",
    offset: "0",
    length: String(Math.min(maxRows, 100)),
  });
  const url = `${base}?${params.toString()}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`datasets-server http ${res.status}`);
  const data = (await res.json()) as { rows?: { row: HfRow }[] };
  const rows = data.rows ?? [];
  if (!rows.length) throw new Error("datasets-server returned no rows");
  return rows.map((r) => normalizeHfRow(r.row)).filter((r): r is NormalizedRow => r !== null);
}

function normalizeHfRow(row: HfRow): NormalizedRow | null {
  const qid = String(row.query_id ?? Math.floor(Math.random() * 1e9));
  const targetCode = (row.target_lang ?? "eng_Latn").split("_")[0]?.toLowerCase() ?? "eng";
  const otherLang = TARGET_LANG_MAP[targetCode] ?? targetCode.slice(0, 2);
  const engPassages = row.passages?.English_passages ?? [];
  const otherPassages = row.passages?.Translated_passages ?? [];
  const isSelected = row.passages?.is_selected ?? [];
  if (!engPassages.length && !otherPassages.length) return null;

  const passages: NormalizedRow["passages"] = [];
  const count = Math.max(engPassages.length, otherPassages.length);
  for (let i = 0; i < count; i++) {
    const en = cleanText(engPassages[i] ?? "");
    const other = cleanText(otherPassages[i] ?? "");
    if (en.length < 20 && other.length < 20) continue;
    passages.push({
      en: en || other,
      other: other || en,
      selected: Boolean(isSelected[i]),
    });
  }
  if (passages.length === 0) return null;

  const engQuery = (row.Eng_Query ?? row.query ?? "").replace(/^[)\s]+/, "").trim();
  const otherQuery = (row.query ?? "").trim();
  if (!engQuery && !otherQuery) return null;

  return {
    queryId: qid,
    queryType: row.query_type ?? "DESCRIPTION",
    engQuery,
    otherQuery,
    otherLang,
    passages,
  };
}

/* ------------------------------------------------------------------ */
/* Seed pipeline                                                       */
/* ------------------------------------------------------------------ */

async function runSeed(options: SeedOptions = {}): Promise<SeedResult> {
  const started = Date.now();
  const maxRows = options.maxRows ?? Number(process.env.SEED_MAX_ROWS ?? 800);
  const chunkSize = options.chunkSize ?? Number(process.env.SEED_CHUNK_SIZE ?? 180);
  const overlap = options.overlap ?? Number(process.env.SEED_OVERLAP ?? 24);

  setStatus({ status: "seeding", progress: 1, stage: "fetching MSMARCO-XI dataset" });

  let rows: NormalizedRow[];
  let source: string;
  try {
    rows = await fetchFromDatasetsServer(maxRows);
    source = "huggingface-rows-api";
  } catch (err) {
    console.warn(
      "[seed] live dataset fetch failed, using bundled extract:",
      err instanceof Error ? err.message : err
    );
    rows = SAMPLE_ROWS.map(normalizeSampleRow);
    source = "bundled-extract";
  }
  if (!rows.length) {
    rows = SAMPLE_ROWS.map(normalizeSampleRow);
    source = "bundled-extract";
  }

  setStatus({ progress: 8, stage: `cleaning ${rows.length} rows` });

  // Build documents: every passage in English + the other language.
  interface Doc {
    docId: string;
    passageId: string;
    lang: string;
    text: string;
    selected: boolean;
    queryEn: string;
    queryOther: string;
  }
  const docs: Doc[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    row.passages.forEach((p, i) => {
      const docId = `msmarco-xi/${row.queryId}/p${i}`;
      const variants: [string, string][] = [
        ["en", p.en],
        [row.otherLang, p.other],
      ];
      for (const [lang, text] of variants) {
        const key = `${lang}:${text.slice(0, 120)}`;
        if (!text || text.length < 20 || seen.has(key)) continue;
        seen.add(key);
        docs.push({
          docId,
          passageId: `${row.queryId}-p${i}-${lang}`,
          lang,
          text,
          selected: p.selected,
          queryEn: row.engQuery,
          queryOther: row.otherQuery,
        });
      }
    });
  }

  setStatus({ progress: 12, stage: `chunking ${docs.length} passages` });

  // Semantic chunking with overlap
  interface ChunkDoc {
    docId: string;
    passageId: string;
    lang: string;
    text: string;
    chunkIndex: number;
    tokens: number;
  }
  const chunkDocs: ChunkDoc[] = [];
  for (const doc of docs) {
    const parts = chunkText(doc.text, { chunkSize, overlap, mode: "semantic" });
    for (const part of parts) {
      chunkDocs.push({
        docId: doc.docId,
        passageId: doc.passageId,
        lang: doc.lang,
        text: part.text,
        chunkIndex: part.index,
        tokens: part.tokens,
      });
    }
  }

  setStatus({ progress: 20, stage: "loading embedding model" });

  const embedder = await getEmbedder();
  const embedderName: EmbedderName = embedder.name;

  setStatus({ progress: 25, stage: `embedding ${chunkDocs.length} chunks (${embedderName})` });

  const vectors = await embedder.embed(
    chunkDocs.map((c) => c.text),
    (done, total) => {
      const progress = 25 + Math.round((done / Math.max(1, total)) * 55);
      if (done % 64 === 0 || done === total) {
        setStatus({ progress, stage: `embedding chunks ${done}/${total} (${embedderName})` });
      }
    }
  );

  setStatus({ progress: 85, stage: "writing chunks to vector database" });

  await db.execute(sql`TRUNCATE TABLE chunks, gold_pairs`);

  const batchSize = 100;
  for (let i = 0; i < chunkDocs.length; i += batchSize) {
    const batch = chunkDocs.slice(i, i + batchSize);
    await db.insert(chunks).values(
      batch.map((c, j) => ({
        docId: c.docId,
        passageId: c.passageId,
        lang: c.lang,
        chunkIndex: c.chunkIndex,
        text: c.text,
        tokens: c.tokens,
        provider: embedderName,
        embedding: vectors[i + j],
      }))
    );
  }

  // Gold pairs for evaluation: query → selected passage (both languages)
  const gold: { query: string; language: string; passageId: string }[] = [];
  for (const doc of docs) {
    if (!doc.selected) continue;
    if (doc.lang === "en" && doc.queryEn) {
      gold.push({ query: doc.queryEn, language: "en", passageId: doc.passageId });
    }
    if (doc.lang !== "en" && doc.queryOther) {
      gold.push({ query: doc.queryOther, language: doc.lang, passageId: doc.passageId });
    }
  }
  const uniqueGold = gold.filter(
    (g, i, arr) => arr.findIndex((x) => x.query === g.query && x.passageId === g.passageId) === i
  );
  if (uniqueGold.length > 0) {
    await db.insert(goldPairs).values(uniqueGold.slice(0, 400));
  }

  const ms = Date.now() - started;
  await putSetting(VERSION_KEY, new Date().toISOString());
  await putSetting("seed_source", source);
  await putSetting("seed_ms", String(ms));
  await putSetting("seed_rows", String(rows.length));
  await putSetting("seed_passages", String(docs.length));
  await putSetting("seed_chunks", String(chunkDocs.length));
  await putSetting("embedder", embedderName);
  await putSetting("chunk_size", String(chunkSize));
  await putSetting("overlap", String(overlap));

  resetIndex();
  await setStatus({ status: "ready", progress: 100, stage: `seeded ${chunkDocs.length} chunks from ${source}` });

  console.log(
    `[seed] done: ${rows.length} rows → ${docs.length} passages → ${chunkDocs.length} chunks (${embedderName}) in ${(ms / 1000).toFixed(1)}s`
  );
  return {
    source,
    rows: rows.length,
    passages: docs.length,
    chunks: chunkDocs.length,
    ms,
    embedder: embedderName,
  };
}

function normalizeSampleRow(row: SampleRow, i: number): NormalizedRow {
  return {
    queryId: `sample-${i}`,
    queryType: row.type,
    engQuery: row.enQ,
    otherQuery: row.hiQ,
    otherLang: "hi",
    passages: row.passages.map((p: SampleRow["passages"][number]) => ({
      en: p.en,
      other: p.hi,
      selected: p.sel,
    })),
  };
}

/** Ensure the knowledge base exists; seeds once per database. */
export function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise.then(() => undefined);
  seedPromise = (async (): Promise<SeedResult> => {
    const [row] = await db.select().from(settings).where(eq(settings.key, VERSION_KEY));
    if (row?.value) {
      try {
        const stored = await db.select().from(settings).where(eq(settings.key, STATUS_KEY));
        currentStatus = JSON.parse(
          stored[0]?.value ?? '{"status":"ready","progress":100,"stage":"seeded"}'
        ) as SeedStatus;
      } catch {
        currentStatus = { status: "ready", progress: 100, stage: "seeded" };
      }
      return { source: "existing", rows: 0, passages: 0, chunks: 0, ms: 0, embedder: "hash" };
    }
    return runSeed();
  })().catch((err) => {
    seedPromise = null;
    setStatus({ status: "error", stage: err instanceof Error ? err.message : String(err) });
    throw err;
  });
  return seedPromise.then(() => undefined);
}

/** Force a full re-seed (used by the admin UI). */
export async function reseed(options: SeedOptions = {}): Promise<SeedResult> {
  if (seedPromise) {
    throw new Error("Seeding already in progress");
  }
  const promise = runSeed(options).catch((err) => {
    setStatus({ status: "error", stage: err instanceof Error ? err.message : String(err) });
    throw err;
  });
  seedPromise = promise;
  try {
    return await promise;
  } finally {
    seedPromise = null;
  }
}
