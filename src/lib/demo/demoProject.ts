import { Project, Assumptions } from "@/types/finance";
import { runForecastEngine } from "@/lib/finance/forecastEngine";
import { generateAnalysisReport } from "@/lib/agent/reportAgent";
import { cloneScenarioAssumptions } from "@/lib/finance/scenarioEngine";

const pct = (n: number) => n / 100;
const yearsAll = ["2024A", "2025E", "2026E", "2027E", "2028E", "2029E"];
const yearsForecast = ["2025E", "2026E", "2027E", "2028E", "2029E"];
const mapAll = (values: number[]) => Object.fromEntries(yearsAll.map((year, index) => [year, values[index]]));
const mapForecast = (values: number[]) => Object.fromEntries(yearsForecast.map((year, index) => [year, values[index]]));

export const demoAssumptions: Assumptions = {
  companyName: "示例城商行",
  scenarioName: "A场景5000亿规模",
  startYear: 2025,
  endYear: 2029,
  baseYear: 2024,
  currencyUnit: "亿元",
  modelVersion: "Pro v1.0",
  totalAssetsBase: 3670.35,
  loanBalanceBase: 2112.56,
  depositBalanceBase: 2721.11,
  operatingIncomeBase: 78.35,
  netProfitBase: 16.2,
  equityBase: 261.79,
  totalAssetsByYear: mapAll([3670.35, 4062, 4500, 5000, 5398, 5779]),
  loanBalanceByYear: mapAll([2112.56, 2349.04, 2560, 2810, 3020, 3230]),
  depositBalanceByYear: mapAll([2721.11, 3113.11, 3500, 3865, 4180, 4495]),
  earningAssetsByYear: mapAll([3180, 3540, 3920, 4350, 4710, 5060]),
  interestBearingLiabilitiesByYear: mapAll([2530, 2895, 3260, 3595, 3890, 4180]),
  equityByYear: mapAll([261.79, 279.57, 299.12, 320.63, 344.29, 370.33]),
  riskWeightedAssetsByYear: mapAll([2058.02, 2250.6, 2468.5, 2725, 2970, 3205]),
  totalAssetsGrowthByYear: { "2025E": pct(10.67), "2026E": pct(10.78), "2027E": pct(11.11), "2028E": pct(7.96), "2029E": pct(7.06) },
  loanGrowthByYear: { "2025E": pct(11.2), "2026E": pct(9.0), "2027E": pct(9.77), "2028E": pct(7.47), "2029E": pct(6.95) },
  depositGrowthByYear: { "2025E": pct(14.4), "2026E": pct(12.45), "2027E": pct(10.43), "2028E": pct(8.15), "2029E": pct(7.53) },
  operatingIncomeGrowthByYear: { "2025E": pct(10), "2026E": pct(10), "2027E": pct(10.4), "2028E": pct(9.2), "2029E": pct(8.3) },
  netProfitGrowthByYear: mapForecast([pct(9.8), pct(10), pct(10), pct(10), pct(10)]),
  riskWeightedAssetsGrowthByYear: mapForecast([pct(9.36), pct(9.68), pct(10.39), pct(8.99), pct(7.91)]),
  earningAssetYieldByYear: mapForecast([pct(3.72), pct(3.68), pct(3.62), pct(3.56), pct(3.52)]),
  interestBearingLiabilityCostByYear: mapForecast([pct(2.08), pct(2.05), pct(2.02), pct(1.98), pct(1.95)]),
  netInterestMarginByYear: mapForecast([pct(1.62), pct(1.60), pct(1.58), pct(1.56), pct(1.55)]),
  loanYieldByYear: mapForecast([pct(4.38), pct(4.32), pct(4.26), pct(4.20), pct(4.15)]),
  depositCostRateByYear: mapForecast([pct(1.84), pct(1.80), pct(1.76), pct(1.72), pct(1.68)]),
  feeCommissionRateByYear: mapForecast([pct(0.36), pct(0.36), pct(0.37), pct(0.37), pct(0.38)]),
  interestIncomeByYear: mapAll([118.6, 125.01, 137.25, 149.68, 161.26, 171.95]),
  interestExpenseByYear: mapAll([61.4, 67.49, 72.1, 77.04, 81.84, 87.11]),
  netInterestIncomeByYear: mapAll([57.2, 57.52, 65.15, 72.64, 79.42, 84.84]),
  feeCommissionNetIncomeByYear: mapAll([9.4, 10.2, 11.4, 12.6, 13.9, 15.4]),
  otherNonInterestIncomeByYear: mapAll([11.75, 18.47, 18.72, 21.49, 24.59, 28.28]),
  operatingIncomeByYear: mapAll([78.35, 86.19, 95.27, 106.73, 117.91, 128.52]),
  operatingExpenseByYear: mapAll([28.24, 30.23, 32.45, 35.1, 37.8, 40.31]),
  businessAndAdminExpenseByYear: mapAll([27.47, 27.32, 30.61, 33.86, 36.7, 39.95]),
  creditImpairmentLossByYear: mapAll([8.4, 27.32, 30.61, 33.86, 36.7, 39.95]),
  preProvisionProfitByYear: mapAll([50.11, 55.96, 62.82, 71.63, 80.11, 88.21]),
  profitBeforeTaxByYear: mapAll([21.6, 23.7, 26.07, 28.68, 31.54, 34.72]),
  incomeTaxByYear: mapAll([5.4, 5.92, 6.52, 7.17, 7.88, 8.68]),
  netProfitByYear: mapAll([16.2, 17.78, 19.55, 21.51, 23.66, 26.04]),
  costIncomeRatioByYear: { "2025E": pct(35.07), "2026E": pct(34.06), "2027E": pct(32.89), "2028E": pct(32.06), "2029E": pct(31.36) },
  nplRatioByYear: { "2024A": pct(1.65), "2025E": pct(1.6), "2026E": pct(1.55), "2027E": pct(1.5), "2028E": pct(1.45), "2029E": pct(1.4) },
  nplBalanceByYear: mapAll([34.86, 37.58, 39.68, 42.15, 43.79, 45.22]),
  specialMentionLoanRatioByYear: mapAll([pct(2.2), pct(2.1), pct(2.0), pct(1.9), pct(1.85), pct(1.8)]),
  overdueLoanRatioByYear: mapAll([pct(1.9), pct(1.8), pct(1.72), pct(1.65), pct(1.58), pct(1.5)]),
  provisionCoverageRatioByYear: { "2024A": 1.82, "2025E": 1.88, "2026E": 2.02, "2027E": 2.25, "2028E": 2.56, "2029E": 2.96 },
  loanProvisionRatioByYear: mapAll([pct(3.0), pct(3.01), pct(3.13), pct(3.38), pct(3.71), pct(4.14)]),
  creditCostRatioByYear: mapAll([pct(0.42), pct(1.21), pct(1.25), pct(1.25), pct(1.25), pct(1.25)]),
  provisionBalanceByYear: mapAll([63.45, 70.63, 80.17, 94.84, 112.11, 133.86]),
  provisionExpenseByYear: mapAll([8.4, 27.32, 30.61, 33.86, 36.7, 39.95]),
  incomeTaxRateByYear: { "2025E": pct(25), "2026E": pct(25), "2027E": pct(25), "2028E": pct(25), "2029E": pct(25) },
  coreTier1CapitalByYear: mapAll([173.0, 189.94, 201.72, 244.43, 263.44, 284.6]),
  tier1CapitalByYear: mapAll([214.9, 234.95, 246.85, 289.76, 312.84, 336.53]),
  netCapitalByYear: mapAll([263.1, 287.62, 302.43, 347.71, 388.48, 413.17]),
  coreTier1CapitalRatioByYear: { "2024A": pct(8.4), "2025E": pct(8.44), "2026E": pct(8.17), "2027E": pct(8.97), "2028E": pct(8.87), "2029E": pct(8.88) },
  tier1CapitalRatioByYear: { "2024A": pct(10.44), "2025E": pct(10.44), "2026E": pct(10.0), "2027E": pct(10.62), "2028E": pct(10.4), "2029E": pct(10.31) },
  capitalAdequacyRatioByYear: { "2024A": pct(12.78), "2025E": pct(12.78), "2026E": pct(12.25), "2027E": pct(12.76), "2028E": pct(13.08), "2029E": pct(12.89) },
  targetCapitalAdequacyRatioByYear: mapAll([pct(11.5), pct(11.5), pct(11.5), pct(11.5), pct(11.5), pct(11.5)]),
  targetCoreTier1RatioByYear: mapAll([pct(8.5), pct(8.5), pct(8.5), pct(8.5), pct(8.5), pct(8.5)]),
  corporateBankingRevenueByYear: mapAll([72.98, 94.67, 106.73, 114.57, 124.1, 134.58]),
  corporateBankingNetProfitByYear: mapAll([8.04, 8.66, 9.67, 10.25, 10.91, 11.58]),
  financialMarketRevenueByYear: mapAll([32.71, 39.53, 43.09, 46.19, 50.5, 56.1]),
  financialMarketNetProfitByYear: mapAll([9.93, 9.93, 10.85, 10.85, 11.94, 14.32]),
  retailBankingRevenueByYear: mapAll([18.73, 18.73, 17.76, 19.44, 21.42, 23.49]),
  retailBankingNetProfitByYear: mapAll([1.2, 1.2, 1.5, 2.41, 3.05, 3.78]),
  loanBusinessScaleByYear: mapAll([2112.56, 2349.04, 2560, 2810, 3020, 3230]),
  depositBusinessScaleByYear: mapAll([2721.11, 3113.11, 3500, 3865, 4180, 4495]),
  bondInvestmentScaleByYear: mapAll([660, 731, 810, 900, 972, 1040]),
  microLoanScaleByYear: mapAll([300, 341, 381, 417, 441, 493]),
  inclusiveLoanScaleByYear: mapAll([210, 240, 280, 322, 367, 412])
};

function makeScenario(id: string, name: string, type: "base" | "upside" | "downside" | "custom", assumptions: Assumptions) {
  const forecastResult = runForecastEngine(assumptions);
  return {
    id,
    projectId: "demo-bank-project",
    name,
    type,
    assumptions,
    forecastResult,
    analysisReport: generateAnalysisReport(forecastResult, assumptions)
  };
}

export const demoProject: Project = {
  id: "demo-bank-project",
  name: "银行经营预测与监管指标分析 Demo",
  companyName: demoAssumptions.companyName,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  scenarios: [
    makeScenario("scenario-a-5000", demoAssumptions.scenarioName, "base", demoAssumptions),
    makeScenario("scenario-upside", "Upside Case", "upside", cloneScenarioAssumptions(demoAssumptions, "Upside Case", 0.015)),
    makeScenario("scenario-downside", "Downside Case", "downside", cloneScenarioAssumptions(demoAssumptions, "Downside Case", -0.02)),
    makeScenario("scenario-custom", "自定义情景", "custom", cloneScenarioAssumptions(demoAssumptions, "自定义情景", 0))
  ]
};
