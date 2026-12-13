"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Pencil, Send, CheckCircle2 } from "lucide-react";
import { invoices } from "@/data/invoices";
import { getSupplier } from "@/data/suppliers";
import { DEMO, fmtDate, inr } from "@/data/calendar";
import { ai } from "@/ai/outputs";
import { useDemo } from "@/state/store";
import { AiLabel, ExceptionBadge } from "@/components/badges";
import { needsSupplier } from "@/rules/followUp";

function templateDraft(supplierName: string) {
  const k = invoices.filter((i) => i.supplierId === "kaveri");
  const late = k.filter((i) => i.issue === "reporting_timing").map((i) => `  - ${i.pr.invoiceNo} dated ${fmtDate(i.pr.date)}, taxable ${inr(i.pr.taxable)}`);
  const nums = k.filter((i) => i.issue === "invoice_number_mismatch" && needsSupplier(i)).map((i) => `  - Our record ${i.pr.invoiceNo} / your saved record ${i.supplierReported!.invoiceNo} (${fmtDate(i.pr.date)}, ${inr(i.pr.taxable)})`);
  return {
    subject: `${DEMO.period} GST records: items to confirm`,
    body: `Dear ${supplierName} team,\n\nWhile reconciling ${DEMO.period}, we found a few items we need your help with:\n\n1. Invoices not yet visible in your GSTR-1/IFF:\n${late.join("\n")}\n\n2. Please confirm which invoice number is correct:\n${nums.join("\n")}\nIf the saved number is incorrect, please correct it before filing your ${DEMO.period} GSTR-1 (amend it in GSTR-1/IFF only if already filed).\n\n3. Credit note CRN/26-27/031 (24 Oct 2026): please share a copy and the reason.\n\nA reply by 17 Dec 2026 would help us close these before the return due date.\n\nRegards,\nAccounts Team, ${DEMO.company.name}`,
  };
}

export default function FollowUpPage() {
  const { id } = useParams<{ id: string }>();
  const supplier = getSupplier(id);
  const { status, decisions, email, approveEmail } = useDemo();
  const base = ai.generated ? ai.outputs.followUp : templateDraft(`${supplier?.name ?? ""} (example data)`);
  const [subject, setSubject] = useState(email.subject ?? base.subject);
  const [body, setBody] = useState(email.body ?? base.body);
  const [editing, setEditing] = useState(false);
  const candidates = invoices.filter((i) => i.supplierId === id && needsSupplier(i));
  const [included, setIncluded] = useState<string[]>(
    email.approved ? email.invoiceIds : candidates.filter((i) => decisions[i.id]?.action !== "execute_reject").map((i) => i.id),
  );

  if (!supplier) return <div className="card">Outside demo scope.</div>;

  return (
    <div className="space-y-5">
      <div>
        <Link href={`/supplier/${supplier.id}`} className="text-xs text-brand-600">← {supplier.name}</Link>
        <h1 className="text-2xl font-bold">Consolidated supplier follow-up</h1>
        <p className="text-sm text-muted">One email for all of {supplier.name}&apos;s open items, sent through the existing email system after approval.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            {ai.generated ? <AiLabel /> : <span className="text-xs text-amber-700">Template draft: AI draft not generated yet (run npm run generate:ai)</span>}
            {!email.approved && (
              <button onClick={() => setEditing(!editing)} className="btn-secondary"><Pencil size={14} /> {editing ? "Done editing" : "Edit"}</button>
            )}
          </div>
          <div className="space-y-2 text-sm">
            <div><span className="text-slate-500">To:</span> {supplier.email}</div>
            {editing ? (
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border border-slate-300 p-2" />
            ) : (
              <div><span className="text-slate-500">Subject:</span> <b>{subject}</b></div>
            )}
            {editing ? (
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={18} className="w-full rounded-lg border border-slate-300 p-2 font-mono text-xs" />
            ) : (
              <pre className="whitespace-pre-wrap rounded-lg bg-surface p-4 font-sans text-sm">{body}</pre>
            )}
          </div>
          <p className="mt-4 text-xs text-muted">Demo only: no real email is sent and no GST portal action is performed.</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {email.approved ? (
              <>
                <span className="flex items-center gap-1 text-sm font-medium text-emerald-700"><CheckCircle2 size={16} /> Approved and sent (simulated)</span>
                <Link href="/simulate" className="btn-primary ml-auto">Next: simulate next return period →</Link>
              </>
            ) : (
              <button onClick={() => approveEmail(subject, body, included)} disabled={!included.length} className="btn-primary">
                <Send size={14} /> Approve &amp; simulate sending
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div className="h-section mb-2">Documents covered</div>
          <ul className="space-y-2 text-sm">
            {candidates.map((i) => {
              const rejected = decisions[i.id]?.action === "execute_reject";
              return (
                <li key={i.id} className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-1"
                    disabled={email.approved || rejected}
                    checked={included.includes(i.id)}
                    onChange={(e) => setIncluded(e.target.checked ? [...included, i.id] : included.filter((x) => x !== i.id))}
                  />
                  <div>
                    <div className="font-mono text-xs">{(i.supplierReported ?? i.pr).invoiceNo}</div>
                    <div className="mb-1 text-xs text-slate-500">{rejected ? "Reject executed: excluded" : i.issue.replaceAll("_", " ")}</div>
                    <ExceptionBadge s={status[i.id].exception} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
