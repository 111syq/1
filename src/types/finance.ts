export type ScenarioType = "base" | "upside" | "downside" | "custom";
export type ValueType = "amount" | "percent" | "text" | "select";
export type RiskSeverity = "green" | "yellow" | "red";

export interface Project {
  id: string;
  name: string;
  companyName: string;
  createdAt: string;
  updatedAt: string;
  scenarios: Scenario[];
}

export interface Scenario {
  id: string;
  projectId: string;
  name: string;
  type: ScenarioType;
  assumptions: Assumptions;
  forecastResult: ForecastResult | null;
  analysisReport: AnalysisReport | null;
}

export interface Assumptions {
  companyName: string;
  scenarioName: string;
  startYear: number;
  endYear: number;
  baseYear: number;
  currencyUnit?: string;
  modelVersion?: string;
  totalAssetsBase: number;
  loanBalanceBase: number;
  depositBalanceBase: number;
  operatingIncomeBase: number;
  netProfitBase: number;
  equityBase: number;
  totalAssetsByYear?: Record<string, number>;
  loanBalanceByYear?: Record<string, number>;
  depositBalanceByYear?: Record<string, number>;
  earningAssetsByYear?: Record<string, number>;
  interestBearingLiabilitiesByYear?: Record<string, number>;
  equityByYear?: Record<string, number>;
  riskWeightedAssetsByYear?: Record<string, number>;
  totalAssetsGrowthByYear: Record<string, number>;
  loanGrowthByYear: Record<string, number>;
  depositGrowthByYear: Record<string, number>;
  operatingIncomeGrowthByYear: Record<string, number>;
  netProfitGrowthByYear?: Record<string, number>;
  riskWeightedAssetsGrowthByYear?: Record<string, number>;
  earningAssetYieldByYear?: Record<string, number>;
  interestBearingLiabilityCostByYear?: Record<string, number>;
  netInterestMarginByYear?: Record<string, number>;
  loanYieldByYear?: Record<string, number>;
  depositCostRateByYear?: Record<string, number>;
  feeCommissionRateByYear?: Record<string, number>;
  interestIncomeByYear?: Record<string, number>;
  interestExpenseByYear?: Record<string, number>;
  netInterestIncomeByYear?: Record<string, number>;
  feeCommissionNetIncomeByYear?: Record<string, number>;
  otherNonInterestIncomeByYear?: Record<string, number>;
  operatingIncomeByYear?: Record<string, number>;
  operatingExpenseByYear?: Record<string, number>;
  businessAndAdminExpenseByYear?: Record<string, number>;
  creditImpairmentLossByYear?: Record<string, number>;
  preProvisionProfitByYear?: Record<string, number>;
  profitBeforeTaxByYear?: Record<string, number>;
  incomeTaxByYear?: Record<string, number>;
  netProfitByYear?: Record<string, number>;
  costIncomeRatioByYear: Record<string, number>;
  nplRatioByYear: Record<string, number>;
  nplBalanceByYear?: Record<string, number>;
  specialMentionLoanRatioByYear?: Record<string, number>;
  overdueLoanRatioByYear?: Record<string, number>;
  provisionCoverageRatioByYear: Record<string, number>;
  loanProvisionRatioByYear?: Record<string, number>;
  creditCostRatioByYear?: Record<string, number>;
  provisionBalanceByYear?: Record<string, number>;
  provisionExpenseByYear?: Record<string, number>;
  incomeTaxRateByYear: Record<string, number>;
  coreTier1CapitalByYear?: Record<string, number>;
  tier1CapitalByYear?: Record<string, number>;
  netCapitalByYear?: Record<string, number>;
  coreTier1CapitalRatioByYear: Record<string, number>;
  tier1CapitalRatioByYear?: Record<string, number>;
  capitalAdequacyRatioByYear: Record<string, number>;
  targetCapitalAdequacyRatioByYear?: Record<string, number>;
  targetCoreTier1RatioByYear?: Record<string, number>;
  corporateBankingRevenueByYear?: Record<string, number>;
  corporateBankingNetProfitByYear?: Record<string, number>;
  financialMarketRevenueByYear?: Record<string, number>;
  financialMarketNetProfitByYear?: Record<string, number>;
  retailBankingRevenueByYear?: Record<string, number>;
  retailBankingNetProfitByYear?: Record<string, number>;
  loanBusinessScaleByYear?: Record<string, number>;
  depositBusinessScaleByYear?: Record<string, number>;
  bondInvestmentScaleByYear?: Record<string, number>;
  microLoanScaleByYear?: Record<string, number>;
  inclusiveLoanScaleByYear?: Record<string, number>;
}

export interface ForecastResult {
  years: string[];
  allYears: string[];
  totalAssets: Record<string, number>;
  loanBalance: Record<string, number>;
  depositBalance: Record<string, number>;
  earningAssets: Record<string, number>;
  interestBearingLiabilities: Record<string, number>;
  riskWeightedAssets: Record<string, number>;
  interestIncome: Record<string, number>;
  interestExpense: Record<string, number>;
  netInterestIncome: Record<string, number>;
  feeCommissionNetIncome: Record<string, number>;
  otherNonInterestIncome: Record<string, number>;
  operatingIncome: Record<string, number>;
  operatingExpense: Record<string, number>;
  businessAndAdminExpense: Record<string, number>;
  creditImpairmentLoss: Record<string, number>;
  preProvisionProfit: Record<string, number>;
  nplBalance: Record<string, number>;
  specialMentionLoanRatio: Record<string, number>;
  overdueLoanRatio: Record<string, number>;
  provisionBalance: Record<string, number>;
  provisionExpense: Record<string, number>;
  loanProvisionRatio: Record<string, number>;
  creditCostRatio: Record<string, number>;
  profitBeforeTax: Record<string, number>;
  incomeTax: Record<string, number>;
  netProfit: Record<string, number>;
  equity: Record<string, number>;
  roa: Record<string, number>;
  roe: Record<string, number>;
  costIncomeRatioActual: Record<string, number>;
  loanToDepositRatio: Record<string, number>;
  earningAssetYield: Record<string, number>;
  interestBearingLiabilityCost: Record<string, number>;
  netInterestMargin: Record<string, number>;
  loanYield: Record<string, number>;
  depositCostRate: Record<string, number>;
  nplRatio: Record<string, number>;
  provisionCoverageRatio: Record<string, number>;
  coreTier1Capital: Record<string, number>;
  tier1Capital: Record<string, number>;
  netCapital: Record<string, number>;
  coreTier1CapitalRatio: Record<string, number>;
  tier1CapitalRatio: Record<string, number>;
  capitalAdequacyRatio: Record<string, number>;
  targetCapitalAdequacyRatio: Record<string, number>;
  targetCoreTier1Ratio: Record<string, number>;
  capitalGap: Record<string, number>;
  coreTier1CapitalGap: Record<string, number>;
  corporateBankingRevenue: Record<string, number>;
  corporateBankingNetProfit: Record<string, number>;
  financialMarketRevenue: Record<string, number>;
  financialMarketNetProfit: Record<string, number>;
  retailBankingRevenue: Record<string, number>;
  retailBankingNetProfit: Record<string, number>;
  loanBusinessScale: Record<string, number>;
  depositBusinessScale: Record<string, number>;
  bondInvestmentScale: Record<string, number>;
  microLoanScale: Record<string, number>;
  inclusiveLoanScale: Record<string, number>;
}

export interface RiskAlert {
  riskId: string;
  severity: RiskSeverity;
  title: string;
  description: string;
  affectedMetric: string;
  year: string;
  triggerValue: number;
  threshold: number;
  managementImplication: string;
  recommendedAction: string;
}

export interface AuditResult {
  score: number;
  modelType: string;
  matchedSignals: string[];
  missingMetrics: string[];
  calibrationSuggestions: string[];
}

export interface ManagementReport extends AnalysisReport {
  markdown: string;
  auditTrail: string[];
}

export interface BaseInfo {
  companyName: string;
  scenarioName: string;
  baseYear: number;
  startYear: number;
  endYear: number;
  currencyUnit: string;
  modelVersion: string;
}

export interface BalanceSheetMetrics {
  totalAssets: Record<string, number>;
  loanBalance: Record<string, number>;
  depositBalance: Record<string, number>;
  earningAssets: Record<string, number>;
  interestBearingLiabilities: Record<string, number>;
  equity: Record<string, number>;
  riskWeightedAssets: Record<string, number>;
}

export interface ProfitabilityMetrics {
  operatingIncome: Record<string, number>;
  operatingExpense: Record<string, number>;
  preProvisionProfit: Record<string, number>;
  netProfit: Record<string, number>;
  roa: Record<string, number>;
  roe: Record<string, number>;
}

export interface RiskMetrics {
  nplRatio: Record<string, number>;
  nplBalance: Record<string, number>;
  provisionCoverageRatio: Record<string, number>;
  creditCostRatio: Record<string, number>;
}

export interface CapitalMetrics {
  coreTier1CapitalRatio: Record<string, number>;
  tier1CapitalRatio: Record<string, number>;
  capitalAdequacyRatio: Record<string, number>;
  capitalGap: Record<string, number>;
}

export interface BusinessLineMetrics {
  corporateBankingRevenue: Record<string, number>;
  financialMarketRevenue: Record<string, number>;
  retailBankingRevenue: Record<string, number>;
  corporateBankingNetProfit: Record<string, number>;
  financialMarketNetProfit: Record<string, number>;
  retailBankingNetProfit: Record<string, number>;
}

export interface AnalysisReport {
  executiveSummary: string;
  scaleAnalysis: string;
  profitabilityAnalysis: string;
  assetQualityAnalysis: string;
  capitalAnalysis: string;
  scenarioAnalysis: string;
  riskWarnings: string[];
  managementQuestions: string[];
  generatedAt: string;
}

export interface ValidationIssue {
  field: string;
  year?: string;
  level: "error" | "warning";
  message: string;
}

export interface HealthScore {
  total: number;
  level: "优秀" | "良好" | "中性" | "承压" | "高风险";
  dimensions: Array<{ name: string; score: number; max: number; explanation: string }>;
}
