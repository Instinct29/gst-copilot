"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ExceptionStatus, ItcStatus } from "@/data/types";
import { invoices, HERO_TYPO_A, HERO_TYPO_B, CREDIT_NOTE } from "@/data/invoices";
import { DEMO } from "@/data/calendar";
import { ai } from "@/ai/outputs";

export type Actor = "System" | "Rules" | "AI" | "Accountant" | "Supplier";
export interface AuditEntry {
  at: string;
  actor: Actor;
  invoiceId?: string;
  text: string;
  detail?: string;
}
export type DecisionAction = "verify" | "accept_fix_register" | "execute_reject" | "accept" | "reject" | "different_invoice" | "pending_remark";
export interface Decision {
  action: DecisionAction;
  note: string;
}

interface Status {
  exception: ExceptionStatus;
  itc: ItcStatus;
}

interface State {
  status: Record<string, Status>;
  decisions: Record<string, Decision>;
  email: { approved: boolean; subject?: string; body?: string; invoiceIds: string[] };
  simulated: boolean;
  audit: AuditEntry[];
  clock: number;
  decide: (invoiceId: string, d: Decision) => void;
  approveEmail: (subject: string, body: string, invoiceIds: string[], opts?: { auto?: boolean }) => void;
  simulate: () => void;
  reset: () => void;
}

const DECISION_TEXT: Record<DecisionAction, string> = {
  verify: "Chose: verify with supplier (Reject not executed)",
  accept_fix_register: "Chose: Accept in IMS (Reject not executed); purchase register fix recommended (Force Match in our books). No request to the supplier",
  pending_remark: "Chose: mark Pending in IMS with remark asking supplier to confirm the number (remark visible to supplier)",
  execute_reject: "Chose: execute Reject anyway",
  accept: "Chose: Accept",
  reject: "Chose: Reject",
  different_invoice: "Marked as a different invoice",
};

function seed() {
  const status: Record<string, Status> = {};
  for (const i of invoices) status[i.id] = { exception: i.exceptionStatus, itc: i.itcStatus };
  const aiTag = ai.generated ? `${ai.source ?? "Claude"} · ${ai.model}, prompts ${ai.promptVersion}` : "AI outputs not generated";
  const audit: AuditEntry[] = [
    { at: "12 Dec 2026 09:00", actor: "System", text: `Reconciliation for ${DEMO.period}: ${DEMO.totals.invoices} invoices, ${DEMO.totals.exceptions} exceptions`, detail: "Source: purchase register vs GSTR-2B / IMS" },
    { at: "Oct-2026 cycle", actor: "Accountant", invoiceId: CREDIT_NOTE, text: "Credit note kept Pending in IMS for Oct-2026" },
    ...[HERO_TYPO_A, HERO_TYPO_B].map((id) => {
      const s = invoices.find((i) => i.id === id)!.reconStatus;
      return { at: "12 Dec 2026 09:00", actor: "Rules" as const, invoiceId: id, text: `Existing IMS recommendation: Reject (${s} → Reject)` };
    }),
    { at: "12 Dec 2026 09:01", actor: "Rules", text: `Copilot evidence and field checks computed (${DEMO.rulesVersion})` },
    { at: "12 Dec 2026 09:01", actor: "AI", text: "Explanations and supplier draft attached", detail: aiTag },
  ];
  return {
    status,
    decisions: {},
    email: { approved: false, invoiceIds: [] as string[] },
    simulated: false,
    audit,
    clock: 0,
  };
}

function nextTime(clock: number) {
  const m = 10 + clock * 3;
  return `12 Dec 2026 ${String(10 + Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/**
 * Demo state persists in sessionStorage so a refresh or a direct link keeps progress
 * (closing the tab starts fresh). skipHydration avoids SSR/client mismatches: the Shell
 * calls useDemo.persist.rehydrate() after mount.
 */
export const useDemo = create<State>()(
  persist(
    (set, get) => ({
  ...seed(),

  decide: (invoiceId, d) =>
    set((s) => {
      const cur = s.status[invoiceId];
      let exception: ExceptionStatus = "Investigated";
      if (d.action === "accept" || d.action === "accept_fix_register") exception = "Matched";
      return {
        decisions: { ...s.decisions, [invoiceId]: d },
        status: { ...s.status, [invoiceId]: { ...cur, exception } },
        clock: s.clock + 1,
        audit: [...s.audit, { at: nextTime(s.clock), actor: "Accountant", invoiceId, text: DECISION_TEXT[d.action], detail: d.note || undefined }],
      };
    }),

  approveEmail: (subject, body, invoiceIds, opts) =>
    set((s) => {
      const status = { ...s.status };
      for (const id of invoiceIds) {
        if (s.decisions[id]?.action === "execute_reject") continue;
        if (status[id].exception === "Open" || status[id].exception === "Investigated")
          status[id] = { ...status[id], exception: "Awaiting supplier" };
      }
      return {
        email: { approved: true, subject, body, invoiceIds },
        status,
        clock: s.clock + 1,
        audit: [
          ...s.audit,
          opts?.auto
            ? { at: nextTime(s.clock), actor: "System", text: `Follow-up auto-approved (demo shortcut) covering ${invoiceIds.length} documents`, detail: "In production the accountant approves every follow-up." }
            : { at: nextTime(s.clock), actor: "Accountant", text: `Approved consolidated follow-up covering ${invoiceIds.length} documents`, detail: `Subject: ${subject}` },
          { at: nextTime(s.clock), actor: "System", text: "Sent via existing email system (simulated)" },
        ],
      };
    }),

  simulate: () => {
    if (get().simulated) return;
    set((s) => {
      const status = { ...s.status };
      const audit = [...s.audit];
      let lateResolved = 0;
      let carried = 0;
      for (const inv of invoices) {
        // Accepted + register fix: closes when the next reconciliation confirms the corrected register.
        if (status[inv.id].exception === "Matched" && s.decisions[inv.id]?.action === "accept_fix_register" && inv.nextPeriod?.correctedPr) {
          status[inv.id] = { exception: "Resolved", itc: "Eligibility review" };
          audit.push({ at: "Dec-2026 cycle", actor: "System", invoiceId: inv.id, text: "Purchase register fix confirmed: next reconciliation shows Match → exception Resolved; ITC status: Eligibility review (not auto-Eligible)", detail: inv.nextPeriod.outcome });
          continue;
        }
        if (status[inv.id].exception !== "Awaiting supplier" || !inv.nextPeriod) continue;
        const ok = inv.nextPeriod.reportedAfter !== null || inv.nextPeriod.correctedPr;
        if (!ok) {
          carried++;
          continue;
        }
        // Matching closes the exception. Eligibility is a separate review: never auto "Eligible".
        status[inv.id] = { exception: "Resolved", itc: "Eligibility review" };
        if (inv.issue === "reporting_timing") lateResolved++;
        else {
          audit.push({ at: "Dec-2026 cycle", actor: "Supplier", invoiceId: inv.id, text: "Supplier replied", detail: inv.nextPeriod.outcome });
          audit.push({ at: "Dec-2026 cycle", actor: "System", invoiceId: inv.id, text: "Next reconciliation confirms Match → exception Resolved; ITC status: Eligibility review (not auto-Eligible)" });
        }
      }
      if (lateResolved)
        audit.push({ at: "Dec-2026 cycle", actor: "System", text: `${lateResolved} late invoices now in IMS/2B with matching values → Resolved; ITC status: Eligibility review` });
      if (carried)
        audit.push({ at: "Dec-2026 cycle", actor: "System", text: `${carried} invoice still not reported → carried forward, stays Awaiting supplier` });
      return { status, audit, simulated: true };
    });
  },

  reset: () => set(seed()),
    }),
    {
      name: "gst-copilot-demo",
      version: 3, // v2: Typo A primary action changed to Pending; older saved decisions are discarded
      storage: createJSONStorage(() => sessionStorage),
      // Saved state from an older version starts the demo fresh.
      migrate: () => seed() as unknown as State,
      skipHydration: true,
      partialize: (s) => ({ status: s.status, decisions: s.decisions, email: s.email, simulated: s.simulated, audit: s.audit, clock: s.clock }),
    },
  ),
);
