"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, ChevronRight, Mail } from "lucide-react";
import { invoices, tax } from "@/data/invoices";
import { getSupplier } from "@/data/suppliers";
import { DEMO, fmtDate, inr } from "@/data/calendar";
import type { IssueType } from "@/data/types";
import { recommend } from "@/rules/recommend";
import { useDemo } from "@/state/store";
import { ExceptionBadge, ItcBadge, RecChip, SourceTag } from "@/components/badges";

const GROUPS: { issue: IssueType; title: string; tone: string }[] = [
  { issue: "invoice_number_mismatch", title: "Invoice-number mismatch: Reject recommended", tone: "border-rose-300" },
  { issue: "credit_note_review", title: "Credit note review: Pending not available", tone: "border-amber-300" },
  { issue: "ims_checkpoint", title: "Records match, no IMS action yet (draft GSTR-2B on 14 Dec, if the supplier files by the cut-off)", tone: "border-amber-300" },
  { issue: "reporting_timing", title: "Reporting / timing: supplier hasn't reported yet", tone: "border-slate-300" },
];

export default function SupplierPage() {
  const { id } = useParams<{ id: string }>();
  const supplier = getSupplier(id);
  const status = useDemo((s) => s.status);
  const [open, setOpen] = useState<Record<string, boolean>>({ invoice_number_mismatch: true, credit_note_review: true, ims_checkpoint: true });

  if (!supplier) return <div className="card">This supplier is outside the demo scope. <Link className="text-brand-600" href="/queue">Back to queue</Link></div>;
  const list = invoices.filter((i) => i.supplierId === supplier.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/queue" className="text-xs text-brand-600">← Action queue</Link>
          <h1 className="text-2xl font-bold">{supplier.name}</h1>
          <p className="text-sm text-muted">GSTIN {supplier.gstin} · {list.length} exception documents</p>
        </div>
        <Link href={`/follow-up/${supplier.id}`} className="btn-primary"><Mail size={16} /> Draft consolidated follow-up</Link>
      </div>

      <div className="card">
        <div className="h-section mb-2">Supplier signals (supporting input only)</div>
        <ul className="space-y-1.5 text-sm">
          {supplier.signals.map((s) => (
            <li key={s.label} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{s.label}:</span> <span>{s.value}</span> <SourceTag s={s.source} />
              <span className="text-xs text-slate-500">proves: {s.proves}</span>
            </li>
          ))}
        </ul>
        {!supplier.gstr1FiledPeriods.includes(DEMO.period) && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {supplier.name.split(" ")[0]} hasn&apos;t filed its {DEMO.period} GSTR-1. Its saved records go into the {DEMO.period} draft GSTR-2B ({fmtDate(DEMO.imsCheckpoint)}) only if it files by the cut-off; otherwise they move to the next period.
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">A GSTIN-level filing status shows the supplier filed. It does not show that a specific invoice was reported, or that it matches our records.</p>
      </div>

      {GROUPS.map((g) => {
        const items = list.filter((i) => i.issue === g.issue);
        const isOpen = open[g.issue];
        return (
          <div key={g.issue} className={`card border-l-4 p-0 ${g.tone}`}>
            <button onClick={() => setOpen({ ...open, [g.issue]: !isOpen })} className="flex w-full items-center gap-2 px-5 py-3 text-left font-semibold">
              {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {g.title}
              <span className="ml-1 rounded-full bg-slate-100 px-2 text-xs">{items.length}</span>
            </button>
            {isOpen && (
              <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
                <thead className="bg-surface text-left text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-2">Document</th>
                    <th className="px-3 py-2">Value / tax</th>
                    <th className="px-3 py-2">Existing rec.</th>
                    <th className="px-3 py-2">Copilot</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((inv) => {
                    const r = recommend(inv);
                    const st = status[inv.id];
                    const deep = inv.issue !== "reporting_timing";
                    return (
                      <tr key={inv.id} className="border-t border-line/70 align-top">
                        <td className="px-5 py-2.5">
                          <div className="font-mono text-xs">{inv.issue === "credit_note_review" ? inv.supplierReported!.invoiceNo : inv.pr.invoiceNo}</div>
                          {inv.supplierReported && inv.supplierReported.invoiceNo !== inv.pr.invoiceNo && inv.issue !== "credit_note_review" && (
                            <div className="font-mono text-xs text-rose-600">supplier: {inv.supplierReported.invoiceNo}</div>
                          )}
                          <div className="text-xs text-slate-500">{inv.docType} · {fmtDate(inv.pr.date)}</div>
                        </td>
                        <td className="px-3 py-2.5 text-xs">{inr((inv.supplierReported ?? inv.pr).taxable)}<br /><span className="text-slate-500">tax {inr(tax(inv.supplierReported ?? inv.pr))}</span></td>
                        <td className="px-3 py-2.5"><RecChip rec={inv.existingRec} /></td>
                        <td className={`max-w-xs px-3 py-2.5 text-xs ${r.differsFromExisting ? "font-medium text-brand-700" : "text-muted"}`}>{r.headline}</td>
                        <td className="space-y-1 px-3 py-2.5">
                          <div><ExceptionBadge s={st.exception} /></div>
                          <div><ItcBadge s={st.itc} /></div>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          {deep && <Link href={`/investigate/${inv.id}`} className="btn-secondary whitespace-nowrap">Investigate</Link>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table></div>
            )}
          </div>
        );
      })}
    </div>
  );
}
