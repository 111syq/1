"use client";

import { ForecastResult } from "@/types/finance";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { generatePageAgentOutput, AgentPageContext } from "@/lib/agent/pageAgent";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";

export function AnalyticsPage({ title, subtitle, result, charts, cards, context }: { title: string; subtitle: string; result: ForecastResult; charts: Array<{ title: string; lines: Array<{ key: string; name: string; color: string; type?: "bar" | "line" }> }>; cards: Array<{ label: string; value: string; note: string }>; context: AgentPageContext }) {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const insight = generatePageAgentOutput(context, scenario.assumptions, result, alerts);
  const data = toChartData(result).map((item) => ({
    ...item,
    loanToDepositRatio: Number((result.loanToDepositRatio[String(item.year)] * 100).toFixed(2)),
    earningAssets: result.earningAssets[String(item.year)],
    interestBearingLiabilities: result.interestBearingLiabilities[String(item.year)],
    netInterestIncome: result.netInterestIncome[String(item.year)],
    feeCommissionNetIncome: result.feeCommissionNetIncome[String(item.year)],
    preProvisionProfit: result.preProvisionProfit[String(item.year)],
    provisionExpense: result.provisionExpense[String(item.year)],
    provisionCoverageRatio: Number((result.provisionCoverageRatio[String(item.year)] * 100).toFixed(2)),
    specialMentionLoanRatio: Number((result.specialMentionLoanRatio[String(item.year)] * 100).toFixed(2)),
    overdueLoanRatio: Number((result.overdueLoanRatio[String(item.year)] * 100).toFixed(2)),
    loanProvisionRatio: Number((result.loanProvisionRatio[String(item.year)] * 100).toFixed(2)),
    creditCostRatio: Number((result.creditCostRatio[String(item.year)] * 100).toFixed(2)),
    tier1CapitalRatio: Number((result.tier1CapitalRatio[String(item.year)] * 100).toFixed(2)),
    capitalGap: result.capitalGap[String(item.year)],
    coreTier1CapitalGap: result.coreTier1CapitalGap[String(item.year)],
    riskWeightedAssets: result.riskWeightedAssets[String(item.year)],
    netCapital: result.netCapital[String(item.year)],
    corporateBankingRevenue: result.corporateBankingRevenue[String(item.year)],
    corporateBankingNetProfit: result.corporateBankingNetProfit[String(item.year)],
    financialMarketRevenue: result.financialMarketRevenue[String(item.year)],
    financialMarketNetProfit: result.financialMarketNetProfit[String(item.year)],
    retailBankingRevenue: result.retailBankingRevenue[String(item.year)],
    retailBankingNetProfit: result.retailBankingNetProfit[String(item.year)]
  }));
  return (
    <div className="space-y-5">
      <section className="metric-card p-5">
        <div className="text-xs font-semibold uppercase text-teal-700">Analytics</div>
        <h1 className="mt-1 text-2xl font-black text-slate-950">{title}</h1>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">{subtitle}</p>
      </section>
      <div className="grid gap-3 md:grid-cols-4">
        {cards.map((card) => <div key={card.label} className="metric-card p-4"><div className="text-xs text-slate-500">{card.label}</div><div className="mt-2 text-xl font-black">{card.value}</div><p className="mt-2 text-xs leading-5 text-slate-500">{card.note}</p></div>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {charts.map((chart) => <TrendChart key={chart.title} title={chart.title} data={data} lines={chart.lines} />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Analysis Conclusion</div>
          <h3 className="mt-1 font-bold text-slate-950">分析结论</h3>
          <p className="mt-3 text-sm leading-7 text-slate-700">{insight.conclusion}</p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            {insight.findings.slice(0, 3).map((item) => <div key={item} className="rounded-md bg-slate-50 px-3 py-2">{item}</div>)}
          </div>
        </section>
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-red-700">Risk Alerts</div>
          <h3 className="mt-1 font-bold text-slate-950">风险提示</h3>
          <div className="mt-3 space-y-2">
            {(insight.risks.length ? insight.risks : ["当前页面未触发红色风险预警，仍建议持续跟踪资本、资产质量和负债稳定性。"]).slice(0, 3).map((item) => (
              <div key={item} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800">{item}</div>
            ))}
          </div>
        </section>
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Management Questions</div>
          <h3 className="mt-1 font-bold text-slate-950">管理层关注问题</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
            {insight.questions.slice(0, 5).map((item) => <li key={item}>{item}</li>)}
          </ol>
        </section>
      </div>
    </div>
  );
}

export function defaultCards(result: ForecastResult) {
  const last = result.years.at(-1) ?? result.years[0];
  return [
    { label: "总资产", value: formatAmount(result.totalAssets[last]), note: `${last} 期末余额` },
    { label: "净利润", value: formatAmount(result.netProfit[last]), note: `${last} 模型计算结果` },
    { label: "不良贷款率", value: formatPct(result.nplRatio[last]), note: "资产质量核心指标" },
    { label: "资本充足率", value: formatPct(result.capitalAdequacyRatio[last]), note: "监管资本核心指标" }
  ];
}
