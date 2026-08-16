"use client";

import { ActivityIcon, ClockIcon, GaugeIcon, LayersIcon } from "./icons";
import { cn, formatMs } from "@/lib/utils";
import type { QueryMetrics } from "@/lib/types";

export interface SessionStat {
  query: string;
  totalMs: number;
  confidence: number;
}

interface AnalyticsPanelProps {
  metrics: QueryMetrics | null;
  session: SessionStat[];
  streaming: boolean;
}

function LatencyRow({ label, ms, total, color }: { label: string; ms: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min(100, (ms / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
        <span className="font-mono font-medium text-zinc-700 dark:text-zinc-200">{formatMs(ms)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.max(2, pct)}%` }} />
      </div>
    </div>
  );
}

export function AnalyticsPanel({ metrics, session, streaming }: AnalyticsPanelProps) {
  const avgTotal = session.length
    ? Math.round(session.reduce((s, x) => s + x.totalMs, 0) / session.length)
    : 0;
  const avgConfidence = session.length
    ? Math.round(session.reduce((s, x) => s + x.confidence, 0) / session.length)
    : 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          <ActivityIcon size={14} />
          Pipeline latency
        </div>
        {metrics ? (
          <div className="mt-3 space-y-2.5">
            <LatencyRow label="Speech-to-text" ms={metrics.sttMs} total={metrics.totalMs} color="bg-amber-400" />
            <LatencyRow label="Query embedding" ms={metrics.embedMs} total={metrics.totalMs} color="bg-sky-400" />
            <LatencyRow label="Hybrid retrieval" ms={metrics.retrieveMs} total={metrics.totalMs} color="bg-violet-400" />
            <LatencyRow label="LLM generation" ms={metrics.llmMs} total={metrics.totalMs} color="bg-emerald-400" />
            <div className="border-t border-zinc-100 pt-2 dark:border-zinc-800">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                  <ClockIcon size={13} /> Total
                </span>
                <span className="font-mono">{formatMs(metrics.totalMs)}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className={cn("mt-3 rounded-lg p-3 text-xs text-zinc-500 dark:text-zinc-400", streaming && "animate-shimmer")}>
            {streaming ? "Measuring query pipeline…" : "Ask a question to see per-stage timings."}
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          <LayersIcon size={14} />
          Retrieval &amp; generation
        </div>
        {metrics ? (
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Top-K chunks</span>
              <span className="font-mono font-semibold">{metrics.topK}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Index size scanned</span>
              <span className="font-mono font-semibold">{metrics.numChunks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Embedder</span>
              <span className="font-mono">{metrics.embedder}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">LLM provider</span>
              <span className="max-w-[150px] truncate font-mono">{metrics.llmProvider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Hybrid weights</span>
              <span className="font-mono">
                BM25 {metrics.weights.bm25.toFixed(2)} · vec {metrics.weights.vector.toFixed(2)}
              </span>
            </div>
            {metrics.mismatch && (
              <div className="rounded-lg bg-amber-500/10 px-2 py-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                ⚠ corpus embedder unavailable — leaning on BM25
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">—</p>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          <GaugeIcon size={14} />
          Confidence
        </div>
        <div className="mt-3">
          <div className="flex items-end justify-between">
            <span className="text-2xl font-bold">{metrics ? `${metrics.confidence}%` : "—"}</span>
            <span className="text-[11px] text-zinc-400">session avg {avgConfidence}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700",
                (metrics?.confidence ?? 0) >= 70
                  ? "bg-emerald-500"
                  : (metrics?.confidence ?? 0) >= 40
                    ? "bg-amber-500"
                    : "bg-rose-500"
              )}
              style={{ width: `${metrics?.confidence ?? 0}%` }}
            />
          </div>
        </div>
      </div>

      {session.length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Session history ({session.length})
          </div>
          <div className="mt-2.5 space-y-2">
            {session.slice(-6).reverse().map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="min-w-0 flex-1 truncate text-zinc-600 dark:text-zinc-300">{s.query}</span>
                <span className="shrink-0 font-mono text-[10px] text-zinc-400">{formatMs(s.totalMs)}</span>
                <span
                  className={cn(
                    "shrink-0 rounded px-1 py-0.5 text-[10px] font-bold",
                    s.confidence >= 70
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}
                >
                  {s.confidence}%
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex justify-between border-t border-zinc-100 pt-2 text-[11px] text-zinc-400 dark:border-zinc-800">
            <span>avg total {formatMs(avgTotal)}</span>
            <span>avg confidence {avgConfidence}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
