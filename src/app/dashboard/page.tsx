"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { FinancialHealthScore } from "@/components/dashboard/FinancialHealthScore";
import { RiskAlertCard } from "@/components/dashboard/RiskAlertCard";
import { ScenarioComparisonChart } from "@/components/charts/ScenarioComparisonChart";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { safeCagr } from "@/lib/finance/cagr";

type Kpi = { label: string; value: string; unit?: string; trend: string; status: "green" | "yellow" | "red"; explanation: string };

function statusClass(status: Kpi["status"]) {
  return status === "green" ? "bg-teal-500" : status === "yellow" ? "bg-amber-500" : "bg-red-500";
}

function MiniSparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values.map((value, index) => `${(index / Math.max(values.length - 1, 1)) * 100},${32 - ((value - min) / Math.max(max - min, 0.0001)) * 28}`).join(" ");
  return <svg viewBox="0 0 100 36" className="h-8 w-24"><polyline fill="none" stroke="#008f8c" strokeWidth="3" points={points} /></svg>;
}

function cagrDisplay(start: number, end: number, periods: number): { value: string; note: string; valid: boolean } {
  const result = safeCagr(start, end, periods);
  return { value: result.label, note: result.reason, valid: result.valid };
}

export default function DashboardPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const issues = useProjectStore((state) => state.validationIssues);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const lastUpdatedAt = useProjectStore((state) => state.lastUpdatedAt);
  const [selected, setSelected] = useState<Kpi | null>(null);
  const result = scenario.forecastResult;
  const topConclusion = useMemo(() => {
    if (!result) return "当前存在非法输入，Dashboard 暂停刷新。";
    const first = result.years[0];
    const last = result.years.at(-1) ?? first;
    return `基于当前假设，${last} 总资产为 ${formatAmount(result.totalAssets[last])}，净利润为 ${formatAmount(result.netProfit[last])}，资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}。`;
  }, [result]);
  if (!result) return <AppShell><div className="metric-card p-5 text-red-700">存在非法输入，Dashboard 暂停刷新。</div></AppShell>;
  const first = result.years[0];
  const last = result.years.at(-1) ?? first;
  const assetCagr = cagrDisplay(result.totalAssets[first], result.totalAssets[last], result.years.length - 1);
  const profitCagr = cagrDisplay(result.netProfit[first], result.netProfit[last], result.years.length - 1);
  const loanCagr = cagrDisplay(result.loanBalance[first], result.loanBalance[last], result.years.length - 1);
  const depositCagr = cagrDisplay(result.depositBalance[first], result.depositBalance[last], result.years.length - 1);
  const incomeCagr = cagrDisplay(result.operatingIncome[first], result.operatingIncome[last], result.years.length - 1);
  const assetCagrRaw = safeCagr(result.totalAssets[first], result.totalAssets[last], result.years.length - 1).value ?? 0;
  const profitCagrRaw = safeCagr(result.netProfit[first], result.netProfit[last], result.years.length - 1).value ?? 0;
  const data = toChartData(result).map((item) => ({
    ...item,
    provisionCoverageRatio: Number((result.provisionCoverageRatio[String(item.year)] * 100).toFixed(2)),
    capitalGap: result.capitalGap[String(item.year)],
    corporateBankingRevenue: result.corporateBankingRevenue[String(item.year)],
    financialMarketRevenue: result.financialMarketRevenue[String(item.year)],
    retailBankingRevenue: result.retailBankingRevenue[String(item.year)],
    corporateBankingNetProfit: result.corporateBankingNetProfit[String(item.year)],
    financialMarketNetProfit: result.financialMarketNetProfit[String(item.year)],
    retailBankingNetProfit: result.retailBankingNetProfit[String(item.year)]
  }));
  const kpis: Kpi[] = [
    { label: `${last} 总资产`, value: formatAmount(result.totalAssets[last]), trend: `CAGR ${assetCagr.value}`, status: "green", explanation: "反映资产规模扩张速度。" },
    { label: "总资产 CAGR", value: assetCagr.value, trend: `${first}-${last}`, status: assetCagr.valid && assetCagrRaw > 0.08 ? "yellow" : "green", explanation: assetCagr.note },
    { label: `${last} 贷款余额`, value: formatAmount(result.loanBalance[last]), trend: `CAGR ${loanCagr.value}`, status: "green", explanation: "贷款投放是收入增长与风险生成的共同驱动。" },
    { label: "贷款 CAGR", value: loanCagr.value, trend: `贷存比 ${formatPct(result.loanToDepositRatio[last])}`, status: result.loanToDepositRatio[last] > 0.8 ? "yellow" : "green", explanation: loanCagr.valid ? "贷款增速需与存款增长匹配。" : loanCagr.note },
    { label: `${last} 存款余额`, value: formatAmount(result.depositBalance[last]), trend: `CAGR ${depositCagr.value}`, status: "green", explanation: "存款决定信贷扩张的负债端支撑。" },
    { label: "存款 CAGR", value: depositCagr.value, trend: "负债稳定性", status: "green", explanation: depositCagr.valid ? "存款增速低于贷款增速时需关注流动性。" : depositCagr.note },
    { label: `${last} 营业收入`, value: formatAmount(result.operatingIncome[last]), trend: `CAGR ${incomeCagr.value}`, status: "green", explanation: "由净利息收入、手续费和其他非息收入构成。" },
    { label: "营业收入 CAGR", value: incomeCagr.value, trend: "收入增长", status: "green", explanation: incomeCagr.valid ? "收入增长需要向拨备前利润传导。" : incomeCagr.note },
    { label: `${last} 净利润`, value: formatAmount(result.netProfit[last]), trend: `CAGR ${profitCagr.value}`, status: result.netProfit[last] < result.netProfit[first] ? "red" : "green", explanation: "最终体现收入、成本、拨备和税费综合结果。" },
    { label: "净利润 CAGR", value: profitCagr.value, trend: "盈利弹性", status: profitCagr.valid && profitCagrRaw < 0.03 ? "yellow" : "green", explanation: profitCagr.valid ? "若收入增长但净利润下降，需看拨备与费用。" : profitCagr.note },
    { label: `${last} ROA`, value: formatPct(result.roa[last]), trend: "资产回报", status: result.roa[last] < 0.005 ? "yellow" : "green", explanation: "衡量资产使用效率。" },
    { label: `${last} ROE`, value: formatPct(result.roe[last]), trend: "股东回报", status: result.roe[last] < 0.08 ? "yellow" : "green", explanation: "低于 8% 表示股东回报偏弱。" },
    { label: `${last} 成本收入比`, value: formatPct(result.costIncomeRatioActual[last]), trend: "费用效率", status: result.costIncomeRatioActual[last] > 0.35 ? "yellow" : "green", explanation: "越低说明经营效率越好。" },
    { label: `${last} 不良贷款率`, value: formatPct(result.nplRatio[last]), trend: "资产质量", status: result.nplRatio[last] > 0.02 ? "red" : result.nplRatio[last] > 0.015 ? "yellow" : "green", explanation: "需与不良余额同时观察。" },
    { label: `${last} 拨备覆盖率`, value: formatPct(result.provisionCoverageRatio[last]), trend: "风险抵补", status: result.provisionCoverageRatio[last] < 1.5 ? "red" : "green", explanation: "低于 150% 触发红色预警。" },
    { label: `${last} 资本充足率`, value: formatPct(result.capitalAdequacyRatio[last]), trend: "监管资本", status: result.capitalAdequacyRatio[last] < 0.105 ? "red" : result.capitalAdequacyRatio[last] < 0.115 ? "yellow" : "green", explanation: "低于监管线或 buffer 时需关注资本补充。" },
    { label: `${last} 核心一级资本充足率`, value: formatPct(result.coreTier1CapitalRatio[last]), trend: "核心资本", status: result.coreTier1CapitalRatio[last] < 0.075 ? "red" : result.coreTier1CapitalRatio[last] < 0.085 ? "yellow" : "green", explanation: "核心资本安全边际。" },
    { label: "资本缺口", value: formatAmount(result.capitalGap[last]), trend: "目标资本", status: result.capitalGap[last] > 0 ? "red" : "green", explanation: "max(目标资本充足率 × RWA - 资本净额, 0)。" }
  ];
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase text-teal-700">Overview Dashboard</div>
              <h1 className="mt-1 text-2xl font-black text-slate-950">{scenario.assumptions.scenarioName}</h1>
              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">{topConclusion}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-md bg-teal-50 px-3 py-2 text-teal-700">通过<br /><b>{alerts.filter((a) => a.severity === "green").length}</b></div>
              <div className="rounded-md bg-amber-50 px-3 py-2 text-amber-700">关注<br /><b>{alerts.filter((a) => a.severity === "yellow").length}</b></div>
              <div className="rounded-md bg-red-50 px-3 py-2 text-red-700">预警<br /><b>{alerts.filter((a) => a.severity === "red").length}</b></div>
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500">最后更新时间：{new Date(lastUpdatedAt).toLocaleString("zh-CN")}</div>
        </section>

        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          {kpis.map((kpi, index) => (
            <button key={kpi.label} onClick={() => setSelected(kpi)} className="metric-card p-3 text-left transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">{kpi.label}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${statusClass(kpi.status)}`} />
              </div>
              <div className="mt-2 text-lg font-black text-slate-950">{kpi.value}</div>
              <div className="mt-1 flex items-end justify-between gap-2">
                <span className="text-xs text-slate-500">{kpi.trend}</span>
                <MiniSparkline values={index % 3 === 0 ? result.totalAssets && result.years.map((y) => result.totalAssets[y]) : index % 3 === 1 ? result.netProfit && result.years.map((y) => result.netProfit[y]) : result.capitalAdequacyRatio && result.years.map((y) => result.capitalAdequacyRatio[y])} />
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{kpi.explanation}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <TrendChart title="总资产、贷款、存款趋势组合图" data={data} lines={[{ key: "totalAssets", name: "总资产", color: "#0b1f3a" }, { key: "loanBalance", name: "贷款", color: "#008f8c" }, { key: "depositBalance", name: "存款", color: "#7c3aed" }]} />
          <TrendChart title="营业收入、营业支出、净利润趋势" data={data} lines={[{ key: "operatingIncome", name: "营业收入", color: "#0b1f3a" }, { key: "netProfit", name: "净利润", color: "#008f8c" }, { key: "costIncomeRatio", name: "成本收入比(%)", color: "#ef4444" }]} />
          <TrendChart title="ROA、ROE 趋势" data={data} lines={[{ key: "roa", name: "ROA(%)", color: "#0ea5e9" }, { key: "roe", name: "ROE(%)", color: "#7c3aed" }]} />
          <TrendChart title="不良贷款率和不良贷款余额组合图" data={data} lines={[{ key: "nplBalance", name: "不良贷款余额", color: "#64748b", type: "bar" }, { key: "nplRatio", name: "不良贷款率(%)", color: "#ef4444" }]} />
          <TrendChart title="拨备覆盖率趋势" data={data} lines={[{ key: "provisionCoverageRatio", name: "拨备覆盖率(%)", color: "#008f8c" }]} />
          <TrendChart title="核心一级资本充足率、资本充足率、资本缺口" data={data} lines={[{ key: "coreTier1CapitalRatio", name: "核心一级(%)", color: "#008f8c" }, { key: "capitalAdequacyRatio", name: "资本充足率(%)", color: "#0b1f3a" }, { key: "capitalGap", name: "资本缺口", color: "#ef4444", type: "bar" }]} />
          <TrendChart title="业务条线收入结构堆叠视图" data={data} lines={[{ key: "corporateBankingRevenue", name: "公司金融收入", color: "#0b1f3a", type: "bar" }, { key: "financialMarketRevenue", name: "金融市场收入", color: "#008f8c", type: "bar" }, { key: "retailBankingRevenue", name: "零售业务收入", color: "#7c3aed", type: "bar" }]} />
          <TrendChart title="业务条线净利润贡献" data={data} lines={[{ key: "corporateBankingNetProfit", name: "公司金融净利润", color: "#0b1f3a" }, { key: "financialMarketNetProfit", name: "金融市场净利润", color: "#008f8c" }, { key: "retailBankingNetProfit", name: "零售净利润", color: "#7c3aed" }]} />
          <ScenarioComparisonChart result={result} />
          <section className="metric-card p-4">
            <h3 className="font-bold text-slate-900">风险热力图</h3>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {result.years.map((year) => (
                <div key={year} className="rounded-md border border-slate-200 p-3 text-center">
                  <div className="text-xs font-semibold text-slate-500">{year}</div>
                  <div className={`mt-2 rounded py-3 text-sm font-bold ${alerts.some((a) => a.year === year && a.severity === "red") ? "bg-red-100 text-red-700" : alerts.some((a) => a.year === year) ? "bg-amber-100 text-amber-700" : "bg-teal-100 text-teal-700"}`}>
                    {alerts.filter((a) => a.year === year).length || "OK"}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="grid gap-4 xl:grid-cols-2"><FinancialHealthScore result={result} /><RiskAlertCard issues={issues} /></div>
      </div>
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-6" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{selected.label}</h3><span className={`h-3 w-3 rounded-full ${statusClass(selected.status)}`} /></div>
            <div className="mt-4 text-3xl font-black">{selected.value}</div>
            <p className="mt-3 leading-7 text-slate-600">{selected.explanation}</p>
            <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm text-slate-500">趋势/同比：{selected.trend}</div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
