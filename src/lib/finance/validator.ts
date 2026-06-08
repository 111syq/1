import { Assumptions, ForecastResult, ValidationIssue } from "@/types/finance";

const percentFields: Array<keyof Assumptions> = [
  "totalAssetsGrowthByYear",
  "loanGrowthByYear",
  "depositGrowthByYear",
  "operatingIncomeGrowthByYear",
  "costIncomeRatioByYear",
  "nplRatioByYear",
  "provisionCoverageRatioByYear",
  "incomeTaxRateByYear",
  "coreTier1CapitalRatioByYear",
  "capitalAdequacyRatioByYear"
];

export function validateAssumptions(assumptions: Assumptions): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const baseFields: Array<keyof Assumptions> = ["totalAssetsBase", "loanBalanceBase", "depositBalanceBase", "operatingIncomeBase", "netProfitBase", "equityBase"];
  for (const field of baseFields) {
    const value = assumptions[field];
    if (value === null || value === undefined || Number.isNaN(Number(value))) issues.push({ field, level: "error", message: "基础数据不能为空。" });
    if (Number(value) < 0) issues.push({ field, level: "error", message: "基础数据不能为负数。" });
  }
  for (let y = assumptions.startYear; y <= assumptions.endYear; y += 1) {
    const year = `${y}E`;
    for (const field of percentFields) {
      const value = (assumptions[field] as Record<string, number>)[year];
      if (value === null || value === undefined || Number.isNaN(Number(value))) issues.push({ field, year, level: "error", message: `${year} ${field} 不能为空。` });
      if (Number(value) < 0 && field !== "operatingIncomeGrowthByYear") issues.push({ field, year, level: "error", message: `${year} 输入值不能为负数。` });
      if (Number(value) > 1 && field !== "provisionCoverageRatioByYear") issues.push({ field, year, level: "error", message: `${year} 百分比不能超过 100%。` });
      if (field === "provisionCoverageRatioByYear" && Number(value) > 6) issues.push({ field, year, level: "warning", message: `${year} 拨备覆盖率高于 600%，请复核。` });
    }
    const loanGrowth = assumptions.loanGrowthByYear[year];
    const depositGrowth = assumptions.depositGrowthByYear[year];
    if (loanGrowth - depositGrowth > 0.06) issues.push({ field: "loanGrowthByYear", year, level: "warning", message: `${year} 贷款增速明显高于存款增速，需关注负债端支撑。` });
    if (assumptions.capitalAdequacyRatioByYear[year] < 0.105) issues.push({ field: "capitalAdequacyRatioByYear", year, level: "warning", message: `${year} 资本充足率低于 10.5% 预警线。` });
    if (assumptions.provisionCoverageRatioByYear[year] < 1.5) issues.push({ field: "provisionCoverageRatioByYear", year, level: "warning", message: `${year} 拨备覆盖率低于 150%。` });
  }
  return issues;
}

export function validateForecast(result: ForecastResult | null): ValidationIssue[] {
  if (!result) return [];
  const issues: ValidationIssue[] = [];
  for (const year of result.years) {
    if (result.operatingIncome[year] === 0 && result.operatingExpense[year] !== 0) {
      issues.push({ field: "operatingIncome", year, level: "warning", message: `${year} 营业收入为 0 但费用不为 0。` });
    }
    if (result.roe[year] < 0.08) issues.push({ field: "roe", year, level: "warning", message: `${year} ROE 低于 8%，股东回报偏弱。` });
    if (result.coreTier1CapitalRatio[year] < 0.075) issues.push({ field: "coreTier1CapitalRatio", year, level: "warning", message: `${year} 核心一级资本充足率低于 7.5%。` });
  }
  for (let i = 1; i < result.years.length; i += 1) {
    const prev = result.years[i - 1];
    const year = result.years[i];
    const jump = Math.abs(result.netProfit[year] / Math.max(result.netProfit[prev], 0.01) - 1);
    if (jump > 0.3) issues.push({ field: "netProfit", year, level: "warning", message: `${year} 净利润同比跳变超过 30%。` });
  }
  return issues;
}
