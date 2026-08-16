"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { SparklesIcon } from "./icons";

interface Suggestion {
  query: string;
  language: string;
}

interface SuggestionsProps {
  onPick: (query: string) => void;
  disabled?: boolean;
}

export function Suggestions({ onPick, disabled }: SuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    fetch("/api/suggestions")
      .then((r) => r.json())
      .then((d: { suggestions?: Suggestion[] }) => setSuggestions(d.suggestions ?? []))
      .catch(() => undefined);
  }, []);

  if (suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        <SparklesIcon size={13} /> Try
      </span>
      {suggestions.map((s) => (
        <button
          key={s.query}
          type="button"
          disabled={disabled}
          onClick={() => onPick(s.query)}
          className={cn(
            "rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {s.language === "hi" ? "हिंदी · " : ""}
          {s.query.length > 64 ? `${s.query.slice(0, 64)}…` : s.query}
        </button>
      ))}
    </div>
  );
}
