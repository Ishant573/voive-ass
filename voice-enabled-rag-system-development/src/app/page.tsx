"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { uid, readSSE } from "@/lib/utils";
import { useSettings } from "@/contexts/settings";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { AnalyticsPanel, type SessionStat } from "@/components/AnalyticsPanel";
import { ChatMessage, type ChatMsg } from "@/components/ChatMessage";
import { Composer } from "@/components/Composer";
import { SettingsPanel } from "@/components/SettingsPanel";
import { Suggestions } from "@/components/Suggestions";
import { DatabaseIcon, LanguagesIcon, SlidersIcon } from "@/components/icons";
import type { DatasetStats, QueryResponse, SeedStatus, SourceHit } from "@/lib/types";

function isHindi(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export default function AssistantPage() {
  const { settings, update } = useSettings();
  const tts = useSpeechSynthesis();

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [seedStatus, setSeedStatus] = useState<SeedStatus | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [session, setSession] = useState<SessionStat[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, number>>({});

  const scrollRef = useRef<HTMLDivElement>(null);

  const ready = seedStatus?.status === "ready";

  // Poll dataset status until the knowledge base is indexed.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const poll = async () => {
      try {
        const res = await fetch("/api/stats");
        const stats = (await res.json()) as DatasetStats;
        if (cancelled) return;
        setSeedStatus(stats.status);
        if (stats.status.status !== "ready" && !cancelled) {
          timer = setTimeout(poll, 2500);
        }
      } catch {
        if (!cancelled) timer = setTimeout(poll, 4000);
      }
    };
    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const submit = useCallback(
    async (query: string, sttMs?: number) => {
      if (!ready || busy) return;
      setBusy(true);

      const userMsg: ChatMsg = { id: uid(), role: "user", content: query };
      const assistantMsg: ChatMsg = {
        id: uid(),
        role: "assistant",
        content: "",
        streaming: true,
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setStreamingId(assistantMsg.id);

      const history = messages
        .filter((m) => !m.streaming && m.content)
        .slice(-4)
        .map((m) => ({ role: m.role, content: m.content }));

      const patchAssistant = (patch: Partial<ChatMsg>) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsg.id ? { ...m, ...patch } : m))
        );
      };

      const finish = (result: QueryResponse) => {
        patchAssistant({
          content: result.answer,
          sources: result.sources,
          metrics: { ...result.metrics, sttMs: sttMs ?? 0 },
          notFound: result.notFound,
          streaming: false,
        });
        setStreamingId(null);
        setBusy(false);
        setSession((prev) => [
          ...prev,
          { query, totalMs: result.metrics.totalMs + (sttMs ?? 0), confidence: result.metrics.confidence },
        ]);
        if (settings.autoplay && result.answer && !result.notFound) {
          const lang = isHindi(result.answer) ? "hi" : "en";
          tts.speak(result.answer, lang, settings.voiceURI);
        }
      };

      const fail = (message: string) => {
        patchAssistant({
          content: `Something went wrong: ${message}`,
          streaming: false,
        });
        setStreamingId(null);
        setBusy(false);
      };

      const weights = { bm25: settings.bm25Weight, vector: 1 - settings.bm25Weight };

      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            k: settings.k,
            language: settings.language,
            stream: settings.stream,
            weights,
            chunkSize: settings.chunkSize,
            overlap: settings.overlap,
            history,
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          fail(err.error ?? `HTTP ${res.status}`);
          return;
        }
        if (settings.stream) {
          let accumulated = "";
          let sources: SourceHit[] | undefined;
          await readSSE(res, (event, data) => {
            if (event === "sources") {
              sources = (data as { sources: SourceHit[] }).sources;
              patchAssistant({ sources });
            } else if (event === "delta") {
              accumulated += (data as { delta: string }).delta;
              patchAssistant({ content: accumulated });
            } else if (event === "done") {
              const done = data as { logId: string; metrics: QueryResponse["metrics"]; notFound: boolean };
              finish({ logId: done.logId, answer: accumulated, sources: sources ?? [], metrics: done.metrics, notFound: done.notFound });
            } else if (event === "error") {
              fail((data as { message: string }).message);
            }
          });
        } else {
          const result = (await res.json()) as QueryResponse;
          finish(result);
        }
      } catch (err) {
        fail(err instanceof Error ? err.message : String(err));
      }
    },
    [ready, busy, messages, settings, tts]
  );

  const speakMessage = useCallback(
    (msg: ChatMsg) => {
      if (speakingId === msg.id) {
        tts.stop();
        setSpeakingId(null);
        return;
      }
      const lang = isHindi(msg.content) ? "hi" : "en";
      const ok = tts.speak(msg.content, lang, settings.voiceURI);
      if (ok) {
        setSpeakingId(msg.id);
        window.setTimeout(() => setSpeakingId((cur) => (cur === msg.id ? null : cur)), 30000);
      }
    },
    [speakingId, settings.voiceURI, tts]
  );

  const rateMessage = useCallback(
    (msg: ChatMsg, rating: 1 | -1) => {
      const next = feedback[msg.id] === rating ? null : rating;
      setFeedback((prev) => ({ ...prev, [msg.id]: next ?? 0 }));
      void fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id, rating: next ?? 0 }),
      }).catch(() => undefined);
    },
    [feedback]
  );

  const lastMetrics = [...messages].reverse().find((m) => m.metrics)?.metrics ?? null;

  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col px-4 md:px-6">
      <header className="flex items-center justify-between border-b border-zinc-200 py-3 dark:border-zinc-800">
        <div>
          <h1 className="text-sm font-bold tracking-tight">Voice assistant</h1>
          <p className="text-[11px] text-zinc-400">
            Voice → text → hybrid retrieval → grounded generation → voice out
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs dark:border-zinc-800">
            <LanguagesIcon size={14} className="text-indigo-400" />
            <select
              value={settings.language}
              onChange={(e) => update({ language: e.target.value as "auto" | "en" | "hi" })}
              className="bg-transparent text-xs font-medium outline-none dark:bg-transparent"
            >
              <option value="auto">Auto</option>
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
            </select>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium transition hover:border-indigo-300 dark:border-zinc-800 dark:hover:border-indigo-500/50"
          >
            <SlidersIcon size={14} />
            Settings
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto py-5 pr-1">
            {messages.length === 0 && (
              <div className="animate-fade-in-up mx-auto max-w-lg pt-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-400 text-white shadow-xl shadow-indigo-500/25">
                  <DatabaseIcon size={24} />
                </div>
                <h2 className="mt-4 text-lg font-bold">
                  Ask MSMARCO-XI <span className="text-gradient">by voice</span>
                </h2>
                <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                  Tap the microphone and ask in English or हिंदी. Answers are retrieved from the
                  dataset, generated with citations, and read back aloud.
                </p>
                <div className="mt-5 flex justify-center">
                  <Suggestions onPick={(q) => void submit(q)} disabled={!ready || busy} />
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                speaking={speakingId === msg.id}
                feedback={feedback[msg.id] ?? null}
                showSources={settings.showSources}
                onSpeak={() => speakMessage(msg)}
                onFeedback={(r) => rateMessage(msg, r)}
              />
            ))}

            {messages.length > 0 && !busy && (
              <div className="flex justify-center">
                <Suggestions onPick={(q) => void submit(q)} disabled={!ready} />
              </div>
            )}
          </div>

          <div className="border-t border-zinc-200 py-3 dark:border-zinc-800">
            <Composer
              language={settings.language}
              disabled={!ready}
              busy={busy}
              onSubmit={(q, sttMs) => void submit(q, sttMs)}
            />
            <p className="mt-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
              {streamingId ? "Generating answer…" : "Answers are grounded in retrieved passages — citations like [1] link to sources below each answer."}
            </p>
          </div>
        </div>

        {/* Analytics rail */}
        <aside className="ml-6 hidden w-80 shrink-0 overflow-y-auto py-5 xl:block">
          <AnalyticsPanel metrics={lastMetrics} session={session} streaming={busy} />
        </aside>
      </div>

      {/* Seeding overlay */}
      {!ready && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                <DatabaseIcon size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Indexing MSMARCO-XI dataset</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {seedStatus?.stage ?? "Preparing knowledge base…"}
                </p>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                style={{ width: `${seedStatus?.progress ?? 2}%` }}
              />
            </div>
            <p className="mt-2 text-right text-[11px] font-mono text-zinc-400">
              {seedStatus?.progress ?? 0}%
            </p>
            <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
              Fetching query–passage pairs, cleaning, semantic chunking and embedding passages.
              This happens once per database.
            </p>
          </div>
        </div>
      )}

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
