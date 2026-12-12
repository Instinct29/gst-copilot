import { readFileSync } from "node:fs";
import path from "node:path";

// Serves the repo's PROMPTS.md as plain text, read at build time so it always matches the repo.
export const dynamic = "force-static";

export function GET() {
  const text = readFileSync(path.join(process.cwd(), "PROMPTS.md"), "utf8");
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
