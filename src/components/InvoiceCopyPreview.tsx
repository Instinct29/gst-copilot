import { Check, ArrowRightLeft } from "lucide-react";
import type { DocRecord } from "@/data/types";
import { DEMO, fmtDate, inr } from "@/data/calendar";

/** Display-only IRN for the simulated invoice copy (fictional; kept out of the AI facts). */
const SIMULATED_IRN = "8f3c21d9a47be06c5d1e9f2a7b38c4e60d915fa2c7e84b1d3a6f09e2b5c7d418";

type Row = { label: string; value: string; register?: string; mono?: boolean };

/**
 * A rendered preview of the supplier's invoice copy, as Invoice OCR would read it (simulated).
 * Fields that agree with our purchase register are highlighted green; a field that differs shows our value.
 */
export function InvoiceCopyPreview({
  supplierName,
  doc,
  copyNo,
  irnPresent,
  register,
}: {
  supplierName: string;
  doc: DocRecord;
  copyNo: string;
  irnPresent: boolean;
  register: DocRecord;
}) {
  const rows: Row[] = [
    { label: "Supplier GSTIN", value: doc.gstin, register: register.gstin, mono: true },
    { label: "Invoice number", value: copyNo, register: register.invoiceNo, mono: true },
    { label: "Invoice date", value: fmtDate(doc.date), register: fmtDate(register.date) },
    { label: "Taxable value", value: inr(doc.taxable), register: inr(register.taxable) },
    { label: "CGST", value: inr(doc.cgst), register: inr(register.cgst) },
    { label: "SGST", value: inr(doc.sgst), register: inr(register.sgst) },
    ...(doc.igst ? [{ label: "IGST", value: inr(doc.igst), register: inr(register.igst) }] : []),
  ];
  const total = doc.taxable + doc.cgst + doc.sgst + doc.igst;
  const matched = rows.filter((r) => r.value === r.register).length;

  return (
    <div id="invoice-copy" className="card scroll-mt-28">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="h-section">Invoice copy preview</div>
        <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">Invoice OCR · simulated, fictional</span>
      </div>

      <div className="mt-3 rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dashed border-slate-300 pb-2">
          <div>
            <div className="font-display text-sm font-semibold">{supplierName}</div>
            <div className="text-[11px] text-muted">Bill to: {DEMO.company.name} · GSTIN {DEMO.company.gstin}</div>
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-500">Tax invoice</div>
        </div>
        <dl className="mt-2 divide-y divide-slate-100 text-sm">
          {rows.map((r) => {
            const same = r.value === r.register;
            return (
              <div key={r.label} className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded px-2 py-1.5 ${same ? "bg-emerald-50" : "bg-amber-50"}`}>
                <dt className="text-xs text-muted">{r.label}</dt>
                <dd className="flex flex-wrap items-center gap-2 text-right">
                  <span className={`${r.mono ? "font-mono text-xs" : ""} font-medium`}>{r.value}</span>
                  {same ? (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-700"><Check size={12} /> matches register</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800">
                      <ArrowRightLeft size={12} /> register has <span className="font-mono">{r.register}</span>
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
          <div className="flex justify-between px-2 py-1.5 text-sm font-semibold">
            <dt>Invoice total</dt>
            <dd>{inr(total)}</dd>
          </div>
          {irnPresent && (
            <div className="px-2 py-1.5">
              <dt className="text-xs text-muted">IRN (e-invoice reference)</dt>
              <dd className="break-all font-mono text-[11px] text-ink/80">{SIMULATED_IRN}</dd>
            </div>
          )}
        </dl>
      </div>
      <p className="mt-2 text-xs text-muted">
        {matched} of {rows.length} fields match our purchase register. Only the number differs, and the copy carries the supplier&apos;s
        format, so our register is the record to fix. In production the accountant confirms the OCR reading against the image.
      </p>
    </div>
  );
}
