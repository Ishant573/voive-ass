"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { cn, formatMs } from "@/lib/utils";
import type { SourceHit } from "@/lib/types";

interface ScoreBars {
  fused: number;
  bm25: number;
  cosine: number;
}

function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <div
        className={cn("h-full rounded-full", className ?? "bg-indigo-500")}
        style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
      />
    </div>
  );
}

export function SourceCard({ source }: { source: SourceHit }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-500/15 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
          {source.index}
        </span>
        <span className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          {source.docId}
        </span>
        <span className="ml-auto shrink-0 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {source.lang}
        </span>
      </div>
      <p
        className={cn(
          "mt-2 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300",
          !expanded && "line-clamp-3"
        )}
      >
        {source.text}
      </p>
      <div className="mt-2.5 flex items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          hybrid <Bar value={source.scores.fused} className="bg-violet-500" />
          {(source.scores.fused * 100).toFixed(0)}%
        </span>
        <span className="flex items-center gap-1.5">
          BM25 <Bar value={source.scores.bm25} className="bg-sky-500" />
        </span>
        <span className="flex items-center gap-1.5">
          vector <Bar value={source.scores.cosine} className="bg-emerald-500" />
        </span>
        <button
          onClick={() => setExpanded((e) => !e)}
          className="ml-auto shrink-0 font-medium text-indigo-500 hover:text-indigo-400"
        >
          {expanded ? "Less" : "More"}
        </button>
      </div>
    </div>
  );
}

export function SourcesPanel({ sources }: { sources: SourceHit[] }) {
  return (
    <div className="mt-3 space-y-2">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
        Retrieved context · {sources.length} passage{sources.length === 1 ? "" : "s"}
      </div>
      {sources.map((s) => (
        <SourceCard key={`${s.chunkId}-${s.index}`} source={s} />
      ))}
    </div>
  );
}

/** Split an answer into text and [n] citation chips. */
export function renderWithCitations(text: string): ReactNode[] {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (match) {
      return (
        <span
          key={i}
          title={`Source passage ${match[1]}`}
          className="mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md bg-indigo-500/15 px-1 align-middle text-[11px] font-bold text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300"
        >
          {match[1]}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceHit[];
  metrics?: import("@/lib/types").QueryMetrics;
  notFound?: boolean;
  streaming?: boolean;
}

interface ChatMessageProps {
  message: ChatMsg;
  speaking: boolean;
  feedback: number | null;
  showSources: boolean;
  onSpeak: () => void;
  onFeedback: (rating: 1 | -1) => void;
}

export function ChatMessage({ message, speaking, feedback, showSources, onSpeak, onFeedback }: ChatMessageProps) {
  const [sourcesOpen, setSourcesOpen] = useState(showSources);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const metricBadges = useMemo(() => {
    const m = message.metrics;
    if (!m) return null;
    return (
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          ⏱ {formatMs(m.totalMs)}
        </span>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          retrieval {formatMs(m.retrieveMs)}
        </span>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          LLM {formatMs(m.llmMs)}
        </span>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          top-{m.topK} · {m.numChunks} chunks
        </span>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 font-semibold",
            m.confidence >= 70
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : m.confidence >= 40
                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
          )}
        >
          {m.confidence}% confidence
        </span>
        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {m.llmProvider}
        </span>
      </div>
    );
  }, [message.metrics]);

  if (message.role === "user") {
    return (
      <div className="animate-fade-in-up flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-indigo-500 px-4 py-2.5 text-[15px] text-white shadow-md shadow-indigo-500/20">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up flex gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-400 text-white shadow-md shadow-indigo-500/20">
        <SparklesMini />
      </div>
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-tl-md border border-zinc-200 bg-white px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            <span>Grounded answer</span>
            {message.notFound && (
              <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-500">
                not found in dataset
              </span>
            )}
            {message.streaming && (
              <span className="flex items-center gap-1 text-indigo-400">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-indigo-400" />
                generating
              </span>
            )}
          </div>
          <div className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-100">
            {renderWithCitations(message.content)}
            {message.streaming && <span className="animate-blink text-indigo-400">▍</span>}
          </div>
          {metricBadges}

          <div className="mt-3 flex items-center gap-1 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
            <button
              onClick={onSpeak}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition",
                speaking
                  ? "bg-indigo-500/15 text-indigo-500"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              )}
              title={speaking ? "Stop speaking" : "Play answer aloud"}
            >
              {speaking ? <VolumeXIcon size={15} /> : <VolumeIcon size={15} />}
            </button>
            <button
              onClick={copy}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              title="Copy answer"
            >
              {copied ? <CheckIcon size={15} className="text-emerald-500" /> : <CopyIcon size={15} />}
            </button>
            <button
              onClick={() => onFeedback(feedback === 1 ? -1 : 1)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition",
                feedback === 1
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              )}
              title="Helpful"
            >
              <ThumbsUpIcon size={15} />
            </button>
            <button
              onClick={() => onFeedback(feedback === -1 ? 1 : -1)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition",
                feedback === -1
                  ? "bg-rose-500/15 text-rose-500"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              )}
              title="Not helpful"
            >
              <ThumbsDownIcon size={15} />
            </button>
            {message.sources && message.sources.length > 0 && (
              <button
                onClick={() => setSourcesOpen((o) => !o)}
                className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-indigo-500 transition hover:bg-indigo-500/10"
              >
                {message.sources.length} sources
                <ChevronDownIcon
                  size={13}
                  className={cn("transition-transform", sourcesOpen && "rotate-180")}
                />
              </button>
            )}
          </div>
          {sourcesOpen && message.sources && message.sources.length > 0 && (
            <SourcesPanel sources={message.sources} />
          )}
        </div>
      </div>
    </div>
  );
}

import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  SparklesIcon as SparklesMini,
  ThumbsDownIcon,
  ThumbsUpIcon,
  VolumeIcon,
  VolumeXIcon,
} from "./icons";
