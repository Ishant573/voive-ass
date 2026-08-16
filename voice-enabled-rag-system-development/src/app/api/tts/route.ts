import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET /api/tts — whether server-side ElevenLabs TTS is available. */
export async function GET() {
  return NextResponse.json({ available: Boolean(process.env.ELEVENLABS_API_KEY) });
}

/**
 * POST /api/tts — convert text to speech with ElevenLabs (optional; the
 * browser's Web Speech API is the default text-to-speech engine and
 * requires no keys). Body: { text, voiceId? }
 */
export async function POST(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "ElevenLabs not configured" }, { status: 501 });
  }
  const body = (await req.json().catch(() => ({}))) as { text?: string; voiceId?: string };
  const text = (body.text ?? "").trim().slice(0, 2000);
  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  const voiceId = body.voiceId || process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": key },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) {
    return NextResponse.json({ error: `elevenlabs http ${res.status}` }, { status: 502 });
  }
  const audio = await res.arrayBuffer();
  return new Response(audio, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
  });
}
