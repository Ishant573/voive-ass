import { NextResponse } from "next/server";
import { getSeedStatus, getStoredStatus, reseed } from "@/lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** GET /api/seed — current seeding status. */
export async function GET() {
  const memory = getSeedStatus();
  if (memory.status !== "empty") return NextResponse.json(memory);
  return NextResponse.json(await getStoredStatus());
}

/** POST /api/seed — trigger a full re-seed of the knowledge base. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    maxRows?: number;
    chunkSize?: number;
    overlap?: number;
  };
  if (getSeedStatus().status === "seeding") {
    return NextResponse.json({ ok: false, error: "Seeding already in progress" }, { status: 409 });
  }
  try {
    const result = await reseed({
      maxRows: body.maxRows ? Number(body.maxRows) : undefined,
      chunkSize: body.chunkSize ? Number(body.chunkSize) : undefined,
      overlap: body.overlap ? Number(body.overlap) : undefined,
    });
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
