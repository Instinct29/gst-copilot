"use client";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Illustrative targets only: there is no real usage data. Shape of a pilot dashboard.
const TREND = [
  { p: "Jun", prevented: 0, precision: null, before14: 52 },
  { p: "Jul", prevented: 0, precision: null, before14: 55 },
  { p: "Aug", prevented: 6, precision: 81, before14: 63 },
  { p: "Sep", prevented: 11, precision: 85, before14: 71 },
  { p: "Oct", prevented: 14, precision: 88, before14: 78 },
  { p: "Nov", prevented: 17, precision: 90, before14: 84 },
];

const OKRS = [
  {
    o: "North Star: prevent wrongful rejections and recover verified ITC",
    krs: [
      ["Wrongful rejections prevented / month", "17", "target ≥ 15"],
      ["Verified eligible ITC recovered (incremental)", "₹4.2L", "target ₹5L / quarter"],
    ],
  },
  {
    o: "Guardrails: never trade safety for speed",
    krs: [
      ["False acceptance rate (sampled audit)", "0.8%", "must stay < 1%"],
      ["Human override rate", "12%", "monitor: rising = model drift"],
    ],
  },
  {
    o: "Efficiency: resolve faster, before deadlines",
    krs: [
      ["Median time to resolution", "6.5 days", "from 14 days"],
      ["IMS records actioned before the 14th", "84%", "target 90%"],
    ],
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">OKR dashboard</h1>
        <p className="text-sm text-slate-600">
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">Illustrative: no real data</span> How a pilot would be measured.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {OKRS.map((x) => (
          <div key={x.o} className="card">
            <div className="text-sm font-semibold">{x.o}</div>
            <div className="mt-3 space-y-3">
              {x.krs.map(([k, v, t]) => (
                <div key={k}>
                  <div className="text-xs text-slate-500">{k}</div>
                  <div className="text-xl font-bold">{v}</div>
                  <div className="text-xs text-slate-500">{t}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <div className="h-section mb-2">Wrongful rejections prevented</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="prevented" name="Prevented" stroke="#4f46e5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="h-section mb-2">Recommendation precision vs IMS actioned before the 14th (%)</div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="p" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="precision" name="Precision (review + audit)" stroke="#0d9488" strokeWidth={2} />
                <Line type="monotone" dataKey="before14" name="Actioned before 14th" stroke="#d97706" strokeWidth={2} />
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
