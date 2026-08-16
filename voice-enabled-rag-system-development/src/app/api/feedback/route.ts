import { NextResponse } from "next/server";
import { db } from "@/db";
import { queryLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/feedback — store a user rating (1 up / -1 down) for a query log. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { id?: string; rating?: number };
  if (!body.id || ![1, -1, 0].includes(body.rating ?? 99)) {
    return NextResponse.json({ error: "id and rating (1|-1|0) required" }, { status: 400 });
  }
  await db.update(queryLogs).set({ feedback: body.rating as number }).where(eq(queryLogs.id, body.id));
  return NextResponse.json({ ok: true });
}
