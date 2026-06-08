"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsPage } from "@/components/dashboard/AnalyticsPage";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function ProfitabilityPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">计算暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  return <AppShell><AnalyticsPage context="profit" title="收入利润分析" subtitle="拆解营业收入、利息净收入、手续费、成本收入比、拨备前利润、净利润和 ROA/ROE，支持净利润归因讨论。" result={r} cards={[
    { label: "营业收入", value: formatAmount(r.operatingIncome[last]), note: "收入端核心结果" },
    { label: "利息净收入", value: formatAmount(r.netInterestIncome[last]), note: "银行主收入来源" },
    { label: "净利润", value: formatAmount(r.netProfit[last]), note: "拨备和税费后结果" },
    { label: "ROE", value: formatPct(r.roe[last]), note: "股东回报指标" }
  ]} charts={[
    { title: "营业收入趋势", lines: [{ key: "operatingIncome", name: "营业收入", color: "#0b1f3a" }] },
    { title: "利息净收入与手续费净收入", lines: [{ key: "netInterestIncome", name: "利息净收入", color: "#008f8c" }, { key: "feeCommissionNetIncome", name: "手续费净收入", color: "#7c3aed" }] },
    { title: "营业支出与成本收入比", lines: [{ key: "operatingExpense", name: "营业支出", color: "#ef4444" }, { key: "costIncomeRatio", name: "成本收入比(%)", color: "#f59e0b" }] },
    { title: "拨备前利润与净利润", lines: [{ key: "preProvisionProfit", name: "拨备前利润", color: "#0b1f3a" }, { key: "netProfit", name: "净利润", color: "#008f8c" }] },
    { title: "ROA / ROE 趋势", lines: [{ key: "roa", name: "ROA(%)", color: "#0ea5e9" }, { key: "roe", name: "ROE(%)", color: "#7c3aed" }] },
    { title: "净利润归因桥图（收入/成本/拨备/税费）", lines: [{ key: "operatingIncome", name: "收入增长贡献", color: "#0b1f3a", type: "bar" }, { key: "operatingExpense", name: "成本影响", color: "#ef4444", type: "bar" }, { key: "provisionExpense", name: "拨备影响", color: "#f59e0b", type: "bar" }, { key: "netProfit", name: "净利润", color: "#008f8c" }] }
  ]} /></AppShell>;
}
