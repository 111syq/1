"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsPage } from "@/components/dashboard/AnalyticsPage";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function RiskProvisionPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">计算暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  return <AppShell><AnalyticsPage context="risk" title="风险与拨备分析" subtitle="同时观察不良率、不良余额、关注类、逾期、拨备覆盖率、贷款拨备率和信用成本率，避免只看单一风险指标。" result={r} cards={[
    { label: "不良贷款率", value: formatPct(r.nplRatio[last]), note: "相对资产质量指标" },
    { label: "不良贷款余额", value: formatAmount(r.nplBalance[last]), note: "绝对风险暴露" },
    { label: "拨备覆盖率", value: formatPct(r.provisionCoverageRatio[last]), note: "风险抵补能力" },
    { label: "信用成本率", value: formatPct(r.creditCostRatio[last]), note: "利润表压力" }
  ]} charts={[
    { title: "不良贷款率趋势", lines: [{ key: "nplRatio", name: "不良贷款率(%)", color: "#ef4444" }] },
    { title: "不良贷款余额趋势", lines: [{ key: "nplBalance", name: "不良贷款余额", color: "#0b1f3a" }] },
    { title: "不良率 vs 不良余额双轴视图", lines: [{ key: "nplBalance", name: "不良余额", color: "#64748b", type: "bar" }, { key: "nplRatio", name: "不良率(%)", color: "#ef4444" }] },
    { title: "关注类贷款与逾期贷款率", lines: [{ key: "specialMentionLoanRatio", name: "关注类(%)", color: "#f59e0b" }, { key: "overdueLoanRatio", name: "逾期率(%)", color: "#ef4444" }] },
    { title: "拨备覆盖率与贷款拨备率", lines: [{ key: "provisionCoverageRatio", name: "拨备覆盖率(%)", color: "#008f8c" }, { key: "loanProvisionRatio", name: "贷款拨备率(%)", color: "#0ea5e9" }] },
    { title: "信用成本率趋势", lines: [{ key: "creditCostRatio", name: "信用成本率(%)", color: "#ef4444" }] }
  ]} /></AppShell>;
}
