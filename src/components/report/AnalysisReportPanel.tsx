"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { ExportToolbar } from "./ExportToolbar";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { safeCagr } from "@/lib/finance/cagr";

export function AnalysisReportPanel() {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const [mode, setMode] = useState<"client" | "debug">("client");
  const r = scenario.forecastResult;
  const report = scenario.analysisReport;
  const markdown = useMemo(() => {
    if (!r || !report) return "";
    const first = r.years[0];
    const last = r.years.at(-1) ?? first;
    const assetCagr = safeCagr(r.totalAssets[first], r.totalAssets[last], r.years.length - 1);
    return [
      `# ${scenario.assumptions.companyName} 银行财务预测智能分析报告`,
      `情景：${scenario.assumptions.scenarioName}`,
      `预测区间：${first}-${last}`,
      `模型版本：${scenario.assumptions.modelVersion ?? "Pro v1.0"}`,
      "",
      "## 一页纸管理层摘要",
      `核心结论 1：基于当前假设，总资产由 ${formatAmount(r.totalAssets[first])} 提升至 ${formatAmount(r.totalAssets[last])}，CAGR 约 ${assetCagr.label}。${assetCagr.valid ? "" : assetCagr.reason}`,
      `核心结论 2：净利润由 ${formatAmount(r.netProfit[first])} 变动至 ${formatAmount(r.netProfit[last])}，ROE 为 ${formatPct(r.roe[last])}。`,
      `核心结论 3：资本充足率为 ${formatPct(r.capitalAdequacyRatio[last])}，资本缺口为 ${formatAmount(r.capitalGap[last])}。`,
      "",
      "## 主要风险提示",
      ...alerts.slice(0, 5).map((item) => `- ${item.year} ${item.title}：触发值 ${item.triggerValue}，建议：${item.recommendedAction}`),
      "",
      "## 管理层关注问题",
      "- 贷款增速高于存款增速的年份，负债端是否有稳定来源支撑？",
      "- 拨备覆盖率提升是否来自审慎计提，还是不良生成假设偏低？",
      "- 资本充足率在规模扩张下是否需要外源资本补充？",
      "- 2027 年 A 场景 5000 亿规模是否具备业务执行路径？",
      "- 净息差收窄情景下净利润是否仍有安全边际？",
      "- 公司金融、金融市场、零售业务的增长质量是否一致？",
      "- 风险加权资产增速是否高于资本净额增速？",
      "- 不良余额上升但不良率下降时，管理层如何解释风险变化？"
    ].join("\n");
  }, [alerts, r, report, scenario.assumptions.companyName, scenario.assumptions.modelVersion, scenario.assumptions.scenarioName]);

  if (!report || !r) return <section className="metric-card p-5 text-red-700">输入存在阻断性问题，报告生成已暂停。</section>;
  const first = r.years[0];
  const last = r.years.at(-1) ?? first;
  const assetCagr = safeCagr(r.totalAssets[first], r.totalAssets[last], r.years.length - 1);
  return (
    <section className="metric-card p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase text-teal-700">Management Report</div>
          <h2 className="mt-1 text-2xl font-black text-slate-950">管理层报告</h2>
          <p className="mt-1 text-sm text-slate-500">生成时间：{new Date(report.generatedAt).toLocaleString("zh-CN")} · 模型版本：{scenario.assumptions.modelVersion ?? "Pro v1.0"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setMode("client")} className={`rounded-md px-3 py-2 text-sm ${mode === "client" ? "bg-[#0b1f3a] text-white" : "border"}`}>客户汇报视图</button>
          <button onClick={() => setMode("debug")} className={`rounded-md px-3 py-2 text-sm ${mode === "debug" ? "bg-[#0b1f3a] text-white" : "border"}`}>内部调试视图</button>
          <button onClick={() => navigator.clipboard.writeText(markdown)} className="rounded-md border px-3 py-2 text-sm">复制 Markdown</button>
        </div>
      </div>
      <ExportToolbar report={report} result={r} assumptions={scenario.assumptions} />
      <div className="mt-6 space-y-6 leading-7 text-slate-700">
        <section className="rounded-md bg-[#0b1f3a] p-6 text-white">
          <h3 className="text-xl font-black">{scenario.assumptions.companyName} 财务预测智能分析报告</h3>
          <div className="mt-3 grid gap-2 text-sm md:grid-cols-4"><span>情景：{scenario.assumptions.scenarioName}</span><span>区间：{first}-{last}</span><span>单位：{scenario.assumptions.currencyUnit ?? "亿元"}</span><span>版本：{scenario.assumptions.modelVersion ?? "Pro v1.0"}</span></div>
        </section>
        <Section title="1. 一页纸管理层摘要">
          <Bullet items={[
            `核心结论：基于当前假设，总资产由 ${formatAmount(r.totalAssets[first])} 提升至 ${formatAmount(r.totalAssets[last])}，CAGR 约 ${assetCagr.label}。${assetCagr.valid ? "" : assetCagr.reason}`,
            `主要亮点：成本收入比降至 ${formatPct(r.costIncomeRatioActual[last])}，不良贷款率为 ${formatPct(r.nplRatio[last])}。`,
            `主要风险：资本充足率为 ${formatPct(r.capitalAdequacyRatio[last])}，资本缺口为 ${formatAmount(r.capitalGap[last])}。`,
            "建议关注：贷款/存款匹配、拨备覆盖、资本消耗和业务条线贡献质量。"
          ]} />
        </Section>
        <Section title="2. 经营规模分析"><p>{report.scaleAnalysis}</p></Section>
        <Section title="3. 盈利能力分析"><p>{report.profitabilityAnalysis}</p></Section>
        <Section title="4. 资产质量分析"><p>{report.assetQualityAnalysis}</p></Section>
        <Section title="5. 资本充足性分析"><p>{report.capitalAnalysis}</p></Section>
        <Section title="6. 业务条线分析"><p>模型显示 {last} 公司金融收入为 {formatAmount(r.corporateBankingRevenue[last])}，金融市场收入为 {formatAmount(r.financialMarketRevenue[last])}，零售业务收入为 {formatAmount(r.retailBankingRevenue[last])}。需进一步核验各条线 RWA 占用和风险调整后收益。</p></Section>
        <Section title="7. 情景对比分析"><p>{report.scenarioAnalysis}</p></Section>
        <Section title="8. 主要风险提示">
          <div className="space-y-3">{alerts.slice(0, 6).map((item) => <div key={item.riskId} className="rounded-md border border-slate-200 bg-slate-50 p-3"><b>{item.year} · {item.title}</b><p className="mt-1">{item.description}</p><p className="mt-1 text-sm text-slate-500">管理含义：{item.managementImplication}；建议动作：{item.recommendedAction}</p></div>)}</div>
        </Section>
        <Section title="9. 管理层关注问题"><Bullet items={report.managementQuestions.concat(["净息差收窄 20bp 时，净利润和资本充足率的敏感性如何？", "业务条线收入增长是否伴随风险加权资产过快上升？", "不良余额上升但不良率下降时，对外沟通口径如何统一？", "若 2027 年达成 5000 亿规模，需要哪些资本和负债安排？"]).slice(0, 8)} /></Section>
        <Section title="10. 附录">
          <p>关键假设表、预测结果表、指标口径说明和模型边界说明已在 Forecast Model 与 Data Input Center 中维护。</p>
          {mode === "debug" ? <pre className="mt-3 max-h-80 overflow-auto rounded bg-slate-950 p-4 text-xs text-slate-100">{markdown}</pre> : null}
        </Section>
      </div>
    </section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section><h3 className="border-b border-slate-200 pb-2 text-lg font-black text-slate-950">{title}</h3><div className="mt-3">{children}</div></section>;
}

function Bullet({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-2 pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}
