"use client";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Illustrative pilot targets only: there is no real usage data. Shape of a pilot dashboard.
const TREND = [
  { p: "Month 1", prevented: 0, precision: null, beforeDraft2b: 52 },
  { p: "Month 2", prevented: 0, precision: null, beforeDraft2b: 55 },
  { p: "Month 3", prevented: 6, precision: 81, beforeDraft2b: 63 },
  { p: "Month 4", prevented: 11, precision: 85, beforeDraft2b: 71 },
  { p: "Month 5", prevented: 14, precision: 88, beforeDraft2b: 78 },
  { p: "Month 6", prevented: 17, precision: 90, beforeDraft2b: 84 },
];

const OKRS: { o: string; krs: [string, string, string?][] }[] = [
  {
    o: "North Star: prevent wrongful rejections and recover verified ITC",
    krs: [
      ["Wrongful rejections prevented / month", "≥ 15"],
      ["Verified eligible ITC recovered (incremental)", "₹5L / quarter"],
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
      ["IMS records actioned before draft GSTR-2B generation", "≥ 90%"],
    ],
  },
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

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="h-section mb-2">Illustrative target trajectory: wrongful rejections prevented per month</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="prevented" name="Target: prevented / month" stroke="#0c75ff" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="h-section mb-2">Illustrative target trajectory: recommendation precision and IMS records actioned before draft GSTR-2B generation (%)</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="precision" name="Target: precision (review + audit)" stroke="#0d9488" strokeWidth={2} />
                <Line type="monotone" dataKey="beforeDraft2b" name="Target: actioned before draft GSTR-2B" stroke="#ffa653" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Precision is measured by accountant review plus sampled audits. A high acceptance rate alone does not prove the recommendations are accurate.
      </p>
    </div>
  );
}
