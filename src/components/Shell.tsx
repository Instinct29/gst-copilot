"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ListOrdered, Building2, MailCheck, History, BarChart3, Info, RotateCcw, Check, Menu, X } from "lucide-react";
import { DEMO, fmtDate } from "@/data/calendar";
import { HERO_SUPPLIER_ID } from "@/data/suppliers";
import { useDemo } from "@/state/store";
import { ai } from "@/ai/outputs";
import { SiteFooter, AFFILIATION } from "./SiteFooter";

const NAV = [
  { href: "/queue", label: "Action queue", icon: ListOrdered },
  { href: `/supplier/${HERO_SUPPLIER_ID}`, label: "Supplier", icon: Building2 },
  { href: `/follow-up/${HERO_SUPPLIER_ID}`, label: "Follow-up", icon: MailCheck },
  { href: "/simulate", label: "Next period & audit", icon: History },
  { href: "/dashboard", label: "OKR dashboard", icon: BarChart3 },
];

/** The demo flow, in order. `match` is the path prefix that marks the step as current. */
const STEPS = [
  { label: "Queue", href: "/queue", match: "/queue" },
  { label: "Supplier", href: `/supplier/${HERO_SUPPLIER_ID}`, match: "/supplier" },
  { label: "Investigate", href: "/investigate/kav-typo-a", match: "/investigate" },
  { label: "Follow-up", href: `/follow-up/${HERO_SUPPLIER_ID}`, match: "/follow-up" },
  { label: "Next period", href: "/simulate", match: "/simulate" },
];

function StepIndicator({ path }: { path: string }) {
  const current = STEPS.findIndex((s) => path.startsWith(s.match));
  if (current < 0) return null;
  return (
    <nav aria-label="Demo flow" className="border-b border-line bg-white">
      <ol className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2.5 sm:px-6">
        {STEPS.map((s, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={s.label} className="flex shrink-0 items-center gap-1">
              <Link
                href={s.href}
                aria-current={state === "current" ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  state === "current"
                    ? "bg-brand-600 text-white shadow-sm"
                    : state === "done"
                      ? "text-brand-700 hover:bg-brand-50"
                      : "text-muted hover:bg-surface"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    state === "current" ? "bg-white text-brand-700" : state === "done" ? "bg-brand-100 text-brand-700" : "border border-line bg-white text-muted"
                  }`}
                >
                  {state === "done" ? <Check size={11} /> : i + 1}
                </span>
                {s.label}
              </Link>
              {i < STEPS.length - 1 && <span className={`h-px w-4 sm:w-8 ${i < current ? "bg-brand-300" : "bg-line"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const reset = useDemo((s) => s.reset);
  const [menuOpen, setMenuOpen] = useState(false);
  // Restore demo progress from sessionStorage after mount (see store.ts).
  useEffect(() => {
    useDemo.persist.rehydrate();
  }, []);
  // Close the mobile menu whenever the route changes.
  useEffect(() => setMenuOpen(false), [path]);
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-white p-4 md:flex">
        <Link href="/" className="mb-6 block rounded-lg px-1">
          <div className="font-display text-[15px] font-semibold leading-tight text-ink">
            GST Exception
            <br />
            Resolution <span className="text-brand-600">Copilot</span>
          </div>
          <div className="mt-1 text-[11px] text-muted">Prototype · fictional data</div>
        </Link>
        <nav className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path.startsWith(href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active ? "bg-brand-50 font-semibold text-brand-700" : "text-ink/80 hover:bg-surface hover:text-ink"
                }`}
              >
                <Icon size={16} className={active ? "text-brand-600" : "text-muted"} /> {label}
              </Link>
            );
          })}
          <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink/80 transition-colors hover:bg-surface hover:text-ink">
            <Info size={16} className="text-muted" /> About
          </Link>
        </nav>
        <button onClick={reset} className="btn-secondary mt-auto justify-center">
          <RotateCcw size={14} /> Reset demo
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 sm:px-6">
            <div className="flex w-full items-center justify-between gap-3 md:hidden">
              <Link href="/" className="font-display text-sm font-semibold text-ink">
                GST Exception Resolution <span className="text-brand-600">Copilot</span>
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                className="btn-secondary px-2.5 py-1.5"
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
            {menuOpen && (
              <nav id="mobile-menu" aria-label="Main" className="w-full border-t border-line pt-2 md:hidden">
                {[...NAV, { href: "/", label: "About", icon: Info }].map(({ href, label, icon: Icon }) => {
                  const active = href !== "/" && path.startsWith(href.split("/").slice(0, 2).join("/"));
                  return (
                    <Link
                      key={href}
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm ${active ? "bg-brand-50 font-semibold text-brand-700" : "text-ink/80 hover:bg-surface"}`}
                    >
                      <Icon size={16} className={active ? "text-brand-600" : "text-muted"} /> {label}
                    </Link>
                  );
                })}
                <button onClick={() => { reset(); setMenuOpen(false); }} className="btn-secondary mt-2 w-full justify-center">
                  <RotateCcw size={14} /> Reset demo
                </button>
              </nav>
            )}
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span className="font-semibold text-ink">{DEMO.company.name}</span>
              <span className="hidden sm:inline">GSTIN {DEMO.company.gstin}</span>
              <span>
                Period <b className="text-ink">{DEMO.period}</b>
              </span>
              <span>
                Today <b className="text-ink">{fmtDate(DEMO.today)}</b>
              </span>
              <span className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px]">{DEMO.rulesVersion}</span>
              <span className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[11px]">Demo assumption: monthly GST filer</span>
            </div>
            <span
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent-100 bg-accent-50 px-2.5 py-0.5 text-[11px] font-medium text-accent-700"
              title={ai.generated ? `AI outputs pre-generated · ${ai.source ?? ai.model}` : "AI outputs not generated yet"}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" aria-hidden />
              Demo mode · AI outputs pre-generated{ai.generated ? ` · ${ai.source ?? ai.model}` : " (not generated yet)"}
            </span>
          </div>
          <div className="mx-auto max-w-6xl px-4 pb-1.5 text-[10px] text-muted sm:px-6">{AFFILIATION}</div>
        </header>
        <StepIndicator path={path} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}
