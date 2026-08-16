import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { evaluations, goldPairs } from "@/db/schema";
import { getIndex } from "@/lib/vectorstore";
import { embedFor } from "@/lib/embedding";
import { ensureSeeded } from "@/lib/seed";
import type { EvalMetrics } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const EVAL_K = 10;

/** GET /api/eval — gold pair count + previous evaluation runs. */
export async function GET() {
  const goldCount = await db.select({ count: sql<number>`count(*)::int` }).from(goldPairs);
  const runs = await db.select().from(evaluations).orderBy(desc(evaluations.createdAt)).limit(10);
  return NextResponse.json({
    goldPairs: Number(goldCount[0]?.count ?? 0),
    runs: runs.map((r) => ({
      id: r.id,
      createdAt: new Date(r.createdAt).toISOString(),
      ...(r.metrics as Omit<EvalMetrics, "id" | "createdAt">),
    })),
  });
}

/** POST /api/eval — run retrieval evaluation over held-out gold pairs. */
export async function POST() {
  await ensureSeeded();
  const pairs = await db.select().from(goldPairs).limit(200);
  if (pairs.length === 0) {
    return NextResponse.json({ error: "no gold pairs available" }, { status: 400 });
  }
  const index = await getIndex();

  let found = 0;
  let recallAt5 = 0;
  let recallAt10 = 0;
  let precisionAt5 = 0;
  let mrr = 0;
  let retrievalMsTotal = 0;
  let confidenceTotal = 0;

  for (const pair of pairs) {
    const t0 = Date.now();
    const { vectors } = await embedFor(index.corpusEmbedder, [pair.query]);
    const { hits } = index.search(pair.query, vectors[0], {
      k: EVAL_K,
      language: pair.language,
      weights: { bm25: 0.5, vector: 0.5 },
    });
    retrievalMsTotal += Date.now() - t0;

    let rank = 0;
    for (let i = 0; i < hits.length; i++) {
      if (hits[i].chunk.passageId === pair.passageId) {
        rank = i + 1;
        break;
      }
    }
    if (rank > 0) {
      found += 1;
      mrr += 1 / rank;
      if (rank <= 5) {
        recallAt5 += 1;
        precisionAt5 += 1 / 5;
      }
      if (rank <= 10) recallAt10 += 1;
    }
    if (hits.length > 0) {
      const mean = hits.slice(0, 3).reduce((s, h) => s + h.fused, 0) / Math.min(3, hits.length);
      confidenceTotal += Math.round(Math.min(97, 100 * (0.8 * mean + 0.35 * hits[0].fused)));
    }
  }

  const n = pairs.length;
  const metrics: EvalMetrics = {
    id: 0,
    numQueries: n,
    topK: EVAL_K,
    recallAt5: Math.round((recallAt5 / n) * 1000) / 10,
    recallAt10: Math.round((recallAt10 / n) * 1000) / 10,
    precisionAt5: Math.round((precisionAt5 / n) * 1000) / 10,
    mrrAt10: Math.round((mrr / n) * 1000) / 1000,
    meanRetrievalMs: Math.round(retrievalMsTotal / n),
    meanConfidence: Math.round(confidenceTotal / n),
    createdAt: new Date().toISOString(),
  };
  void found;

  const inserted = await db
    .insert(evaluations)
    .values({ metrics: metrics as unknown as Record<string, unknown> })
    .returning({ id: evaluations.id });
  metrics.id = inserted[0]?.id ?? 0;

  return NextResponse.json(metrics);
}
