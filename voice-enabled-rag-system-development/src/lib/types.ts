// Shared types between client and server.

export type Language = "en" | "hi" | "auto";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface HybridWeights {
  bm25: number;
  vector: number;
}

/** One retrieved passage shown to the LLM and cited in the answer. */
export interface SourceHit {
  index: number; // 1-based citation number used in the prompt
  chunkId: string;
  docId: string;
  passageId: string;
  lang: string;
  text: string;
  chunkIndex: number;
  rank: number;
  scores: {
    bm25: number; // normalized 0..1
    cosine: number; // normalized 0..1
    fused: number; // final hybrid score 0..1
  };
}

export interface QueryMetrics {
  totalMs: number;
  sttMs: number; // measured client side, filled by the UI when known
  embedMs: number;
  retrieveMs: number;
  llmMs: number;
  topK: number;
  numChunks: number; // chunks scanned in the index
  confidence: number; // 0..100
  embedder: string;
  llmProvider: string;
  mismatch: boolean; // query embedding provider differs from corpus provider
  weights: HybridWeights;
}

export interface QueryRequest {
  query: string;
  k?: number;
  language?: Language;
  history?: ChatTurn[];
  stream?: boolean;
  weights?: HybridWeights;
  chunkSize?: number;
  overlap?: number;
}

export interface QueryResponse {
  logId: string;
  answer: string;
  sources: SourceHit[];
  metrics: QueryMetrics;
  notFound: boolean;
}

export interface SeedStatus {
  status: "empty" | "seeding" | "ready" | "error";
  progress: number; // 0..100
  stage: string;
  error?: string;
}

export interface QueryLogEntry {
  id: string;
  query: string;
  language: string;
  confidence: number;
  totalMs: number;
  retrieveMs: number;
  llmMs: number;
  feedback: number | null;
  createdAt: string;
}

export interface DatasetStats {
  status: SeedStatus;
  chunks: number;
  passages: number;
  documents: number;
  langs: Record<string, number>;
  embedder: string | null;
  seedSource: string | null;
  seedAt: string | null;
  seedMs: number | null;
  config: { chunkSize: number; overlap: number };
  totalQueries: number;
  avgTotalMs: number;
  avgRetrieveMs: number;
  avgLlmMs: number;
  satisfaction: number | null; // % positive feedback
  recent: QueryLogEntry[];
  sample: { id: string; lang: string; docId: string; text: string }[];
}

export interface EvalMetrics {
  id: number;
  numQueries: number;
  topK: number;
  recallAt5: number;
  recallAt10: number;
  precisionAt5: number;
  mrrAt10: number;
  meanRetrievalMs: number;
  meanConfidence: number;
  createdAt: string;
}
