// LLM layer: Gemini (via REST), Groq-hosted Llama/Mistral (OpenAI-compatible)
// and a deterministic extractive generator that answers strictly from the
// retrieved context. Provider chain: Gemini → Groq → extractive.

import { tokenize } from "./tokenizer";
import type { ChatTurn } from "./types";

export interface RagContextItem {
  index: number;
  text: string;
  docId: string;
  lang: string;
}

export interface LlmOptions {
  stream?: boolean;
  onDelta?: (text: string) => void;
  history?: ChatTurn[];
  /** raw retrieval scores were too low to trust the context */
  weak?: boolean;
}

export interface LlmResult {
  answer: string;
  provider: string;
  notFound: boolean;
}

export function availableLlmProviders(): { gemini: boolean; groq: boolean; extractive: boolean } {
  return {
    gemini: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    groq: Boolean(process.env.GROQ_API_KEY),
    extractive: true,
  };
}

export function buildRagPrompt(
  contexts: RagContextItem[],
  query: string,
  language: string,
  history?: ChatTurn[]
): { system: string; user: string } {
  const system = `You are an intelligent Retrieval-Augmented Generation assistant.

Use ONLY the retrieved context below to answer the user's question.
If the answer cannot be found in the retrieved passages, respond exactly with:
"I could not find sufficient information in the dataset."

Rules:
- Answer in the same language as the question (English questions -> English, Hindi questions -> Hindi).
- Cite the passages you use inline with [1], [2] markers that match the context numbers below.
- Be concise, factual and complete. Never invent information that is not in the context.
- Use the conversation history only to interpret follow-up questions; still ground every answer in the retrieved context.`;

  const contextBlock = contexts
    .map((c) => `[${c.index}] (doc: ${c.docId}) ${c.text}`)
    .join("\n\n");

  let user = `Retrieved Context:\n${contextBlock || "(no relevant passages retrieved)"}\n\nQuestion:\n${query}\n\nAnswer:`;

  if (history && history.length > 0) {
    const lines = history
      .slice(-4)
      .map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`)
      .join("\n");
    user = `Conversation history:\n${lines}\n\n${user}`;
  }
  void language;
  return { system, user };
}

function sanitizeAnswer(answer: string, contextCount: number): string {
  let out = answer
    .replace(/\[\s*(\d+)\s*\]/g, (_m, num: string) => {
      const n = parseInt(num, 10);
      return n >= 1 && n <= contextCount ? `[${n}]` : "";
    })
    .replace(/\s{2,}/g, " ")
    .trim();
  out = out.replace(/^Answer:\s*/i, "").trim();
  return out;
}

function notFoundMessage(queryLanguage: string): string {
  if (queryLanguage === "hi") {
    return "मुझे डेटासेट में पर्याप्त जानकारी नहीं मिल सकी।";
  }
  return "I could not find sufficient information in the dataset.";
}

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

async function callGemini(
  system: string,
  user: string,
  opts: LlmOptions
): Promise<string> {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) throw new Error("no gemini key");
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent${opts.stream ? "?alt=sse" : ""}`;
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.stream ? 90_000 : 45_000),
  });
  if (!res.ok) throw new Error(`gemini http ${res.status}`);
  if (!opts.stream) {
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    return text.trim();
  }
  if (!res.body) throw new Error("gemini stream empty");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let out = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const delta = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        if (delta) {
          out += delta;
          opts.onDelta?.(delta);
        }
      } catch {
        // ignore partial JSON chunks
      }
    }
  }
  return out.trim();
}

async function callGroq(system: string, user: string, opts: LlmOptions): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("no groq key");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
      max_tokens: 1024,
      stream: Boolean(opts.stream),
    }),
    signal: AbortSignal.timeout(opts.stream ? 90_000 : 45_000),
  });
  if (!res.ok) throw new Error(`groq http ${res.status}`);
  if (!opts.stream) {
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content ?? "").trim();
  }
  if (!res.body) throw new Error("groq stream empty");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let out = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] };
        const delta = json.choices?.[0]?.delta?.content ?? "";
        if (delta) {
          out += delta;
          opts.onDelta?.(delta);
        }
      } catch {
        // ignore partial JSON
      }
    }
  }
  return out.trim();
}

interface SentencePick {
  text: string;
  score: number;
  contextIndex: number;
}

/** Deterministic extractive generator: answer composed of the top query-relevant
 *  sentences from the retrieved context, with citation markers. Never invents text. */
function extractiveAnswer(contexts: RagContextItem[], query: string, queryLanguage: string, opts: LlmOptions): string {
  if (opts.weak) {
    if (opts.stream) opts.onDelta?.(notFoundMessage(queryLanguage));
    return notFoundMessage(queryLanguage);
  }
  const qTerms = tokenize(query).filter((t) => !["what", "is", "the", "of", "in", "a", "and", "for", "क्या", "की", "का", "के", "है", "हैं", "में"].includes(t));
  const sentenceSplit = /(?<=[.!?।॥…])\s+|\n+/;
  const candidates: SentencePick[] = [];
  for (const ctx of contexts.slice(0, 2)) {
    const sentences = ctx.text.split(sentenceSplit).map((s) => s.trim()).filter((s) => s.length > 4);
    for (const sentence of sentences) {
      const toks = tokenize(sentence);
      let score = 0;
      for (const t of qTerms) if (toks.includes(t)) score += 1;
      if (score === 0) continue;
      score += 0.15;
      candidates.push({ text: sentence, score, contextIndex: ctx.index });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  const picked: SentencePick[] = [];
  for (const cand of candidates) {
    if (picked.length >= 3) break;
    const candToks = new Set(tokenize(cand.text));
    let overlap = 0;
    for (const p of picked) {
      for (const t of tokenize(p.text)) if (candToks.has(t)) overlap += 1;
    }
    if (picked.length > 0 && overlap / Math.max(1, candToks.size) > 0.55) continue;
    picked.push(cand);
  }
  if (picked.length === 0) return notFoundMessage(queryLanguage);
  picked.sort((a, b) => a.contextIndex - b.contextIndex || b.score - a.score);
  const parts = picked.map((p) => `${p.text} [${p.contextIndex}]`);
  if (opts.stream) {
    for (let i = 0; i < parts.length; i++) opts.onDelta?.((i > 0 ? " " : "") + parts[i]);
    return parts.join(" ");
  }
  return parts.join(" ");
}

/**
 * Generate a grounded answer. Tries Gemini → Groq → extractive extractor.
 * Always falls back to the extractive generator so the app works keyless.
 */
export async function generateAnswer(
  contexts: RagContextItem[],
  query: string,
  queryLanguage: string,
  opts: LlmOptions = {}
): Promise<LlmResult> {
  const { system, user } = buildRagPrompt(contexts, query, queryLanguage, opts.history);
  let raw: string | null = null;
  let provider = "extractive";

  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
    try {
      raw = await callGemini(system, user, opts);
      provider = GEMINI_MODEL;
    } catch (err) {
      console.warn("[llm] gemini failed:", err instanceof Error ? err.message : err);
    }
  }

  if (raw === null && process.env.GROQ_API_KEY) {
    try {
      raw = await callGroq(system, user, opts);
      provider = `groq/${GROQ_MODEL}`;
    } catch (err) {
      console.warn("[llm] groq failed:", err instanceof Error ? err.message : err);
    }
  }

  if (raw !== null) {
    const answer = sanitizeAnswer(raw, contexts.length);
    if (answer) {
      const nf = /could not find sufficient information/i.test(answer) || /डेटासेट में पर्याप्त जानकारी नहीं मिल/i.test(answer);
      return { answer, provider, notFound: nf };
    }
  }

  // Extractive fallback (also streams when requested)
  const answer = extractiveAnswer(contexts, query, queryLanguage, opts);
  return {
    answer: sanitizeAnswer(answer, contexts.length),
    provider: "extractive",
    notFound: answer === notFoundMessage(queryLanguage),
  };
}
