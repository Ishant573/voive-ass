// CLI entry for running the dataset pipeline outside the web server.
// Usage: npx tsx scripts/seed-cli.ts
import "dotenv/config";
import { reseed } from "../src/lib/seed";

async function main() {
  console.log("[seed-cli] starting MSMARCO-XI dataset pipeline…");
  const result = await reseed({
    chunkSize: Number(process.env.SEED_CHUNK_SIZE ?? 180),
    overlap: Number(process.env.SEED_OVERLAP ?? 24),
    maxRows: process.env.SEED_MAX_ROWS ? Number(process.env.SEED_MAX_ROWS) : undefined,
  });
  console.log("[seed-cli] complete:", JSON.stringify(result, null, 2));
  process.exit(0);
}

main().catch((err) => {
  console.error("[seed-cli] failed:", err);
  process.exit(1);
});
