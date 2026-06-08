"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ForecastTable } from "@/components/dashboard/ForecastTable";
import { ExcelMappingPreview } from "@/components/upload/ExcelMappingPreview";
import { DataQualityPanel } from "@/components/common/DataQualityPanel";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { PageInsightSections } from "@/components/agent/PageInsightSections";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function WorkspacePage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  const last = r?.years.at(-1) ?? "2029E";
  return (
    <AppShell>
      <div className="space-y-6">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Forecast Model</div>
          <h1 className="mt-1 text-2xl font-black text-slate-950">预测模型表</h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">以银行财务模型口径展示资产负债、收入利润、资产质量、资本充足和业务条线的横向年份结构。所有数值来自当前 ForecastResult，输入修改后自动刷新。</p>
        </section>
        {r ? (
          <div className="grid gap-3 md:grid-cols-4">
            {[
              [`${last} 总资产`, formatAmount(r.totalAssets[last]), "规模预测核心结果"],
              [`${last} 净利润`, formatAmount(r.netProfit[last]), "收入、成本、拨备和税费综合结果"],
              [`${last} 不良贷款率`, formatPct(r.nplRatio[last]), "资产质量相对指标"],
              [`${last} 资本充足率`, formatPct(r.capitalAdequacyRatio[last]), "监管资本核心约束"]
            ].map(([label, value, note]) => <section key={label} className="metric-card p-4"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-xl font-black">{value}</div><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p></section>)}
          </div>
        ) : null}
        <ExcelMappingPreview />
        {r ? <ForecastTable result={r} /> : null}
        <DataQualityPanel />
        <PageInsightSections context="forecast" />
      </div>
    </AppShell>
  );
}
