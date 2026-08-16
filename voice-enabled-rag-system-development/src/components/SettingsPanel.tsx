"use client";

import { useSettings } from "@/contexts/settings";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { XIcon } from "./icons";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">{label}</div>
      {children}
    </label>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-indigo-500" : "bg-zinc-300 dark:bg-zinc-700"}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
      />
    </button>
  );
}

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { settings, update, reset } = useSettings();
  const { voices, supported: ttsSupported } = useSpeechSynthesis();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <h2 className="text-sm font-bold">RAG settings</h2>
            <p className="text-[11px] text-zinc-400">Chunking · retrieval · voice output</p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <XIcon size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Retrieval</h3>
            <Row label={`Top-K retrieved chunks — ${settings.k}`}>
              <input
                type="range"
                min={1}
                max={10}
                value={settings.k}
                onChange={(e) => update({ k: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </Row>
            <Row label={`Hybrid weight — BM25 ${Math.round(settings.bm25Weight * 100)}% / vector ${100 - Math.round(settings.bm25Weight * 100)}%`}>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.bm25Weight}
                onChange={(e) => update({ bm25Weight: Number(e.target.value) })}
                className="w-full accent-violet-500"
              />
            </Row>
            <Row label="Query language">
              <select
                value={settings.language}
                onChange={(e) => update({ language: e.target.value as "auto" | "en" | "hi" })}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="auto">Auto-detect</option>
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </Row>
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Chunking (dataset pipeline)</h3>
            <Row label={`Chunk size — ${settings.chunkSize} tokens`}>
              <input
                type="range"
                min={80}
                max={400}
                step={20}
                value={settings.chunkSize}
                onChange={(e) => update({ chunkSize: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </Row>
            <Row label={`Chunk overlap — ${settings.overlap} tokens`}>
              <input
                type="range"
                min={0}
                max={80}
                step={4}
                value={settings.overlap}
                onChange={(e) => update({ overlap: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </Row>
            <p className="text-[11px] leading-relaxed text-zinc-400">
              Applied when the knowledge base is re-indexed from the Dataset page (semantic,
              sentence-boundary aware chunking with overlap).
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Output</h3>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Stream answers</span>
              <Toggle checked={settings.stream} onChange={(v) => update({ stream: v })} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Auto-play answers aloud</span>
              <Toggle checked={settings.autoplay} onChange={(v) => update({ autoplay: v })} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Show retrieved sources</span>
              <Toggle checked={settings.showSources} onChange={(v) => update({ showSources: v })} />
            </div>
            {ttsSupported && (
              <Row label="Preferred voice">
                <select
                  value={settings.voiceURI ?? ""}
                  onChange={(e) => update({ voiceURI: e.target.value || null })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <option value="">Auto (match language)</option>
                  {voices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </Row>
            )}
          </div>
        </div>

        <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
          <button
            onClick={reset}
            className="w-full rounded-xl border border-zinc-200 py-2 text-xs font-semibold text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Reset to defaults
          </button>
        </div>
      </div>
    </div>
  );
}
