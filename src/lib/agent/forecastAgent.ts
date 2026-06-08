import { Assumptions, ForecastResult } from "@/types/finance";
import { AgentInsight } from "@/types/agent";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { safeCagr } from "@/lib/finance/cagr";

export function summarizeForecast(result: ForecastResult, assumptions: Assumptions): AgentInsight[] {
  const first = result.years[0];
  const last = result.years.at(-1) ?? first;
  const assetCagr = safeCagr(result.totalAssets[first], result.totalAssets[last], result.years.length - 1);
  const profitCagr = safeCagr(result.netProfit[first], result.netProfit[last], result.years.length - 1);
  return [
    {
      category: "模型计算结果",
      title: "一句话结论",
      severity: "success",
      content: `基于当前假设，${assumptions.companyName}${first}-${last} 总资产由 ${formatAmount(result.totalAssets[first])} 提升至 ${formatAmount(result.totalAssets[last])}，CAGR 约 ${assetCagr.label}，模型显示规模扩张较快且盈利同步改善。`
    },
    {
      category: "模型计算结果",
      title: "主要亮点",
      severity: "success",
      content: `1. 净利润由 ${formatAmount(result.netProfit[first])} 提升至 ${formatAmount(result.netProfit[last])}，净利润 CAGR 为 ${profitCagr.label}；2. 成本收入比由 ${formatPct(result.costIncomeRatioActual[first])} 降至 ${formatPct(result.costIncomeRatioActual[last])}；3. 不良贷款率由 ${formatPct(result.nplRatio[first])} 降至 ${formatPct(result.nplRatio[last])}。`
    },
    {
      category: "分析判断",
      title: "主要风险",
      severity: "warning",
      content: `1. 贷款存款比末年为 ${formatPct(result.loanToDepositRatio[last])}，需关注负债稳定性；2. 资本充足率末年为 ${formatPct(result.capitalAdequacyRatio[last])}，规模扩张下需复核资本补充；3. 不良余额末年为 ${formatAmount(result.nplBalance[last])}，绝对风险暴露仍会上升。`
    }
  ];
}

export function analyzeAssumptions(assumptions: Assumptions): AgentInsight[] {
  const years = Object.keys(assumptions.totalAssetsGrowthByYear);
  const aggressive = years.filter((year) => assumptions.totalAssetsGrowthByYear[year] > 0.1 || assumptions.loanGrowthByYear[year] > 0.11);
  const inconsistent = years.filter((year) => assumptions.loanGrowthByYear[year] - assumptions.depositGrowthByYear[year] > 0.05);
  return [
    {
      category: "已录入数据",
      title: "假设偏激进项",
      severity: aggressive.length ? "warning" : "info",
      content: aggressive.length ? `${aggressive.join("、")} 的资产或贷款增速偏高，基于当前假设可能推高净利润和资本消耗。` : "当前资产与贷款增速未触发激进阈值。"
    },
    {
      category: "分析判断",
      title: "假设一致性",
      severity: inconsistent.length ? "warning" : "success",
      content: inconsistent.length ? `${inconsistent.join("、")} 贷款增速明显高于存款增速，可能带来流动性与负债成本压力。` : "贷款与存款增长节奏整体匹配。"
    },
    {
      category: "分析判断",
      title: "净利润敏感项",
      severity: "info",
      content: "营业收入增速、成本收入比、不良贷款率、拨备覆盖率和所得税率会直接影响模型显示的净利润。"
    }
  ];
}
