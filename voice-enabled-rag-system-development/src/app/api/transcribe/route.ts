import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** GET /api/transcribe — whether server-side Whisper transcription is available. */
export async function GET() {
  return NextResponse.json({ available: Boolean(process.env.OPENAI_API_KEY) });
}

/**
 * POST /api/transcribe — server-side transcription with OpenAI Whisper.
 * Optional: works only when OPENAI_API_KEY is configured; the browser's
 * Web Speech API remains the primary speech-to-text engine.
 * Body: multipart/form-data with an audio file.
 */
export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "Whisper not configured" }, { status: 501 });
  }
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob)) {
    return NextResponse.json({ error: "audio file required" }, { status: 400 });
  }
  const whisper = new FormData();
  whisper.append("file", audio, "audio.webm");
  whisper.append("model", "whisper-1");
  const language = form?.get("language");
  if (typeof language === "string" && language !== "auto") whisper.append("language", language);

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: whisper,
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    return NextResponse.json({ error: `whisper http ${res.status}` }, { status: 502 });
  }
  const data = (await res.json()) as { text?: string };
  return NextResponse.json({ text: data.text ?? "" });
}
