import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { QueryMetrics, SourceHit } from "../lib/types";

/** Knowledge base chunks with stored embeddings (vector DB backed by PostgreSQL). */
export const chunks = pgTable("chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  docId: text("doc_id").notNull(),
  passageId: text("passage_id").notNull(),
  lang: text("lang").notNull(),
  chunkIndex: integer("chunk_index").notNull().default(0),
  text: text("text").notNull(),
  tokens: integer("tokens").notNull().default(0),
  provider: text("provider").notNull().default("hash"),
  embedding: jsonb("embedding").$type<number[]>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Held-out query → relevant passage pairs used to compute Recall@K / MRR. */
export const goldPairs = pgTable("gold_pairs", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  language: text("language").notNull(),
  passageId: text("passage_id").notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value"),
});

export const queryLogs = pgTable("query_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  query: text("query").notNull(),
  language: text("language").notNull().default("auto"),
  answer: text("answer").notNull().default(""),
  sources: jsonb("sources").$type<SourceHit[]>(),
  metrics: jsonb("metrics").$type<QueryMetrics>(),
  confidence: integer("confidence").notNull().default(0),
  totalMs: integer("total_ms").notNull().default(0),
  feedback: integer("feedback"), // 1 = up, -1 = down
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const evaluations = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  metrics: jsonb("metrics").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
