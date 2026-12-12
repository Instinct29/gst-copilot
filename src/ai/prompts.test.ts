import { describe, expect, it } from "vitest";
import { buildPrompts, PROMPT_VERSION, SYSTEM } from "./prompts";
import outputs from "./generated/outputs.json";

const p = Object.fromEntries(buildPrompts().map((x) => [x.key, x.user]));

describe("prompts p1.2", () => {
  it("version is bumped", () => {
    expect(PROMPT_VERSION).toBe("p1.2");
  });
  it("system prompt carries the IMS deemed-acceptance rule and wording rules", () => {
    expect(SYSTEM).toContain("deemed accepted at draft GSTR-2B generation");
    expect(SYSTEM).toContain('Never say a record "stays open"');
    expect(SYSTEM).toContain("may delay ₹X of potential ITC");
    expect(SYSTEM).toContain("potential ITC reduction if accepted");
  });
  it("investigation facts include imsRules with deemed acceptance and recompute", () => {
    expect(p.typoA).toContain('"noActionOutcome": "Deemed accepted at draft GSTR-2B generation on 14 Dec 2026"');
    expect(p.typoA).toContain("GSTR-2B recompute");
    expect(p.typoB).toContain('"pendingAllowed": true');
    expect(p.typoB).toContain('"remarksVisibleToSupplier": true');
  });
  it("typo facts say Nov GSTR-1 is not filed, correction is possible, and IMS action resets", () => {
    for (const k of ["typoA", "typoB"]) {
      expect(p[k]).toContain('"gstr1FiledForPeriod": false');
      expect(p[k]).toContain('"supplierCanCorrectBeforeFiling": true');
      expect(p[k]).toContain('"imsActionResetsIfSupplierChangesRecord": true');
    }
    expect(p.creditNote).not.toContain('"supplierFiling": {');
    expect(SYSTEM).toContain("any IMS action taken now resets if the supplier changes the record");
  });
  it("credit note uses reduction-if-accepted, not exposure", () => {
    expect(p.creditNote).toContain('"potentialItcReductionIfAccepted": "₹3,600"');
    expect(p.creditNote.toLowerCase()).not.toContain("exposure");
    expect(p.creditNote).toContain('"pendingAllowed": false');
  });
  it("email facts label the supplier and ask for a correction before filing", () => {
    expect(p.followUp).toContain("Kaveri Packaging Pvt Ltd (example data)");
    expect(p.followUp).toContain("please correct it before filing your Nov-2026 GSTR-1 (amend it in GSTR-1/IFF only if already filed)");
    expect(p.followUp).toContain("\"supplierGstr1ForPeriodFiled\": false");
  });
});

describe("saved outputs match the current prompts", () => {
  const o = outputs as unknown as { promptVersion: string; prompts: { system: string; user: Record<string, string> }; outputs: Record<string, unknown> };
  it("were generated from the current version with the exact prompts", () => {
    expect(o.promptVersion).toBe(PROMPT_VERSION);
    expect(o.prompts.system).toBe(SYSTEM);
    for (const k of Object.keys(p)) expect(o.prompts.user[k]).toBe(p[k]);
  });
  it("contain none of the banned phrases", () => {
    const t = JSON.stringify(o.outputs).toLowerCase();
    for (const w of ["same invoice", "are the same", "itc lost", "itc eligible", "stays open", "checkpoint", "itc exposure"]) expect(t).not.toContain(w);
  });
  it("typo outputs mention correction before filing and the IMS reset", () => {
    const out = o.outputs as Record<string, { implications: string[] }>;
    for (const k of ["typoA", "typoB"]) {
      const t = out[k].implications.join(" ");
      expect(t).toContain("before filing");
      expect(t).toContain("resets");
    }
    expect(JSON.stringify(o.outputs)).toContain("before filing your Nov-2026 GSTR-1");
  });
});
