import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { MarkdownDoc } from "@/components/MarkdownDoc";
import { PrintButton } from "@/components/PrintButton";

// Renders docs/writeup.md, read at build time so it always matches the repo.
export const dynamic = "force-static";
export const metadata: Metadata = { title: "Write-up · GST Exception Resolution Copilot" };

export default function WriteupPage() {
  const md = readFileSync(path.join(process.cwd(), "docs", "writeup.md"), "utf8");
  return <MarkdownDoc markdown={md} eyebrow="Write-up · docs/writeup.md" actions={<PrintButton />} />;
}
