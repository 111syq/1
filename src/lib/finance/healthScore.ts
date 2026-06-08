import { ForecastResult, HealthScore } from "@/types/finance";
import { formatPct } from "./formatters";
import { safeCagr } from "./cagr";

export function calculateHealthScore(result: ForecastResult): HealthScore {
  const first = result.years[0];
  const last = result.years[result.years.length - 1];
  const assetCagr = safeCagr(result.totalAssets[first], result.totalAssets[last], result.years.length - 1);
  const profitCagr = safeCagr(result.netProfit[first], result.netProfit[last], result.years.length - 1);
  const profitCagrForScore = profitCagr.value ?? 0;
  const lastNpl = result.nplRatio[last];
  const lastCapital = result.capitalAdequacyRatio[last];
  const lastCost = result.costIncomeRatioActual[last];

  const scale = Math.min(20, Math.max(8, (assetCagr.value ?? 0) * 220));
  const profit = Math.min(25, Math.max(8, profitCagrForScore * 220 + result.roe[last] * 80));
  const quality = lastNpl <= 0.015 ? 23 : lastNpl <= 0.02 ? 18 : 12;
  const capital = lastCapital >= 0.13 ? 19 : lastCapital >= 0.105 ? 15 : 8;
  const efficiency = lastCost <= 0.32 ? 9 : lastCost <= 0.36 ? 7 : 4;
  const total = Math.round(scale + profit + quality + capital + efficiency);

  return {
    total,
    level: total >= 85 ? "优秀" : total >= 75 ? "良好" : total >= 60 ? "中性" : total >= 45 ? "承压" : "高风险",
    dimensions: [
      { name: "规模增长", score: Math.round(scale), max: 20, explanation: `总资产 CAGR 为 ${assetCagr.label}。${assetCagr.valid ? "" : assetCagr.reason}` },
      { name: "盈利能力", score: Math.round(profit), max: 25, explanation: `净利润 CAGR 为 ${profitCagr.label}，末年 ROE 为 ${formatPct(result.roe[last])}。${profitCagr.valid ? "" : profitCagr.reason}` },
      { name: "资产质量", score: quality, max: 25, explanation: `末年不良贷款率为 ${formatPct(lastNpl)}。` },
      { name: "资本充足性", score: capital, max: 20, explanation: `末年资本充足率为 ${formatPct(lastCapital)}。` },
      { name: "经营效率", score: efficiency, max: 10, explanation: `末年成本收入比为 ${formatPct(lastCost)}。` }
    ]
  };
}
