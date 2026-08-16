import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { goldPairs } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATIC_SUGGESTIONS = [
  { query: "Who built the Taj Mahal?", language: "en" },
  { query: "ताजमहल किसने बनवाया?", language: "hi" },
  { query: "What is photosynthesis?", language: "en" },
  { query: "भारत का राष्ट्रीय पक्षी कौन सा है?", language: "hi" },
  { query: "When did India gain independence?", language: "en" },
  { query: "What is UPI and how does it work?", language: "en" },
];

/** GET /api/suggestions — query suggestions sampled from the dataset. */
export async function GET() {
  try {
    const rows = await db
      .select({ query: goldPairs.query, language: goldPairs.language })
      .from(goldPairs)
      .orderBy(sql`random()`)
      .limit(5);
    const dynamic = rows.map((r) => ({ query: r.query, language: r.language }));
    const seen = new Set(dynamic.map((d) => d.query));
    const merged = [...dynamic, ...STATIC_SUGGESTIONS.filter((s) => !seen.has(s.query))];
    return NextResponse.json({ suggestions: merged.slice(0, 8) });
  } catch {
    return NextResponse.json({ suggestions: STATIC_SUGGESTIONS });
  }
}
