import "dotenv/config";
import { ensureSeeded } from "../src/lib/seed";
import { runRagPipeline } from "../src/lib/rag";

async function main() {
  await ensureSeeded();
  const t = Date.now();
  const res = await runRagPipeline({ query: "Who built the Taj Mahal and where is it located?", k: 5, language: "auto", stream: false });
  console.log("EN ANSWER:", res.answer);
  console.log("EN SOURCES:", res.sources.map((s) => `${s.index}:${s.lang}:fused=${s.scores.fused.toFixed(2)},bm25=${s.scores.bm25.toFixed(2)},cos=${s.scores.cosine.toFixed(2)}`).join(" | "));
  console.log("EN METRICS:", JSON.stringify(res.metrics));
  const res2 = await runRagPipeline({ query: "ताजमहल किसने बनवाया?", k: 5, language: "auto", stream: false });
  console.log("HI ANSWER:", res2.answer);
  console.log("HI SOURCES:", res2.sources.map((s) => `${s.index}:${s.lang}:fused=${s.scores.fused.toFixed(2)}`).join(" | "));
  console.log("HI METRICS:", JSON.stringify(res2.metrics));
  const res3 = await runRagPipeline({ query: "What is the capital of France?", k: 5, stream: false });
  console.log("OOD ANSWER:", res3.answer, "| notFound:", res3.notFound, "| conf:", res3.metrics.confidence);
  console.log("TOTAL TEST TIME:", Date.now() - t, "ms");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
