"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AnalyticsPage } from "@/components/dashboard/AnalyticsPage";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function CapitalPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">计算暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  return <AppShell><AnalyticsPage context="capital" title="资本充足性分析" subtitle="围绕核心一级、一级资本、资本充足率、监管红线、资本缺口、RWA 和资本消耗展开。" result={r} cards={[
    { label: "核心一级资本充足率", value: formatPct(r.coreTier1CapitalRatio[last]), note: "核心资本安全边际" },
    { label: "资本充足率", value: formatPct(r.capitalAdequacyRatio[last]), note: "总资本约束" },
    { label: "资本缺口", value: formatAmount(r.capitalGap[last]), note: "目标资本口径" },
    { label: "风险加权资产", value: formatAmount(r.riskWeightedAssets[last]), note: "资本消耗分母" }
  ]} charts={[
    { title: "核心一级资本充足率趋势", lines: [{ key: "coreTier1CapitalRatio", name: "核心一级(%)", color: "#008f8c" }] },
    { title: "一级资本充足率趋势", lines: [{ key: "tier1CapitalRatio", name: "一级资本(%)", color: "#0ea5e9" }] },
    { title: "资本充足率与监管红线对比", lines: [{ key: "capitalAdequacyRatio", name: "资本充足率(%)", color: "#0b1f3a" }] },
    { title: "资本缺口测算", lines: [{ key: "capitalGap", name: "资本缺口", color: "#ef4444", type: "bar" }, { key: "coreTier1CapitalGap", name: "核心一级资本缺口", color: "#f59e0b", type: "bar" }] },
    { title: "风险加权资产趋势", lines: [{ key: "riskWeightedAssets", name: "RWA", color: "#7c3aed" }] },
    { title: "资本净额与 RWA 对比", lines: [{ key: "netCapital", name: "资本净额", color: "#008f8c" }, { key: "riskWeightedAssets", name: "RWA", color: "#0b1f3a" }] }
  ]} /></AppShell>;
}
