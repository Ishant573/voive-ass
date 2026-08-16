"use client";

import { useCallback, useEffect, useState } from "react";
import { cn, formatMs, timeAgo } from "@/lib/utils";
import { useSettings } from "@/contexts/settings";
import { DatabaseIcon, LayersIcon, RefreshIcon } from "@/components/icons";
import type { DatasetStats } from "@/lib/types";

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{label}</div>
      <div className={cn("mt-1.5 text-2xl font-bold", accent && "text-gradient")}>{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-zinc-400">{sub}</div>}
    </div>
  );
}

const PIPELINE_STEPS = [
  { title: "Fetch", desc: "MSMARCO-XI query–passage pairs (Hindi + English), via Hugging Face or bundled extract." },
  { title: "Clean", desc: "HTML stripped, entities unescaped, whitespace and punctuation normalized." },
  { title: "Chunk", desc: "Semantic chunking on sentence boundaries with configurable size + overlap." },
  { title: "Embed", desc: "Sentence-transformers (MiniLM, q8) or hashed n-gram vectors — stored in PostgreSQL." },
  { title: "Index", desc: "In-memory BM25 + vector index for hybrid search with metadata filtering." },
  { title: "Evaluate", desc: "Held-out gold query→passage pairs power Recall@K, Precision@K and MRR." },
];

export default function DatasetPage() {
  const { settings } = useSettings();
  const [stats, setStats] = useState<DatasetStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reseeding, setReseeding] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      const data = (await res.json()) as DatasetStats;
      setStats(data);
      setError(null);
      return data;
    } catch {
      setError("Failed to load dataset stats");
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const poll = async () => {
      const data = await load();
      if (!cancelled && data && data.status.status !== "ready") {
        timer = setTimeout(poll, 2500);
      }
    };
    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [load]);

  const reseed = async () => {
    if (reseeding) return;
    setReseeding(true);
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chunkSize: settings.chunkSize, overlap: settings.overlap }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) setError(data.error ?? "Re-seed failed");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setReseeding(false);
    }
  };

  const seeding = stats?.status.status === "seeding" || reseeding;
  const langs = stats?.langs ?? {};

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Dataset &amp; vector store</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Knowledge base built from{" "}
            <a
              href="https://huggingface.co/datasets/ai4bharat/MSMARCO-XI"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-indigo-500 hover:underline"
            >
              ai4bharat/MSMARCO-XI
            </a>
          </p>
        </div>
        <button
          onClick={reseed}
          disabled={seeding}
          className={cn(
            "flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-400",
            seeding && "cursor-not-allowed opacity-60"
          )}
        >
          <RefreshIcon size={15} className={cn(seeding && "animate-spin")} />
          {seeding ? "Indexing…" : "Re-index dataset"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-600 dark:border-rose-500/30 dark:text-rose-400">
          {error}
        </div>
      )}

      {seeding && (
        <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-500/5 p-4 dark:border-indigo-500/30">
          <div className="flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-300">
            <span>{stats?.status.stage ?? "Seeding…"}</span>
            <span className="font-mono">{stats?.status.progress ?? 0}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-500/10">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${stats?.status.progress ?? 2}%` }}
            />
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Chunks indexed" value={stats ? String(stats.chunks) : "—"} accent />
        <StatCard label="Passages" value={stats ? String(stats.passages) : "—"} />
        <StatCard
          label="Languages"
          value={stats ? `${Object.keys(langs).length}` : "—"}
          sub={Object.entries(langs)
            .map(([k, v]) => `${k.toUpperCase()} ${v}`)
            .join(" · ")}
        />
        <StatCard label="Queries served" value={stats ? String(stats.totalQueries) : "—"} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Embedder" value={stats?.embedder ?? "—"} />
        <StatCard label="Seed source" value={stats?.seedSource ?? "—"} />
        <StatCard
          label="Chunk config"
          value={stats ? `${stats.config.chunkSize}` : "—"}
          sub={`overlap ${stats?.config.overlap ?? 0} · semantic mode`}
        />
        <StatCard
          label="Indexing time"
          value={stats?.seedMs ? `${(stats.seedMs / 1000).toFixed(1)}s` : "—"}
          sub={stats?.seedAt ? `seeded ${timeAgo(stats.seedAt)}` : undefined}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Avg total latency" value={stats ? formatMs(stats.avgTotalMs) : "—"} />
        <StatCard label="Avg retrieval" value={stats ? formatMs(stats.avgRetrieveMs) : "—"} />
        <StatCard label="Avg LLM time" value={stats ? formatMs(stats.avgLlmMs) : "—"} />
        <StatCard
          label="User satisfaction"
          value={stats?.satisfaction != null ? `${stats.satisfaction}%` : "—"}
          sub="👍 share of rated answers"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            <LayersIcon size={14} />
            Processing pipeline
          </div>
          <ol className="mt-3 space-y-3">
            {PIPELINE_STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-[11px] font-bold text-indigo-500">
                  {i + 1}
                </span>
                <div>
                  <div className="text-sm font-semibold">{step.title}</div>
                  <div className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{step.desc}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            <DatabaseIcon size={14} />
            Sample passages
          </div>
          <div className="mt-3 space-y-2.5">
            {(stats?.sample ?? []).map((row) => (
              <div key={row.id} className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-500">
                    {row.lang}
                  </span>
                  <span className="truncate font-mono text-[10px] text-zinc-400">{row.docId}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {row.text}
                </p>
              </div>
            ))}
            {stats?.status.status === "ready" && (stats.sample ?? []).length === 0 && (
              <p className="text-xs text-zinc-400">No chunks yet — re-index the dataset.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
