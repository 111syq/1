"use client";

import { ForecastResult } from "@/types/finance";
import { calculateHealthScore } from "@/lib/finance/healthScore";

export function FinancialHealthScore({ result }: { result: ForecastResult }) {
  const score = calculateHealthScore(result);
  return (
    <section className="metric-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-slate-900">财务健康评分</h3>
          <div className="mt-1 text-sm text-slate-500">自动随 ForecastResult 刷新</div>
        </div>
        <div className="text-right">
          <div className="text-4xl font-black text-teal-700">{score.total}</div>
          <div className="text-sm font-semibold text-slate-700">{score.level}</div>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {score.dimensions.map((item) => (
          <div key={item.name}>
            <div className="mb-1 flex justify-between text-sm"><span>{item.name}</span><span>{item.score}/{item.max}</span></div>
            <div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-teal-600" style={{ width: `${(item.score / item.max) * 100}%` }} /></div>
            <div className="mt-1 text-xs text-slate-500">{item.explanation}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
