"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SendIcon } from "./icons";
import { VoiceRecorder } from "./VoiceRecorder";

interface ComposerProps {
  language: string;
  disabled: boolean;
  busy: boolean;
  onSubmit: (query: string, sttMs?: number) => void;
}

export function Composer({ language, disabled, busy, onSubmit }: ComposerProps) {
  const [value, setValue] = useState("");
  const sttMsRef = useRef<number | undefined>(undefined);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    const text = value.trim();
    if (!text || disabled || busy) return;
    onSubmit(text, sttMsRef.current);
    sttMsRef.current = undefined;
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const autoGrow = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${Math.min(160, el.scrollHeight)}px`;
  };

  return (
    <div className="flex items-end gap-2">
      <VoiceRecorder
        language={language}
        disabled={disabled || busy}
        onTranscript={(text, sttMs) => {
          sttMsRef.current = sttMs;
          setValue(text);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.focus();
              autoGrow(textareaRef.current);
            }
          });
        }}
      />
      <div className="flex flex-1 items-end gap-2 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2.5 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900">
        <textarea
          ref={textareaRef}
          value={value}
          rows={1}
          placeholder={disabled ? "Indexing dataset…" : "Ask about the dataset — type or tap the mic…"}
          onChange={(e) => {
            setValue(e.target.value);
            autoGrow(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          className="max-h-40 flex-1 resize-none bg-transparent py-1 text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim() || disabled || busy}
          aria-label="Send question"
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-md shadow-indigo-500/25 transition",
            (!value.trim() || disabled || busy) && "cursor-not-allowed opacity-40"
          )}
        >
          <SendIcon size={15} />
        </button>
      </div>
    </div>
  );
}
