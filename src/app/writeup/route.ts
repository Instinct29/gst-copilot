import { readFileSync } from "node:fs";
import path from "node:path";

// Serves docs/writeup.md as plain text (opens in the browser), read at build time so it always matches the repo.
export const dynamic = "force-static";

export function GET() {
  const text = readFileSync(path.join(process.cwd(), "docs", "writeup.md"), "utf8");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
