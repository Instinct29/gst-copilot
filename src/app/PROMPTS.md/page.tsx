import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { MarkdownDoc } from "@/components/MarkdownDoc";
import { LINKS } from "@/data/links";

// Renders the repo's PROMPTS.md, read at build time so it always matches the repo.
export const dynamic = "force-static";
export const metadata: Metadata = { title: "PROMPTS.md · GST Exception Resolution Copilot" };

export default function PromptsPage() {
  const md = readFileSync(path.join(process.cwd(), "PROMPTS.md"), "utf8");
  return (
    <MarkdownDoc
      wide
      markdown={md}
      eyebrow="Prompt log · PROMPTS.md"
      actions={
        <a href={`${LINKS.repo}/blob/main/PROMPTS.md`} target="_blank" rel="noreferrer" className="rounded text-xs font-medium text-brand-700 hover:underline">
          View source on GitHub
        </a>
      }
    />
  );
}
