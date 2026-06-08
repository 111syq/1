import { ForecastResult } from "@/types/finance";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export function recommendCharts(result: ForecastResult): string[] {
  const last = result.years.at(-1) ?? result.years[0];
  return [
    `总资产趋势折线图：展示 ${last} 总资产达到 ${formatAmount(result.totalAssets[last])}。`,
    `贷款余额与存款余额对比图：说明末年贷款存款比为 ${formatPct(result.loanToDepositRatio[last])}。`,
    `营业收入与净利润趋势图：体现盈利增长与费用效率联动。`,
    `不良贷款率与不良贷款余额组合图：区分相对风险与绝对风险暴露。`,
    `核心一级资本充足率与资本充足率趋势图：适合放入管理层 PPT 的监管约束页。`
  ];
}
