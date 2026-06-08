"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsPage } from "@/components/dashboard/AnalyticsPage";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount } from "@/lib/finance/formatters";

export default function BusinessLinePage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">计算暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  return <AppShell><AnalyticsPage context="business" title="业务条线分析" subtitle="参考 Excel 中公司金融、金融市场、零售业务模块，分析收入贡献、净利润贡献、增长速度和结构集中风险。" result={r} cards={[
    { label: "公司金融收入", value: formatAmount(r.corporateBankingRevenue[last]), note: "公司金融条线贡献" },
    { label: "金融市场收入", value: formatAmount(r.financialMarketRevenue[last]), note: "金融市场条线贡献" },
    { label: "零售业务收入", value: formatAmount(r.retailBankingRevenue[last]), note: "零售条线贡献" },
    { label: "普惠贷款规模", value: formatAmount(r.inclusiveLoanScale[last]), note: "重点业务规模" }
  ]} charts={[
    { title: "各业务条线收入趋势", lines: [{ key: "corporateBankingRevenue", name: "公司金融", color: "#0b1f3a" }, { key: "financialMarketRevenue", name: "金融市场", color: "#008f8c" }, { key: "retailBankingRevenue", name: "零售业务", color: "#7c3aed" }] },
    { title: "各业务条线净利润趋势", lines: [{ key: "corporateBankingNetProfit", name: "公司金融净利润", color: "#0b1f3a" }, { key: "financialMarketNetProfit", name: "金融市场净利润", color: "#008f8c" }, { key: "retailBankingNetProfit", name: "零售净利润", color: "#7c3aed" }] },
    { title: "业务条线收入占比", lines: [{ key: "corporateBankingRevenue", name: "公司金融", color: "#0b1f3a", type: "bar" }, { key: "financialMarketRevenue", name: "金融市场", color: "#008f8c", type: "bar" }, { key: "retailBankingRevenue", name: "零售", color: "#7c3aed", type: "bar" }] },
    { title: "业务条线净利润贡献占比", lines: [{ key: "corporateBankingNetProfit", name: "公司金融", color: "#0b1f3a", type: "bar" }, { key: "financialMarketNetProfit", name: "金融市场", color: "#008f8c", type: "bar" }, { key: "retailBankingNetProfit", name: "零售", color: "#7c3aed", type: "bar" }] }
  ]} /></AppShell>;
}
