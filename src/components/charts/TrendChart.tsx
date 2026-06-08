"use client";

import { Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Bar, ComposedChart } from "recharts";
import { ForecastResult } from "@/types/finance";

export function TrendChart({ title, data, lines }: { title: string; data: Array<Record<string, number | string>>; lines: Array<{ key: string; name: string; color: string; type?: "bar" | "line" }> }) {
  return (
    <section className="metric-card p-4">
      <h3 className="mb-3 font-bold text-slate-900">{title}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            {lines.map((item) => item.type === "bar" ? <Bar key={item.key} dataKey={item.key} name={item.name} fill={item.color} /> : <Line key={item.key} dataKey={item.key} name={item.name} stroke={item.color} strokeWidth={2} dot={false} />)}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function toChartData(result: ForecastResult) {
  return result.years.map((year) => ({
    year,
    totalAssets: result.totalAssets[year],
    loanBalance: result.loanBalance[year],
    depositBalance: result.depositBalance[year],
    operatingIncome: result.operatingIncome[year],
    netProfit: result.netProfit[year],
    costIncomeRatio: Number((result.costIncomeRatioActual[year] * 100).toFixed(2)),
    nplRatio: Number((result.nplRatio[year] * 100).toFixed(2)),
    nplBalance: result.nplBalance[year],
    roa: Number((result.roa[year] * 100).toFixed(2)),
    roe: Number((result.roe[year] * 100).toFixed(2)),
    coreTier1CapitalRatio: Number((result.coreTier1CapitalRatio[year] * 100).toFixed(2)),
    capitalAdequacyRatio: Number((result.capitalAdequacyRatio[year] * 100).toFixed(2)),
    tier1CapitalRatio: Number((result.tier1CapitalRatio[year] * 100).toFixed(2)),
    loanToDepositRatio: Number((result.loanToDepositRatio[year] * 100).toFixed(2)),
    earningAssets: result.earningAssets[year],
    interestBearingLiabilities: result.interestBearingLiabilities[year],
    netInterestIncome: result.netInterestIncome[year],
    feeCommissionNetIncome: result.feeCommissionNetIncome[year],
    operatingExpense: result.operatingExpense[year],
    preProvisionProfit: result.preProvisionProfit[year],
    provisionExpense: result.provisionExpense[year],
    provisionCoverageRatio: Number((result.provisionCoverageRatio[year] * 100).toFixed(2)),
    specialMentionLoanRatio: Number((result.specialMentionLoanRatio[year] * 100).toFixed(2)),
    overdueLoanRatio: Number((result.overdueLoanRatio[year] * 100).toFixed(2)),
    loanProvisionRatio: Number((result.loanProvisionRatio[year] * 100).toFixed(2)),
    creditCostRatio: Number((result.creditCostRatio[year] * 100).toFixed(2)),
    capitalGap: result.capitalGap[year],
    coreTier1CapitalGap: result.coreTier1CapitalGap[year],
    riskWeightedAssets: result.riskWeightedAssets[year],
    netCapital: result.netCapital[year],
    corporateBankingRevenue: result.corporateBankingRevenue[year],
    corporateBankingNetProfit: result.corporateBankingNetProfit[year],
    financialMarketRevenue: result.financialMarketRevenue[year],
    financialMarketNetProfit: result.financialMarketNetProfit[year],
    retailBankingRevenue: result.retailBankingRevenue[year],
    retailBankingNetProfit: result.retailBankingNetProfit[year]
  }));
}
