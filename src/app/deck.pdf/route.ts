import { readFileSync } from "node:fs";
import path from "node:path";

// Serves docs/deck.pdf inline so the deck opens in the browser. Read at build time.
export const dynamic = "force-static";

export function GET() {
  const file = readFileSync(path.join(process.cwd(), "docs", "deck.pdf"));
  return new Response(file, {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="GST-Exception-Resolution-Copilot.pdf"' },
  });
}
