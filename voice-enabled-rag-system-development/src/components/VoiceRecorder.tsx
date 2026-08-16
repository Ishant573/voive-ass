"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { MicIcon, StopIcon } from "./icons";

interface VoiceRecorderProps {
  language: string;
  disabled?: boolean;
  onTranscript: (text: string, sttMs?: number) => void;
}

/**
 * Microphone control with live transcription (Web Speech API, with a
 * MediaRecorder + Whisper fallback). The transcript stays editable —
 * stopping the recording copies it into the composer input.
 */
export function VoiceRecorder({ language, disabled, onTranscript }: VoiceRecorderProps) {
  const recognition = useSpeechRecognition();
  const [recording, setRecording] = useState(false);
  const lastFinal = useRef("");
  const sttStartRef = useRef(0);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const displayText = [recognition.final, recognition.interim].filter(Boolean).join(" ") || "";

  useEffect(() => {
    if (recognition.recording) {
      setRecording(true);
      sttStartRef.current = performance.now();
      lastFinal.current = "";
    } else if (recording) {
      const finalText = recognition.final.trim();
      if (finalText && finalText !== lastFinal.current) {
        lastFinal.current = finalText;
        const sttMs = Math.round(performance.now() - sttStartRef.current);
        onTranscriptRef.current(finalText, sttMs);
      }
      setRecording(false);
    }
  }, [recognition.recording, recognition.final, recording]);

  const toggle = () => {
    if (recording) {
      recognition.stop();
    } else {
      recognition.clear();
      recognition.start(language);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-label={recording ? "Stop recording" : "Start voice input"}
        title={recording ? "Stop recording" : "Ask by voice (English / हिंदी)"}
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-full transition-all",
          recording
            ? "animate-pulse-ring bg-rose-500 text-white"
            : "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400",
          disabled && "cursor-not-allowed opacity-40"
        )}
      >
        {recording ? <StopIcon size={17} /> : <MicIcon size={17} />}
      </button>

      {(recording || recognition.error) && (
        <div className="absolute bottom-14 left-0 z-30 w-80 max-w-[80vw] rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
          {recording && (
            <>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-rose-500">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rose-500" />
                Listening {recognition.usingWhisper ? "(Whisper)" : "(Web Speech)"} — speak English or हिंदी
              </div>
              <p className="mt-2 max-h-32 overflow-y-auto text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                {displayText || <span className="italic text-zinc-400">transcript appears here…</span>}
                {recognition.recording && <span className="animate-blink text-rose-400">▍</span>}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (displayText.trim()) {
                    const sttMs = Math.round(performance.now() - sttStartRef.current);
                    onTranscriptRef.current(displayText.trim(), sttMs);
                  }
                  recognition.stop();
                }}
                className="mt-2.5 w-full rounded-lg bg-rose-500 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-400"
              >
                Stop &amp; use transcript
              </button>
            </>
          )}
          {recognition.error && !recording && (
            <p className="text-xs text-amber-600 dark:text-amber-400">{recognition.error}</p>
          )}
        </div>
      )}
    </div>
  );
}
