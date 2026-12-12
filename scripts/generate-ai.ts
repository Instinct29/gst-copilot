/**
 * Runs the prompts in src/ai/prompts.ts against Claude once and saves the JSON the app displays.
 * Usage:  $env:ANTHROPIC_API_KEY="..."; npm run generate:ai
 */
import Anthropic from "@anthropic-ai/sdk";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { buildPrompts, MODEL, PROMPT_VERSION, SYSTEM } from "../src/ai/prompts";

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set. Nothing generated.");
    process.exit(1);
  }
  const client = new Anthropic();
  const prompts = buildPrompts();
  const outputs: Record<string, unknown> = {};

  for (const p of prompts) {
    process.stdout.write(`→ ${p.key} ... `);
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: SYSTEM,
      messages: [{ role: "user", content: p.user }],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    outputs[p.key] = JSON.parse(json);
    console.log("ok");
  }

  const file = {
    generated: true,
    source: "Claude API run (scripts/generate-ai.ts)",
    model: MODEL,
    generatedAt: new Date().toISOString(),
    promptVersion: PROMPT_VERSION,
    outputs,
    prompts: { system: SYSTEM, user: Object.fromEntries(prompts.map((p) => [p.key, p.user])) },
  };
  const out = path.join(__dirname, "..", "src", "ai", "generated", "outputs.json");
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(file, null, 2));
  console.log(`Saved ${out}. Log this run in PROMPTS.md.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
