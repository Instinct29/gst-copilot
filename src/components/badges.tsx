import type { ExceptionStatus, ItcStatus, Source } from "@/data/types";

const EXC: Record<ExceptionStatus, string> = {
  Open: "bg-slate-100 text-slate-700 ring-slate-300",
  Investigated: "bg-sky-50 text-sky-700 ring-sky-200",
  "Awaiting supplier": "bg-amber-50 text-amber-800 ring-amber-200",
  Matched: "bg-teal-50 text-teal-700 ring-teal-200",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};
const ITC: Record<ItcStatus, string> = {
  "Eligibility review": "bg-violet-50 text-violet-700 ring-violet-200",
  "ITC impact review": "bg-violet-50 text-violet-700 ring-violet-200",
  Eligible: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Claimed: "bg-emerald-100 text-emerald-800 ring-emerald-300",
  Reversed: "bg-rose-50 text-rose-700 ring-rose-200",
  "Not eligible": "bg-rose-100 text-rose-800 ring-rose-300",
};

const base = "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap";

export function ExceptionBadge({ s }: { s: ExceptionStatus }) {
  return <span className={`${base} ${EXC[s]}`} title="Exception status">Exception: {s}</span>;
}
export function ItcBadge({ s }: { s: ItcStatus }) {
  return <span className={`${base} ${ITC[s]}`} title="ITC status (separate from matching)">ITC: {s}</span>;
}
export function SourceTag({ s }: { s: Source }) {
  return <span className="inline-flex items-center rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 whitespace-nowrap">{s}</span>;
}
export function AiLabel({ text = "AI-drafted · needs accountant approval" }: { text?: string }) {
  return <span className={`${base} bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200`}>✦ {text}</span>;
}
export function RecChip({ rec }: { rec: string }) {
  const c = rec === "Reject" ? "bg-rose-50 text-rose-700 ring-rose-200" : rec === "Accept" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : rec === "Pending" ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-slate-50 text-slate-500 ring-slate-200";
  return <span className={`${base} ${c}`}>{rec}</span>;
}
