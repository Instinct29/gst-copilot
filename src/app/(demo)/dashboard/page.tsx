"use client";
import Link from "next/link";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Illustrative pilot targets only: there is no real usage data. Shape of a pilot dashboard.
const TREND = [
  { p: "Month 1", decided: 40, precision: null, delayed: 100 },
  { p: "Month 2", decided: 48, precision: null, delayed: 92 },
  { p: "Month 3", decided: 60, precision: 81, delayed: 74 },
  { p: "Month 4", decided: 70, precision: 85, delayed: 58 },
  { p: "Month 5", decided: 78, precision: 88, delayed: 46 },
  { p: "Month 6", decided: 85, precision: 90, delayed: 38 },
];

const OKRS: { o: string; krs: [string, string, string?][] }[] = [
  {
    o: "North Star: decide IMS exceptions on evidence, before the deadline",
    krs: [
      ["% of IMS exceptions decided before draft GSTR-2B with evidence attached", "≥ 85%", "Decided = Accept, Reject or Pending recorded with at least one evidence line (invoice copy, PO/GRN, supplier reply)."],
      ["Value: ITC delayed by avoidable Pending/Reject (₹, should fall)", "−60% vs baseline", "Avoidable = the record was later accepted unchanged, so the delay bought nothing."],
    ],
  },
  {
    o: "Guardrails: never trade safety for speed",
    krs: [
      ["False acceptance rate (sampled audit)", "< 1%"],
      ["Human override rate", "Alert if > 20%", "A rising override rate can signal model drift or a rules gap."],
    ],
  },
  {
    o: "Efficiency: resolve faster, before deadlines",
    krs: [
      ["Median time to resolution", "≤ 7 days"],
      ["Wrongful Rejects avoided (Reject recommended, evidence showed a match)", "Tracked, no target"],
    ],
  },
];

/** Measures asked for in user feedback (13 Dec 2026). No targets yet: these are measured in the pilot. */
const PILOT_MEASURES: [string, string][] = [
  ["Median review time per exception", "Timed from opening an exception to the recorded decision, compared with the team's current manual review."],
  ["Recommendations accepted / overridden", "Share of Copilot recommendations the accountant accepted vs overrode, with the override reason."],
  ["Exceptions resolved with evidence", "Exceptions closed with at least one evidence line attached and confirmed in the next return period."],
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">OKR dashboard</h1>
        <p className="text-sm text-muted">
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">Illustrative: no real data</span> How a pilot would be measured. Every number below is a target, not a result.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {OKRS.map((x) => (
          <div key={x.o} className="card">
            <div className="text-sm font-semibold">{x.o}</div>
            <div className="mt-3 space-y-3">
              {x.krs.map(([k, target, note]) => (
                <div key={k} className="rounded-lg border border-line/70 p-3">
                  <div className="text-xs text-slate-500">{k}</div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">Pilot target (illustrative)</div>
                  <div className="text-xl font-bold">{target}</div>
                  <div className="text-xs text-slate-500">Baseline: measured in pilot</div>
                  {note && <div className="mt-1 text-[11px] text-muted">{note}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold">Pilot measurement: actual value, not assumed</div>
          <Link href="/reviews" className="rounded text-xs font-medium text-brand-700 hover:underline">Added after user feedback →</Link>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {PILOT_MEASURES.map(([k, note]) => (
            <div key={k} className="rounded-lg border border-line/70 p-3">
              <div className="text-xs text-slate-500">{k}</div>
              <div className="mt-1 text-xl font-bold text-muted">Measured in pilot</div>
              <div className="text-xs text-slate-500">No result or target yet</div>
              <div className="mt-1 text-[11px] text-muted">{note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="h-section mb-2">Illustrative target trajectory: North Star, % of IMS exceptions decided before draft GSTR-2B with evidence attached</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="decided" name="Target: decided with evidence (%)" stroke="#0c75ff" strokeWidth={2} />
                <Line type="monotone" dataKey="precision" name="Target: precision (review + audit, %)" stroke="#0d9488" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="h-section mb-2">Illustrative target trajectory: ITC delayed by avoidable Pending/Reject (index, baseline = 100; should fall)</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="delayed" name="Target: avoidable ITC delay (index)" stroke="#ffa653" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Precision is measured by accountant review plus sampled audits. A high acceptance rate alone does not prove the recommendations are accurate. ITC delayed is shown as an index because the rupee baseline depends on the pilot customer.
      </p>
    </div>
  );
}
