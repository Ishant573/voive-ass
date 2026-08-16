import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { chunks, queryLogs, settings } from "@/db/schema";
import { ensureSeeded, getSeedStatus, getStoredStatus } from "@/lib/seed";
import type { DatasetStats, QueryLogEntry, SeedStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/stats — dataset + analytics dashboard data.
 * Triggers background seeding when the database is empty and immediately
 * reports the seeding status (the client polls until "ready").
 */
export async function GET() {
  const [version] = await db.select().from(settings).where(eq(settings.key, "seed_version"));
  if (!version?.value) {
    ensureSeeded().catch((err) => console.error("[stats] background seed failed:", err));
    return NextResponse.json({
      status: getSeedStatus(),
      chunks: 0,
      passages: 0,
      documents: 0,
      langs: {},
      embedder: null,
      seedSource: null,
      seedAt: null,
      seedMs: null,
      config: { chunkSize: 0, overlap: 0 },
      totalQueries: 0,
      avgTotalMs: 0,
      avgRetrieveMs: 0,
      avgLlmMs: 0,
      satisfaction: null,
      recent: [],
      sample: [],
    } satisfies DatasetStats);
  }

  const allSettings = await db.select().from(settings);
  const map = new Map(allSettings.map((s) => [s.key, s.value ?? ""]));

  let status: SeedStatus = getSeedStatus();
  if (status.status === "empty" && map.get("seed_status")) {
    try {
      status = JSON.parse(map.get("seed_status") as string) as SeedStatus;
    } catch {
      // keep in-memory status
    }
  }
  void getStoredStatus(); // hydrate module state for later requests

  const chunkCount = await db.select({ count: sql<number>`count(*)::int` }).from(chunks);
  const passageCount = await db.select({ count: sql<number>`count(distinct passage_id)::int` }).from(chunks);
  const docCount = await db.select({ count: sql<number>`count(distinct doc_id)::int` }).from(chunks);
  const langRows = await db
    .select({ lang: chunks.lang, count: sql<number>`count(*)::int` })
    .from(chunks)
    .groupBy(chunks.lang);
  const langs: Record<string, number> = {};
  for (const row of langRows) langs[row.lang] = Number(row.count);

  const recentLogs = await db
    .select({
      id: queryLogs.id,
      query: queryLogs.query,
      language: queryLogs.language,
      confidence: queryLogs.confidence,
      totalMs: queryLogs.totalMs,
      metrics: queryLogs.metrics,
      feedback: queryLogs.feedback,
      createdAt: queryLogs.createdAt,
    })
    .from(queryLogs)
    .orderBy(desc(queryLogs.createdAt))
    .limit(50);

  const totalQueries = Number((await db.select({ count: sql<number>`count(*)::int` }).from(queryLogs))[0]?.count ?? 0);

  const recent: QueryLogEntry[] = recentLogs.map((r) => ({
    id: r.id,
    query: r.query,
    language: r.language,
    confidence: r.confidence,
    totalMs: r.totalMs,
    retrieveMs: typeof r.metrics?.retrieveMs === "number" ? r.metrics.retrieveMs : 0,
    llmMs: typeof r.metrics?.llmMs === "number" ? r.metrics.llmMs : 0,
    feedback: r.feedback,
    createdAt: new Date(r.createdAt).toISOString(),
  }));

  const withTimes = recentLogs.filter((r) => r.totalMs > 0);
  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const avgTotalMs = Math.round(avg(withTimes.map((r) => r.totalMs)));
  const avgRetrieveMs = Math.round(avg(withTimes.map((r) => (typeof r.metrics?.retrieveMs === "number" ? r.metrics.retrieveMs : 0))));
  const avgLlmMs = Math.round(avg(withTimes.map((r) => (typeof r.metrics?.llmMs === "number" ? r.metrics.llmMs : 0))));

  const rated = recentLogs.filter((r) => r.feedback !== null);
  const satisfaction = rated.length
    ? Math.round((rated.filter((r) => r.feedback === 1).length / rated.length) * 100)
    : null;

  const sampleRows = await db
    .select({ id: chunks.id, lang: chunks.lang, docId: chunks.docId, text: chunks.text })
    .from(chunks)
    .limit(6);

  return NextResponse.json({
    status,
    chunks: Number(chunkCount[0]?.count ?? 0),
    passages: Number(passageCount[0]?.count ?? 0),
    documents: Number(docCount[0]?.count ?? 0),
    langs,
    embedder: map.get("embedder") ?? null,
    seedSource: map.get("seed_source") ?? null,
    seedAt: map.get("seed_version") ?? null,
    seedMs: map.get("seed_ms") ? Number(map.get("seed_ms")) : null,
    config: {
      chunkSize: Number(map.get("chunk_size") ?? 0),
      overlap: Number(map.get("overlap") ?? 0),
    },
    totalQueries,
    avgTotalMs,
    avgRetrieveMs,
    avgLlmMs,
    satisfaction,
    recent,
    sample: sampleRows.map((r) => ({ id: r.id, lang: r.lang, docId: r.docId, text: r.text.slice(0, 220) })),
  } satisfies DatasetStats);
}
