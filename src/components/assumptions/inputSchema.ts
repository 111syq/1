import { Assumptions, ValueType } from "@/types/finance";

export type InputModuleKey = "base" | "scale" | "growth" | "yield" | "profit" | "risk" | "capital" | "business";

export interface InputMetricDefinition {
  field: keyof Assumptions;
  label: string;
  type: ValueType;
  years: "all" | "forecast" | "single";
  description: string;
  formula?: string;
}

export const inputModules: Array<{ key: InputModuleKey; label: string; tone: string; metrics: InputMetricDefinition[] }> = [
  {
    key: "base",
    label: "基础信息",
    tone: "bg-slate-100",
    metrics: [
      { field: "companyName", label: "公司名称", type: "text", years: "single", description: "预测主体名称。" },
      { field: "scenarioName", label: "情景名称", type: "text", years: "single", description: "当前预测情景名称。" },
      { field: "baseYear", label: "基准年份", type: "select", years: "single", description: "历史基准年份。" },
      { field: "startYear", label: "预测起始年", type: "select", years: "single", description: "预测区间起始年份。" },
      { field: "endYear", label: "预测结束年", type: "select", years: "single", description: "预测区间结束年份。" },
      { field: "currencyUnit", label: "货币单位", type: "select", years: "single", description: "模型金额展示单位。" },
      { field: "modelVersion", label: "模型版本", type: "text", years: "single", description: "用于报告封面和模型治理。" }
    ]
  },
  {
    key: "scale",
    label: "规模假设",
    tone: "bg-emerald-50",
    metrics: [
      { field: "totalAssetsByYear", label: "总资产", type: "amount", years: "all", description: "期末资产总额。", formula: "历史/直接输入；未输入时按上一年 × (1+总资产增速)" },
      { field: "loanBalanceByYear", label: "贷款余额", type: "amount", years: "all", description: "各项贷款期末余额。" },
      { field: "depositBalanceByYear", label: "存款余额", type: "amount", years: "all", description: "各项存款期末余额。" },
      { field: "earningAssetsByYear", label: "生息资产", type: "amount", years: "all", description: "能够产生利息收入的资产。" },
      { field: "interestBearingLiabilitiesByYear", label: "付息负债", type: "amount", years: "all", description: "需要支付利息的负债。" },
      { field: "equityByYear", label: "所有者权益", type: "amount", years: "all", description: "期末所有者权益。" },
      { field: "riskWeightedAssetsByYear", label: "风险加权资产", type: "amount", years: "all", description: "资本充足率计算分母。" }
    ]
  },
  {
    key: "growth",
    label: "增长假设",
    tone: "bg-cyan-50",
    metrics: [
      { field: "totalAssetsGrowthByYear", label: "总资产增速", type: "percent", years: "forecast", description: "总资产同比增长率。" },
      { field: "loanGrowthByYear", label: "贷款增速", type: "percent", years: "forecast", description: "贷款余额同比增长率。" },
      { field: "depositGrowthByYear", label: "存款增速", type: "percent", years: "forecast", description: "存款余额同比增长率。" },
      { field: "operatingIncomeGrowthByYear", label: "营业收入增速", type: "percent", years: "forecast", description: "营业收入同比增长率。" },
      { field: "netProfitGrowthByYear", label: "净利润增速", type: "percent", years: "forecast", description: "可选的净利润目标增速。" },
      { field: "riskWeightedAssetsGrowthByYear", label: "风险加权资产增速", type: "percent", years: "forecast", description: "RWA 同比增长率。" }
    ]
  },
  {
    key: "yield",
    label: "收益率假设",
    tone: "bg-sky-50",
    metrics: [
      { field: "earningAssetYieldByYear", label: "生息资产收益率", type: "percent", years: "forecast", description: "利息收入 / 平均生息资产。" },
      { field: "interestBearingLiabilityCostByYear", label: "付息负债成本率", type: "percent", years: "forecast", description: "利息支出 / 平均付息负债。" },
      { field: "netInterestMarginByYear", label: "净息差 NIM", type: "percent", years: "forecast", description: "利息净收入 / 平均生息资产。" },
      { field: "loanYieldByYear", label: "贷款收益率", type: "percent", years: "forecast", description: "贷款业务综合收益率。" },
      { field: "depositCostRateByYear", label: "存款付息率", type: "percent", years: "forecast", description: "存款资金成本率。" },
      { field: "feeCommissionRateByYear", label: "手续费及佣金收入率", type: "percent", years: "forecast", description: "手续费净收入与业务规模的比例。" }
    ]
  },
  {
    key: "profit",
    label: "收入利润假设",
    tone: "bg-purple-50",
    metrics: [
      { field: "interestIncomeByYear", label: "利息收入", type: "amount", years: "all", description: "生息资产产生的利息收入。" },
      { field: "interestExpenseByYear", label: "利息支出", type: "amount", years: "all", description: "付息负债产生的利息支出。" },
      { field: "netInterestIncomeByYear", label: "利息净收入", type: "amount", years: "all", description: "利息收入减利息支出。" },
      { field: "feeCommissionNetIncomeByYear", label: "手续费及佣金净收入", type: "amount", years: "all", description: "手续费及佣金收入扣除相关支出。" },
      { field: "otherNonInterestIncomeByYear", label: "其他非息收入", type: "amount", years: "all", description: "除利息和手续费外的其他收入。" },
      { field: "operatingIncomeByYear", label: "营业收入", type: "amount", years: "all", description: "利息净收入、手续费净收入和其他非息收入之和。" },
      { field: "operatingExpenseByYear", label: "营业支出", type: "amount", years: "all", description: "根据成本收入比或直接输入。" },
      { field: "businessAndAdminExpenseByYear", label: "业务及管理费", type: "amount", years: "all", description: "人员、科技、渠道及管理费用。" },
      { field: "creditImpairmentLossByYear", label: "信用减值损失", type: "amount", years: "all", description: "信用风险相关减值损失。" },
      { field: "preProvisionProfitByYear", label: "拨备前利润", type: "amount", years: "all", description: "营业收入减营业支出。" },
      { field: "profitBeforeTaxByYear", label: "税前利润", type: "amount", years: "all", description: "拨备前利润减拨备支出。" },
      { field: "incomeTaxByYear", label: "所得税", type: "amount", years: "all", description: "税前利润乘所得税率。" },
      { field: "netProfitByYear", label: "净利润", type: "amount", years: "all", description: "税前利润减所得税。" }
    ]
  },
  {
    key: "risk",
    label: "风险拨备假设",
    tone: "bg-rose-50",
    metrics: [
      { field: "nplRatioByYear", label: "不良贷款率", type: "percent", years: "all", description: "不良贷款余额 / 贷款余额。" },
      { field: "nplBalanceByYear", label: "不良贷款余额", type: "amount", years: "all", description: "贷款余额乘不良贷款率。" },
      { field: "specialMentionLoanRatioByYear", label: "关注类贷款占比", type: "percent", years: "all", description: "关注类贷款占总贷款比例。" },
      { field: "overdueLoanRatioByYear", label: "逾期贷款率", type: "percent", years: "all", description: "逾期贷款占总贷款比例。" },
      { field: "provisionCoverageRatioByYear", label: "拨备覆盖率", type: "percent", years: "all", description: "拨备余额 / 不良贷款余额。" },
      { field: "loanProvisionRatioByYear", label: "贷款拨备率", type: "percent", years: "all", description: "拨备余额 / 贷款余额。" },
      { field: "creditCostRatioByYear", label: "信用成本率", type: "percent", years: "all", description: "拨备支出 / 平均贷款余额。" },
      { field: "provisionBalanceByYear", label: "拨备余额", type: "amount", years: "all", description: "不良贷款余额乘拨备覆盖率。" },
      { field: "provisionExpenseByYear", label: "拨备支出", type: "amount", years: "all", description: "当期拨备余额较上期增加额，不低于零。" }
    ]
  },
  {
    key: "capital",
    label: "资本假设",
    tone: "bg-slate-100",
    metrics: [
      { field: "coreTier1CapitalByYear", label: "核心一级资本净额", type: "amount", years: "all", description: "核心一级资本充足率计算分子。" },
      { field: "tier1CapitalByYear", label: "一级资本净额", type: "amount", years: "all", description: "一级资本充足率计算分子。" },
      { field: "netCapitalByYear", label: "资本净额", type: "amount", years: "all", description: "资本充足率计算分子。" },
      { field: "riskWeightedAssetsByYear", label: "风险加权资产", type: "amount", years: "all", description: "资本充足率计算分母。" },
      { field: "coreTier1CapitalRatioByYear", label: "核心一级资本充足率", type: "percent", years: "all", description: "核心一级资本净额 / RWA。" },
      { field: "tier1CapitalRatioByYear", label: "一级资本充足率", type: "percent", years: "all", description: "一级资本净额 / RWA。" },
      { field: "capitalAdequacyRatioByYear", label: "资本充足率", type: "percent", years: "all", description: "资本净额 / RWA。" },
      { field: "targetCapitalAdequacyRatioByYear", label: "资本充足率监管红线", type: "percent", years: "all", description: "管理目标或监管红线加 buffer。" },
      { field: "targetCoreTier1RatioByYear", label: "核心一级资本目标", type: "percent", years: "all", description: "核心一级资本管理目标。" }
    ]
  },
  {
    key: "business",
    label: "业务条线假设",
    tone: "bg-amber-50",
    metrics: [
      { field: "corporateBankingRevenueByYear", label: "公司金融业务收入", type: "amount", years: "all", description: "公司金融条线营业收入。" },
      { field: "corporateBankingNetProfitByYear", label: "公司金融净利润", type: "amount", years: "all", description: "公司金融条线净利润。" },
      { field: "financialMarketRevenueByYear", label: "金融市场业务收入", type: "amount", years: "all", description: "金融市场条线营业收入。" },
      { field: "financialMarketNetProfitByYear", label: "金融市场净利润", type: "amount", years: "all", description: "金融市场条线净利润。" },
      { field: "retailBankingRevenueByYear", label: "零售业务收入", type: "amount", years: "all", description: "零售条线营业收入。" },
      { field: "retailBankingNetProfitByYear", label: "零售业务净利润", type: "amount", years: "all", description: "零售条线净利润。" },
      { field: "loanBusinessScaleByYear", label: "贷款业务规模", type: "amount", years: "all", description: "贷款业务总规模。" },
      { field: "depositBusinessScaleByYear", label: "存款业务规模", type: "amount", years: "all", description: "存款业务总规模。" },
      { field: "bondInvestmentScaleByYear", label: "债券投资规模", type: "amount", years: "all", description: "债券投资期末规模。" },
      { field: "microLoanScaleByYear", label: "小微企业贷款规模", type: "amount", years: "all", description: "小微企业贷款余额。" },
      { field: "inclusiveLoanScaleByYear", label: "普惠贷款规模", type: "amount", years: "all", description: "普惠型贷款余额。" }
    ]
  }
];
