"use client";

import { useCallback, useEffect, useState } from "react";
import { cn, timeAgo } from "@/lib/utils";
import { ActivityIcon, ChartIcon, RefreshIcon } from "@/components/icons";
import type { EvalMetrics } from "@/lib/types";

function MetricCard({ label, value, unit, highlight }: { label: string; value: string; unit?: string; highlight?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
        highlight ? "border-indigo-300 bg-indigo-500/5 dark:border-indigo-500/40" : "border-zinc-200 bg-white"
      )}
    >
      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">{label}</div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className={cn("text-2xl font-bold", highlight && "text-gradient")}>{value}</span>
        {unit && <span className="text-xs text-zinc-400">{unit}</span>}
      </div>
    </div>
  );
}

export default function EvaluationPage() {
  const [goldPairs, setGoldPairs] = useState(0);
  const [runs, setRuns] = useState<EvalMetrics[]>([]);
  const [current, setCurrent] = useState<EvalMetrics | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/eval");
      const data = (await res.json()) as { goldPairs: number; runs: EvalMetrics[] };
      setGoldPairs(data.goldPairs);
      setRuns(data.runs);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const runEval = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/eval", { method: "POST" });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      const metrics = (await res.json()) as EvalMetrics;
      setCurrent(metrics);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  const display = current ?? runs[0] ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Retrieval evaluation</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Held-out MSMARCO-XI gold pairs ({goldPairs}) · recall, precision &amp; MRR over hybrid
            search (top-10)
          </p>
        </div>
        <button
          onClick={runEval}
          disabled={running || goldPairs === 0}
          className={cn(
            "flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-400",
            (running || goldPairs === 0) && "cursor-not-allowed opacity-60"
          )}
        >
          <RefreshIcon size={15} className={cn(running && "animate-spin")} />
          {running ? "Evaluating…" : "Run evaluation"}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-600 dark:border-rose-500/30 dark:text-rose-400">
          {error}
        </div>
      )}

      {!display && !running && (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
          <ChartIcon size={28} className="mx-auto text-zinc-300 dark:text-zinc-600" />
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            No evaluation runs yet. Run one to measure Recall@K, Precision@K and MRR against the
            dataset's gold query–passage pairs.
          </p>
        </div>
      )}

      {display && (
        <div className="mt-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <MetricCard label="Recall@5" value={display.recallAt5.toFixed(1)} unit="%" highlight />
            <MetricCard label="Recall@10" value={display.recallAt10.toFixed(1)} unit="%" />
            <MetricCard label="Precision@5" value={display.precisionAt5.toFixed(1)} unit="%" />
            <MetricCard label="MRR@10" value={display.mrrAt10.toFixed(3)} />
            <MetricCard label="Avg retrieval" value={String(display.meanRetrievalMs)} unit="ms" />
            <MetricCard label="Avg confidence" value={String(display.meanConfidence)} unit="%" />
          </div>
          <p className="mt-2 text-[11px] text-zinc-400">
            {display.numQueries} queries · top-{display.topK} hybrid retrieval ·{" "}
            {display.createdAt ? `run ${timeAgo(display.createdAt)}` : "just ran"}
          </p>
        </div>
      )}

      {runs.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 border-b border-zinc-100 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
            <ActivityIcon size={14} />
            Evaluation history
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-[11px] uppercase tracking-wider text-zinc-400 dark:border-zinc-800">
                  <th className="px-5 py-2.5 font-semibold">When</th>
                  <th className="px-3 py-2.5 font-semibold">Queries</th>
                  <th className="px-3 py-2.5 font-semibold">R@5</th>
                  <th className="px-3 py-2.5 font-semibold">R@10</th>
                  <th className="px-3 py-2.5 font-semibold">P@5</th>
                  <th className="px-3 py-2.5 font-semibold">MRR@10</th>
                  <th className="px-5 py-2.5 font-semibold">Retrieval ms</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id} className="border-b border-zinc-50 dark:border-zinc-800/60">
                    <td className="px-5 py-2.5 text-xs text-zinc-500">{timeAgo(run.createdAt)}</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{run.numQueries}</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{run.recallAt5.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{run.recallAt10.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{run.precisionAt5.toFixed(1)}%</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{run.mrrAt10.toFixed(3)}</td>
                    <td className="px-5 py-2.5 font-mono text-xs">{run.meanRetrievalMs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 text-sm leading-relaxed text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Metrics explained</h3>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs">
          <li>
            <strong>Recall@K</strong> — share of queries whose gold (relevant) passage appears among
            the top-K retrieved chunks.
          </li>
          <li>
            <strong>Precision@K</strong> — share of the top-K chunks that are relevant passages.
          </li>
          <li>
            <strong>MRR@10</strong> — mean reciprocal rank: average of 1/rank of the first relevant
            passage within the top-10.
          </li>
          <li>
            Gold pairs are created at seed time from the dataset's <code>is_selected</code>{" "}
            query–passage annotations and held out from normal use.
          </li>
        </ul>
      </div>
    </div>
  );
}
