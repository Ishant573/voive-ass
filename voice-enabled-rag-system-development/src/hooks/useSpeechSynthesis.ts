"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface VoiceOption {
  uri: string;
  name: string;
  lang: string;
}

/**
 * Text-to-speech using the browser Web Speech API with voice selection and
 * automatic Hindi/English voice matching.
 */
export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices().filter(
        (v) => v.lang.startsWith("en") || v.lang.startsWith("hi")
      );
      voicesRef.current = list;
      setVoices(list.map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang })));
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, lang: string, preferredVoiceURI?: string | null) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const target = lang === "hi" ? "hi" : "en";
      const options = voicesRef.current.filter((v) => v.lang.startsWith(target));
      const preferred = preferredVoiceURI
        ? voicesRef.current.find((v) => v.voiceURI === preferredVoiceURI)
        : undefined;
      utterance.voice =
        preferred ?? options.find((v) => v.lang.includes("IN")) ?? options[0] ?? null;
      utterance.lang = preferred?.lang ?? (target === "hi" ? "hi-IN" : "en-IN");
      utterance.rate = 1;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    []
  );

  return { voices, speaking, speak, stop, supported: typeof window !== "undefined" && "speechSynthesis" in window };
}
