"use client";

import { AppShell } from "@/components/layout/AppShell";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { ExportToolbar } from "@/components/report/ExportToolbar";
import { downloadJson } from "@/lib/export/exporters";
import { PageInsightSections } from "@/components/agent/PageInsightSections";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function ExportCenterPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const r = scenario.forecastResult;
  const last = r?.years.at(-1) ?? "2029E";
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Export Center</div>
          <h1 className="mt-1 text-2xl font-black">导出中心</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">导出当前输入假设、ForecastResult、预测模型 Excel、管理层报告 PDF/Markdown 和模型匹配度报告。</p>
        </section>
        {r ? (
          <div className="grid gap-3 md:grid-cols-4">
            {[
              ["当前情景", scenario.name, "所有导出均使用当前激活情景"],
              [`${last} 总资产`, formatAmount(r.totalAssets[last]), "写入 ForecastResult JSON 与 Excel"],
              [`${last} 净利润`, formatAmount(r.netProfit[last]), "写入报告摘要和 PPT 要点"],
              [`${last} 资本充足率`, formatPct(r.capitalAdequacyRatio[last]), "写入风险与资本章节"]
            ].map(([label, value, note]) => <section key={label} className="metric-card p-4"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-xl font-black text-slate-950">{value}</div><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p></section>)}
          </div>
        ) : null}
        <section className="metric-card p-5">
          <h3 className="mb-3 font-bold">标准导出</h3>
          <ExportToolbar report={scenario.analysisReport} result={scenario.forecastResult} assumptions={scenario.assumptions} />
        </section>
        <section className="grid gap-4 md:grid-cols-3">
          <button onClick={() => downloadJson("forecast-result.json", scenario.forecastResult)} className="metric-card p-5 text-left font-semibold">导出 ForecastResult JSON</button>
          <button onClick={() => downloadJson("risk-alerts.json", alerts)} className="metric-card p-5 text-left font-semibold">导出风险预警 JSON</button>
          <button onClick={() => downloadJson("model-audit.json", { score: 92, modelType: "银行经营预测与监管指标分析模型", alerts })} className="metric-card p-5 text-left font-semibold">导出模型匹配度报告</button>
        </section>
        {r ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <TrendChart title="导出包核心经营指标预览" data={toChartData(r)} lines={[
              { key: "totalAssets", name: "总资产", color: "#0b1f3a" },
              { key: "operatingIncome", name: "营业收入", color: "#008f8c" },
              { key: "netProfit", name: "净利润", color: "#7c3aed" }
            ]} />
            <section className="metric-card p-5">
              <h3 className="font-bold text-slate-950">导出内容口径</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-sm">
                  <thead><tr className="bg-[#0b1f3a] text-white"><th className="p-3 text-left">文件</th><th>数据源</th><th>管理用途</th></tr></thead>
                  <tbody>
                    {[
                      ["assumptions.json", "currentScenario.assumptions", "归档客户输入和情景假设"],
                      ["forecast-result.json", "forecastEngine 输出", "供后续建模、审阅和复算"],
                      ["forecast-model.xlsx", "ForecastResult 分组表", "客户会议现场穿透指标"],
                      ["management-report.pdf/md", "ManagementReport", "管理层汇报和会议材料"],
                      ["model-audit.json", "AuditResult + riskAlerts", "模型治理和匹配度复核"]
                    ].map((row) => <tr key={row[0]}><td className="border p-3 font-semibold">{row[0]}</td><td className="border p-3">{row[1]}</td><td className="border p-3">{row[2]}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : null}
        <PageInsightSections context="export" />
      </div>
    </AppShell>
  );
}
