"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface RecognitionState {
  supported: boolean;
  usingWhisper: boolean;
  recording: boolean;
  interim: string;
  final: string;
  error: string | null;
  start: (lang: string) => void;
  stop: () => void;
  clear: () => void;
}

const SpeechRecognitionCtor = () =>
  window.SpeechRecognition || window.webkitSpeechRecognition || null;

/**
 * Speech-to-text: uses the browser Web Speech API when available (Chrome,
 * Edge, Safari); otherwise falls back to MediaRecorder + the server-side
 * Whisper endpoint (/api/transcribe) when configured.
 */
export function useSpeechRecognition(): RecognitionState {
  const [supported, setSupported] = useState(false);
  const [whisperAvailable, setWhisperAvailable] = useState(false);
  const [usingWhisper, setUsingWhisper] = useState(false);
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [final, setFinal] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const finalRef = useRef("");

  useEffect(() => {
    setSupported(Boolean(SpeechRecognitionCtor()));
    fetch("/api/transcribe")
      .then((r) => r.json())
      .then((d: { available: boolean }) => setWhisperAvailable(Boolean(d.available)))
      .catch(() => setWhisperAvailable(false));
  }, []);

  const stopWhisper = useCallback(async () => {
    const recorder = mediaRef.current;
    if (!recorder || recorder.state === "inactive") return;
    const stopped = new Promise<string>((resolve, reject) => {
      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          const form = new FormData();
          form.append("audio", blob, "audio.webm");
          const res = await fetch("/api/transcribe", { method: "POST", body: form });
          if (!res.ok) throw new Error("transcription failed");
          const data = (await res.json()) as { text?: string };
          resolve(data.text ?? "");
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      };
    });
    recorder.stop();
    try {
      const text = await stopped;
      finalRef.current = text;
      setFinal(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
    setRecording(false);
    setInterim("");
  }, []);

  const stopSpeech = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const stop = useCallback(() => {
    if (usingWhisper) void stopWhisper();
    else stopSpeech();
  }, [usingWhisper, stopWhisper, stopSpeech]);

  const start = useCallback(
    (lang: string) => {
      setError(null);
      finalRef.current = "";
      setFinal("");
      setInterim("");

      const Ctor = SpeechRecognitionCtor();
      if (Ctor) {
        setUsingWhisper(false);
        const recognition = new Ctor();
        recognition.lang = lang === "auto" ? navigator.language || "en-IN" : lang;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.onstart = () => setRecording(true);
        recognition.onresult = (event) => {
          let interimText = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) finalRef.current += result[0].transcript + " ";
            else interimText += result[0].transcript;
          }
          setFinal(finalRef.current.trim());
          setInterim(interimText);
        };
        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            setError("Microphone access denied. Please allow the microphone or type your question.");
          } else if (event.error !== "aborted") {
            setError(`Speech recognition error: ${event.error}`);
          }
        };
        recognition.onend = () => {
          setRecording(false);
          setInterim("");
        };
        recognitionRef.current = recognition;
        recognition.start();
        return;
      }

      // Fallback: record with MediaRecorder and send to Whisper
      if (whisperAvailable && navigator.mediaDevices?.getUserMedia) {
        setUsingWhisper(true);
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            const recorder = new MediaRecorder(stream);
            chunksRef.current = [];
            recorder.ondataavailable = (e) => {
              if (e.data.size > 0) chunksRef.current.push(e.data);
            };
            recorder.start();
            mediaRef.current = recorder;
            setRecording(true);
          })
          .catch(() => setError("Microphone access denied. Please type your question instead."));
        return;
      }

      setError("Voice input is not supported in this browser. Please type your question.");
    },
    [whisperAvailable]
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      mediaRef.current?.stop();
    };
  }, []);

  const clear = useCallback(() => {
    finalRef.current = "";
    setFinal("");
    setInterim("");
  }, []);

  return {
    supported: supported || whisperAvailable,
    usingWhisper,
    recording,
    interim,
    final,
    error,
    start,
    stop,
    clear,
  };
}
