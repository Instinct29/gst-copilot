import { CircleDot, Landmark } from "lucide-react";
import type { ExceptionStatus, ItcStatus, Source } from "@/data/types";

/*
 * Two visually distinct badge families:
 * - Exception status: square-ish chip with a status dot (workflow state).
 * - ITC status: pill with a dashed border and a ledger icon, in the violet family for review
 *   states (tax position, decided separately from matching).
 */
const EXC: Record<ExceptionStatus, { chip: string; dot: string }> = {
  Open: { chip: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-400" },
  Investigated: { chip: "bg-brand-50 text-brand-800 border-brand-200", dot: "bg-brand-500" },
  "Awaiting supplier": { chip: "bg-accent-50 text-accent-700 border-accent-100", dot: "bg-accent-400" },
  Matched: { chip: "bg-teal-50 text-teal-800 border-teal-200", dot: "bg-teal-500" },
  Resolved: { chip: "bg-emerald-50 text-emerald-800 border-emerald-200", dot: "bg-emerald-500" },
};
const ITC: Record<ItcStatus, string> = {
  "Eligibility review": "bg-violet-50 text-violet-800 border-violet-300",
  "ITC impact review": "bg-violet-50 text-violet-800 border-violet-300",
  Eligible: "bg-white text-violet-900 border-violet-500",
  Claimed: "bg-violet-100 text-violet-900 border-violet-500",
  Reversed: "bg-rose-50 text-rose-800 border-rose-300",
  "Not eligible": "bg-rose-100 text-rose-900 border-rose-400",
};

export function ExceptionBadge({ s }: { s: ExceptionStatus }) {
  const c = EXC[s];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${c.chip}`} title="Exception status (workflow)">
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} aria-hidden />
      Exception: {s}
    </span>
  );
}
export function ItcBadge({ s }: { s: ItcStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-dashed px-2 py-0.5 text-xs font-medium ${ITC[s]}`} title="ITC status (separate from matching)">
      <Landmark size={11} aria-hidden />
      ITC: {s}
    </span>
  );
}
export function SourceTag({ s }: { s: Source }) {
  return <span className="inline-flex max-w-[50%] items-center rounded border border-line bg-surface px-1.5 py-0.5 text-right font-mono text-[10px] text-muted sm:whitespace-nowrap">{s}</span>;
}
export function AiLabel({ text = "AI-drafted · needs accountant approval" }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-fuchsia-50 px-2 py-0.5 text-xs font-medium text-fuchsia-700 ring-1 ring-inset ring-fuchsia-200">
      <CircleDot size={10} aria-hidden /> {text}
    </span>
  );
}
export function RecChip({ rec }: { rec: string }) {
  const c =
    rec === "Reject"
      ? "bg-rose-50 text-rose-700 ring-rose-200"
      : rec === "Accept"
        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
        : rec === "Pending"
          ? "bg-accent-50 text-accent-700 ring-accent-100"
          : "bg-surface text-muted ring-line";
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${c}`}>{rec}</span>;
}
