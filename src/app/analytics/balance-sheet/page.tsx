"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsPage } from "@/components/dashboard/AnalyticsPage";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function BalanceSheetPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">计算暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  return <AppShell><AnalyticsPage context="balance" title="资产负债分析" subtitle="分析资产扩张、贷款存款匹配、贷款存款比、生息资产与付息负债，以及资产扩张对资本消耗的影响。" result={r} cards={[
    { label: "总资产", value: formatAmount(r.totalAssets[last]), note: "规模扩张结果" },
    { label: "贷款余额", value: formatAmount(r.loanBalance[last]), note: "信贷投放规模" },
    { label: "存款余额", value: formatAmount(r.depositBalance[last]), note: "负债端支撑" },
    { label: "贷款存款比", value: formatPct(r.loanToDepositRatio[last]), note: "流动性与负债稳定性信号" }
  ]} charts={[
    { title: "总资产趋势", lines: [{ key: "totalAssets", name: "总资产", color: "#0b1f3a" }] },
    { title: "贷款余额趋势", lines: [{ key: "loanBalance", name: "贷款余额", color: "#008f8c" }] },
    { title: "存款余额趋势", lines: [{ key: "depositBalance", name: "存款余额", color: "#7c3aed" }] },
    { title: "贷款/存款增速与贷存比", lines: [{ key: "loanBalance", name: "贷款余额", color: "#008f8c" }, { key: "depositBalance", name: "存款余额", color: "#7c3aed" }, { key: "loanToDepositRatio", name: "贷款存款比(%)", color: "#ef4444" }] },
    { title: "生息资产与付息负债对比", lines: [{ key: "earningAssets", name: "生息资产", color: "#0b1f3a" }, { key: "interestBearingLiabilities", name: "付息负债", color: "#008f8c" }] },
    { title: "资产扩张对资本消耗的影响", lines: [{ key: "totalAssets", name: "总资产", color: "#0b1f3a" }, { key: "riskWeightedAssets", name: "风险加权资产", color: "#ef4444" }] }
  ]} /></AppShell>;
}
