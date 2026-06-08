"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ScenarioComparisonChart } from "@/components/charts/ScenarioComparisonChart";
import { selectActiveProject, selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { generatePageAgentOutput } from "@/lib/agent/pageAgent";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";

export default function ScenarioAnalysisPage() {
  const project = useProjectStore(selectActiveProject);
  const current = useProjectStore(selectActiveScenario);
  const setActiveScenario = useProjectStore((state) => state.setActiveScenario);
  const copyCurrentScenario = useProjectStore((state) => state.copyCurrentScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const last = current.forecastResult?.years.at(-1) ?? "2029E";
  const insight = current.forecastResult ? generatePageAgentOutput("scenario", current.assumptions, current.forecastResult, alerts) : null;
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Scenario Analysis</div>
          <h1 className="mt-1 text-2xl font-black">情景对比分析</h1>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">对比 Base、Upside、Downside、A 场景的 2029E 总资产、净利润、不良贷款率、资本充足率和 ROE，并支持一键切换 Dashboard 使用情景。</p>
            <button onClick={copyCurrentScenario} className="rounded-md bg-[#0b1f3a] px-3 py-2 text-sm text-white">复制当前情景</button>
          </div>
        </section>
        <section className="metric-card overflow-hidden p-4">
          <h3 className="font-bold">情景假设与核心指标对比表</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-sm">
              <thead><tr className="bg-[#0b1f3a] text-white"><th className="p-3 text-left">情景</th><th>类型</th><th>{last} 总资产</th><th>{last} 净利润</th><th>{last} 不良率</th><th>{last} 资本充足率</th><th>{last} ROE</th><th>操作</th></tr></thead>
              <tbody>
                {project.scenarios.map((scenario) => {
                  const r = scenario.forecastResult;
                  return <tr key={scenario.id} className={scenario.id === current.id ? "bg-teal-50" : "bg-white"}>
                    <td className="border p-3 font-semibold">{scenario.name}</td>
                    <td className="border p-3 text-center">{scenario.type}</td>
                    <td className="border p-3 text-right">{r ? formatAmount(r.totalAssets[last]) : "-"}</td>
                    <td className="border p-3 text-right">{r ? formatAmount(r.netProfit[last]) : "-"}</td>
                    <td className="border p-3 text-right">{r ? formatPct(r.nplRatio[last]) : "-"}</td>
                    <td className="border p-3 text-right">{r ? formatPct(r.capitalAdequacyRatio[last]) : "-"}</td>
                    <td className="border p-3 text-right">{r ? formatPct(r.roe[last]) : "-"}</td>
                    <td className="border p-3 text-center"><button onClick={() => setActiveScenario(scenario.id)} className="rounded-md bg-[#0b1f3a] px-3 py-1 text-xs text-white">切换</button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>
        {current.forecastResult ? (
          <>
            <div className="grid gap-3 md:grid-cols-4">
              {[
                [`${last} 总资产`, formatAmount(current.forecastResult.totalAssets[last]), "当前情景规模结果"],
                [`${last} 净利润`, formatAmount(current.forecastResult.netProfit[last]), "当前情景盈利结果"],
                [`${last} 不良率`, formatPct(current.forecastResult.nplRatio[last]), "当前情景资产质量"],
                [`${last} 资本充足率`, formatPct(current.forecastResult.capitalAdequacyRatio[last]), "当前情景资本安全边际"]
              ].map(([label, value, note]) => <section key={label} className="metric-card p-4"><div className="text-xs text-slate-500">{label}</div><div className="mt-2 text-xl font-black">{value}</div><p className="mt-2 text-xs leading-5 text-slate-500">{note}</p></section>)}
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <ScenarioComparisonChart result={current.forecastResult} />
              <TrendChart title="当前情景经营与资本路径" data={toChartData(current.forecastResult)} lines={[
                { key: "netProfit", name: "净利润", color: "#008f8c", type: "bar" },
                { key: "nplRatio", name: "不良率(%)", color: "#ef4444" },
                { key: "capitalAdequacyRatio", name: "资本充足率(%)", color: "#0b1f3a" }
              ]} />
            </div>
          </>
        ) : null}
        {insight ? (
          <div className="grid gap-4 xl:grid-cols-3">
            <section className="metric-card p-5"><h3 className="font-bold">分析结论</h3><p className="mt-3 text-sm leading-7 text-slate-700">{insight.conclusion}</p>{insight.findings.slice(0, 3).map((item) => <div key={item} className="mt-2 rounded bg-slate-50 px-3 py-2 text-sm text-slate-600">{item}</div>)}</section>
            <section className="metric-card p-5"><h3 className="font-bold">风险提示</h3>{(insight.risks.length ? insight.risks : ["当前情景未触发红色预警，但仍需比较 Downside 下的不良率、拨备覆盖率和资本缺口。"]).slice(0, 3).map((item) => <div key={item} className="mt-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">{item}</div>)}</section>
            <section className="metric-card p-5"><h3 className="font-bold">管理层关注问题</h3><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">{insight.questions.map((item) => <li key={item}>{item}</li>)}</ol></section>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
