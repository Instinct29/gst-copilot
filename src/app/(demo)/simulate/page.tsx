"use client";
import Link from "next/link";
import { PlayCircle, Download, Info } from "lucide-react";
import { invoices } from "@/data/invoices";
import { DEMO } from "@/data/calendar";
import { useDemo, type Actor } from "@/state/store";
import { ExceptionBadge, ItcBadge } from "@/components/badges";

const ACTOR: Record<Actor, string> = {
  System: "bg-slate-500",
  Rules: "bg-sky-500",
  AI: "bg-fuchsia-500",
  Accountant: "bg-brand-600",
  Supplier: "bg-amber-500",
};

export default function SimulatePage() {
  const { status, audit, simulated, simulate, email } = useDemo();
  const list = invoices.filter((i) => i.supplierId === "kaveri");

  const exportAudit = () => {
    const blob = new Blob([JSON.stringify({ rulesVersion: DEMO.rulesVersion, period: DEMO.period, audit, status }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "audit-trail.json";
    a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Verified resolution</h1>
          <p className="text-sm text-muted">An exception closes only when the next IMS / GSTR-2B / reconciliation confirms it, not when someone replies.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={simulate} disabled={simulated || !email.approved} className="btn-primary">
            <PlayCircle size={16} /> {simulated ? `${DEMO.nextPeriod} cycle simulated` : `Simulate next return period (${DEMO.nextPeriod})`}
          </button>
          <button onClick={exportAudit} className="btn-secondary"><Download size={14} /> Export audit trail</button>
        </div>
      </div>
      {!email.approved && (
        <div className="card border-amber-200 bg-amber-50 text-sm">
          Approve the supplier follow-up first. <Link href="/follow-up/kaveri" className="font-medium text-brand-700">Go to follow-up →</Link>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900">
        <Info size={16} className="mt-0.5 shrink-0" />
        Matching is not eligibility. Resolved exceptions move to <b>ITC: Eligibility review</b>, never straight to Eligible. Eligibility is an accountant decision.
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="card overflow-x-auto p-0 lg:col-span-3">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-surface text-left text-xs text-slate-500">
              <tr><th className="px-4 py-2">Document</th><th className="px-4 py-2">Exception status</th><th className="px-4 py-2">ITC status</th></tr>
            </thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id} className="border-t border-line/70">
                  <td className="px-4 py-2">
                    <div className="font-mono text-xs">{(i.supplierReported ?? i.pr).invoiceNo}</div>
                    {simulated && i.nextPeriod && status[i.id].exception !== "Open" && (
                      <div className="max-w-sm text-xs text-slate-500">{i.nextPeriod.outcome}</div>
                    )}
                  </td>
                  <td className="px-4 py-2"><ExceptionBadge s={status[i.id].exception} /></td>
                  <td className="px-4 py-2"><ItcBadge s={status[i.id].itc} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card lg:col-span-2">
          <div className="h-section mb-3">Audit trail</div>
          <ol className="relative space-y-4 border-l border-line pl-5">
            {audit.map((e, n) => (
              <li key={n} className="relative">
                <span className={`absolute -left-[26px] top-1 h-3 w-3 rounded-full ring-2 ring-white ${ACTOR[e.actor]}`} />
                <div className="text-[11px] text-slate-500">{e.at} · <b>{e.actor}</b>{e.invoiceId && <> · {(invoices.find((x) => x.id === e.invoiceId)?.supplierReported ?? invoices.find((x) => x.id === e.invoiceId)?.pr)?.invoiceNo}</>}</div>
                <div className="text-sm">{e.text}</div>
                {e.detail && <div className="text-xs text-slate-500">{e.detail}</div>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
