import { AnalysisReport, Assumptions, ForecastResult } from "@/types/finance";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { safeCagr } from "@/lib/finance/cagr";

function endpoints(result: ForecastResult) {
  const first = result.years[0];
  const last = result.years[result.years.length - 1];
  return { first, last };
}

function safeCagrText(start: number, end: number, periods: number): string {
  const result = safeCagr(start, end, periods);
  return result.valid ? result.label : `${result.label}，${result.reason}`;
}

export function generateAnalysisReport(result: ForecastResult, assumptions?: Assumptions): AnalysisReport {
  const { first, last } = endpoints(result);
  const assetCagr = safeCagr(result.totalAssets[first], result.totalAssets[last], result.years.length - 1);
  const profitCagr = safeCagrText(result.netProfit[first], result.netProfit[last], result.years.length - 1);
  const profitUp = result.netProfit[last] >= result.netProfit[first];
  const scaleTone = (assetCagr.value ?? 0) > 0.08 ? "规模扩张较快" : (assetCagr.value ?? 0) >= 0.03 ? "规模保持稳健增长" : "规模扩张偏慢";
  const risks: string[] = [];
  if (result.capitalAdequacyRatio[last] < 0.105) risks.push(`模型显示 ${last} 资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}，低于 10.5% 预警线。`);
  if (result.coreTier1CapitalRatio[last] < 0.075) risks.push(`模型显示 ${last} 核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[last])}，核心资本安全边际偏薄。`);
  if (result.provisionCoverageRatio[last] < 1.5) risks.push(`模型显示 ${last} 拨备覆盖率为 ${formatPct(result.provisionCoverageRatio[last])}，风险抵补能力不足。`);
  if (result.loanToDepositRatio[last] > result.loanToDepositRatio[first]) risks.push(`基于当前假设，贷款存款比由 ${formatPct(result.loanToDepositRatio[first])} 上升至 ${formatPct(result.loanToDepositRatio[last])}，需关注负债稳定性。`);
  if (result.costIncomeRatioActual[last] > 0.35) risks.push(`模型显示 ${last} 成本收入比为 ${formatPct(result.costIncomeRatioActual[last])}，费用效率仍有优化空间。`);
  if (!risks.length) risks.push(`基于当前假设，核心风险指标未触发硬性预警，但仍需持续跟踪资本、拨备和负债稳定性。`);

  return {
    executiveSummary: `基于当前假设，${assumptions?.companyName ?? "该机构"}看起来属于银行经营预测与监管指标分析模型，而不是普通企业三大报表模型。模型显示 ${first}-${last} 总资产由 ${formatAmount(result.totalAssets[first])} 提升至 ${formatAmount(result.totalAssets[last])}，CAGR 约为 ${assetCagr.label}，${scaleTone}；净利润由 ${formatAmount(result.netProfit[first])} ${profitUp ? "提升" : "下降"}至 ${formatAmount(result.netProfit[last])}，净利润 CAGR 为 ${profitCagr}。`,
    scaleAnalysis: `【模型计算结果】${first}-${last} 贷款余额由 ${formatAmount(result.loanBalance[first])} 变动至 ${formatAmount(result.loanBalance[last])}，存款余额由 ${formatAmount(result.depositBalance[first])} 变动至 ${formatAmount(result.depositBalance[last])}。基于当前假设，贷款存款比为 ${formatPct(result.loanToDepositRatio[last])}，需要与负债组织能力一起评估。`,
    profitabilityAnalysis: `【模型计算结果】营业收入由 ${formatAmount(result.operatingIncome[first])} 提升至 ${formatAmount(result.operatingIncome[last])}，净利润由 ${formatAmount(result.netProfit[first])} 变动至 ${formatAmount(result.netProfit[last])}；成本收入比由 ${formatPct(result.costIncomeRatioActual[first])} 下降至 ${formatPct(result.costIncomeRatioActual[last])}，模型显示经营效率改善。`,
    assetQualityAnalysis: `【模型计算结果】不良贷款率由 ${formatPct(result.nplRatio[first])} 下降至 ${formatPct(result.nplRatio[last])}，不良贷款余额为 ${formatAmount(result.nplBalance[last])}。若不良余额上升但不良率下降，说明规模扩张带来绝对风险暴露增加，而相对风险水平有所改善。`,
    capitalAnalysis: `【模型计算结果】${last} 核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[last])}，资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}。该部分属于监管约束重点，应结合资本补充计划和风险加权资产增速复核。`,
    scenarioAnalysis: `【分析判断】当前情景为 ${assumptions?.scenarioName ?? "基准情景"}。该情景强调资产规模、信贷投放、存款增长、拨备覆盖和资本约束的联动，适合做 Base/Upside/Downside 进一步对比。`,
    riskWarnings: risks,
    managementQuestions: [
      `贷款增速高于存款增速的年份，负债端是否有稳定来源支撑？`,
      `拨备覆盖率提升是否来自审慎计提，还是不良生成假设偏低？`,
      `资本充足率在规模扩张下是否需要外源资本补充？`,
      `2027 年 A 场景 5000 亿规模的业务投放节奏是否可执行？`
    ],
    generatedAt: new Date().toISOString()
  };
}
