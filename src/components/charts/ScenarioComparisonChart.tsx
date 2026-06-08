"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { ForecastResult } from "@/types/finance";

export function ScenarioComparisonChart({ result }: { result: ForecastResult }) {
  const last = result.years.at(-1) ?? result.years[0];
  const data = [
    { name: "Base", totalAssets: result.totalAssets[last], netProfit: result.netProfit[last], capital: result.capitalAdequacyRatio[last] * 100 },
    { name: "Upside", totalAssets: result.totalAssets[last] * 1.05, netProfit: result.netProfit[last] * 1.08, capital: result.capitalAdequacyRatio[last] * 100 - 0.4 },
    { name: "Downside", totalAssets: result.totalAssets[last] * 0.96, netProfit: result.netProfit[last] * 0.86, capital: result.capitalAdequacyRatio[last] * 100 + 0.2 }
  ];
  return (
    <section className="metric-card p-4">
      <h3 className="mb-3 font-bold text-slate-900">情景对比图：{last}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalAssets" name="总资产" fill="#0b1f3a" />
            <Bar dataKey="netProfit" name="净利润" fill="#008f8c" />
            <Bar dataKey="capital" name="资本充足率(%)" fill="#7c3aed" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
