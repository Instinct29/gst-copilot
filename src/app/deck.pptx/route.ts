import { readFileSync } from "node:fs";
import path from "node:path";

// Serves docs/deck.pptx as a download. Read at build time.
export const dynamic = "force-static";

export function GET() {
  const file = readFileSync(path.join(process.cwd(), "docs", "deck.pptx"));
  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'attachment; filename="GST-Exception-Resolution-Copilot.pptx"',
    },
  });
}
