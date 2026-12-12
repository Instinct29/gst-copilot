"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ListOrdered, Building2, MailCheck, History, BarChart3, Info, RotateCcw } from "lucide-react";
import { DEMO, fmtDate } from "@/data/calendar";
import { HERO_SUPPLIER_ID } from "@/data/suppliers";
import { useDemo } from "@/state/store";
import { ai } from "@/ai/outputs";

const NAV = [
  { href: "/queue", label: "Action queue", icon: ListOrdered },
  { href: `/supplier/${HERO_SUPPLIER_ID}`, label: "Supplier", icon: Building2 },
  { href: `/follow-up/${HERO_SUPPLIER_ID}`, label: "Follow-up", icon: MailCheck },
  { href: "/simulate", label: "Next period & audit", icon: History },
  { href: "/dashboard", label: "OKR dashboard", icon: BarChart3 },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const reset = useDemo((s) => s.reset);
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <Link href="/" className="mb-6 block">
          <div className="text-sm font-bold text-indigo-700">GST Exception</div>
          <div className="text-sm font-bold text-indigo-700">Resolution Copilot</div>
          <div className="mt-1 text-[11px] text-slate-500">Prototype · fictional data</div>
        </Link>
        <nav className="space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path.startsWith(href.split("/").slice(0, 2).join("/"));
            return (
              <Link key={href} href={href} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${active ? "bg-indigo-50 font-medium text-indigo-700" : "text-slate-700 hover:bg-slate-100"}`}>
                <Icon size={16} /> {label}
              </Link>
            );
          })}
          <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
            <Info size={16} /> About
          </Link>
        </nav>
        <button onClick={reset} className="btn-secondary mt-auto justify-center">
          <RotateCcw size={14} /> Reset demo
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-slate-200 bg-white px-6 py-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">{DEMO.company.name}</span>
          <span>GSTIN {DEMO.company.gstin}</span>
          <span>Period <b>{DEMO.period}</b></span>
          <span>Today <b>{fmtDate(DEMO.today)}</b></span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{DEMO.rulesVersion}</span>
          <span className="ml-auto rounded bg-amber-50 px-2 py-0.5 text-amber-800">
            Demo mode · AI outputs pre-generated{ai.generated ? ` · ${ai.source ?? ai.model}` : " (not generated yet)"}
          </span>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
