"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";
import { DEMO, daysBetween, fmtDate, inr } from "@/data/calendar";
import { invoices } from "@/data/invoices";
import { suppliers, otherSupplierSummaries, HERO_SUPPLIER_ID } from "@/data/suppliers";
import { priorityLevel, rank, summarise, type PriorityLevel } from "@/rules/priority";

const LEVEL_STYLE: Record<PriorityLevel, string> = {
  High: "bg-rose-50 text-rose-800 ring-rose-200",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200",
  Low: "bg-slate-100 text-slate-700 ring-slate-200",
};

function Kpi({ label, value, sub, warn }: { label: string; value: string; sub?: string; warn?: boolean }) {
  return (
    <div className={`card ${warn ? "border-amber-300 bg-amber-50/40" : ""}`}>
      <div className="h-section">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export default function QueuePage() {
  const [open, setOpen] = useState<string | null>(HERO_SUPPLIER_ID);
  const [filter, setFilter] = useState<"all" | "reject" | "ims">("all");

  const ranked = useMemo(() => {
    const hero = suppliers[0];
    const heroSummary = {
      ...summarise(hero.id, hero.name, hero.gstin, invoices.filter((i) => i.supplierId === hero.id)),
      headline: "2 Reject recommendations the evidence doesn't support · 1 credit note where Pending isn't available",
    };
    return [heroSummary, ...otherSupplierSummaries].map(rank).sort((a, b) => b.score - a.score);
  }, []);

  const rows = ranked.filter((r) =>
    filter === "all" ? true : filter === "reject" ? r.summary.rejectOnHighSimilarity > 0 || r.summary.supplierId === "orbit" : r.summary.imsAwaiting > 0,
  );
  const exposure = ranked.reduce((s, r) => s + r.summary.exposure, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Action queue</h1>
        <p className="text-sm text-muted">Ranked by deadlines, potential ITC exposure and actionability. Every rank shows its reasons.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="Exceptions" value={`${DEMO.totals.exceptions}`} sub={`of ${DEMO.totals.invoices} purchase invoices · ${DEMO.period}`} />
        <Kpi label="Potential ITC exposure" value={inr(exposure)} sub="Not a loss: under review" />
        <Kpi label="Draft GSTR-2B generation" value={`${daysBetween(DEMO.today, DEMO.imsCheckpoint)} days`} sub={`${fmtDate(DEMO.imsCheckpoint)}: no-action records in it are deemed accepted. A supplier's records go in only if filed by the cut-off; otherwise next period.`} warn />
        <Kpi label="GSTR-3B due" value={`${daysBetween(DEMO.today, DEMO.gstr3bDue)} days`} sub={fmtDate(DEMO.gstr3bDue)} />
      </div>

      <div className="flex gap-2 text-sm">
        {([["all", "All suppliers"], ["reject", "Reject recommendations"], ["ims", "IMS action due"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={filter === k ? "btn-primary" : "btn-secondary"}>{l}</button>
        ))}
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-surface text-left text-xs text-slate-500">
            <tr>
              <th className="px-4 py-2">Supplier</th>
              <th className="px-4 py-2">Exceptions</th>
              <th className="px-4 py-2">Exposure</th>
              <th className="px-4 py-2">Priority</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const s = r.summary;
              const isOpen = open === s.supplierId;
              const isHero = s.supplierId === HERO_SUPPLIER_ID;
              return (
                <tr key={s.supplierId} className="border-t border-line/70 align-top">
                  <td className="px-4 py-3">
                    <button onClick={() => setOpen(isOpen ? null : s.supplierId)} className="flex items-center gap-1 text-left font-medium">
                      {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />} {s.name}
                    </button>
                    <div className="ml-5 text-xs text-slate-500">{s.gstin}</div>
                    <div className={`ml-5 mt-1 text-xs ${isHero ? "font-medium text-rose-700" : "text-muted"}`}>
                      {isHero && <AlertTriangle size={12} className="mr-1 inline" />}
                      {s.headline}
                    </div>
                    {isOpen && (
                      <div className="ml-5 mt-3 rounded-lg border border-brand-100 bg-brand-50/50 p-3">
                        <div className="h-section mb-1 text-brand-700">Why ranked here</div>
                        <p className="mb-2 text-[11px] text-muted">Rules-based priority points, not a percentage.</p>
                        <ul className="space-y-1">
                          {r.reasons.map((x) => (
                            <li key={x.label} className="flex justify-between gap-4 text-xs">
                              <span>{x.label}</span>
                              <span className="font-mono text-slate-500">+{x.points}</span>
                            </li>
                          ))}
                          <li className="flex justify-between gap-4 border-t border-brand-100 pt-1 text-xs font-semibold">
                            <span>Total priority points</span>
                            <span className="font-mono">{r.score}</span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">{s.exceptions}</td>
                  <td className="px-4 py-3">{inr(s.exposure)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEVEL_STYLE[priorityLevel(r.score)]}`}>
                      Priority: {priorityLevel(r.score)} (rank {ranked.indexOf(r) + 1})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isHero ? (
                      <Link href={`/supplier/${s.supplierId}`} className="btn-primary">Open</Link>
                    ) : (
                      <span className="text-xs text-slate-400">Outside demo scope</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Section 16(4) outer limit for FY 2026-27: {fmtDate(DEMO.sec164Limit)} (or the annual return date, if earlier). Supplier signals are a supporting input only.
      </p>
    </div>
  );
}
