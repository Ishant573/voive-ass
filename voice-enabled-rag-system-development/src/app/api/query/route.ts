import { NextResponse } from "next/server";
import { runRagPipeline } from "@/lib/rag";
import { ensureSeeded } from "@/lib/seed";
import type { QueryRequest } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * POST /api/query — main RAG endpoint.
 * Body: { query, k?, language?, history?, stream?, weights? }
 * With stream=true the response is Server-Sent Events:
 *   event: sources  data: { sources }
 *   event: delta    data: { delta }
 *   event: done     data: { logId, metrics, notFound }
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as QueryRequest;
  const query = (body.query ?? "").trim().slice(0, 1200);
  if (!query) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  await ensureSeeded();

  const request: QueryRequest = { ...body, query, k: Math.min(20, Math.max(1, body.k ?? 5)) };

  if (!body.stream) {
    const result = await runRagPipeline(request);
    return NextResponse.json(result);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      try {
        const result = await runRagPipeline(request, {
          onSources: (sources) => send("sources", { sources }),
          onDelta: (delta) => send("delta", { delta }),
        });
        send("done", { logId: result.logId, metrics: result.metrics, notFound: result.notFound });
      } catch (err) {
        send("error", { message: err instanceof Error ? err.message : String(err) });
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
