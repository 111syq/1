export const metricDictionary: Record<string, string> = {
  "总资产": "totalAssets",
  "资产总额": "totalAssets",
  "贷款总额": "loanBalance",
  "贷款余额": "loanBalance",
  "各项贷款": "loanBalance",
  "存款总额": "depositBalance",
  "存款余额": "depositBalance",
  "各项存款": "depositBalance",
  "营业收入": "operatingIncome",
  "营业净收入": "operatingIncome",
  "营业支出": "operatingExpense",
  "净利润": "netProfit",
  "不良贷款率": "nplRatio",
  "不良贷款余额": "nplBalance",
  "拨备覆盖率": "provisionCoverageRatio",
  "成本收入比": "costIncomeRatio",
  "资产利润率ROA": "roa",
  "ROA": "roa",
  "资本利润率ROE": "roe",
  "ROE": "roe",
  "核心一级资本充足率": "coreTier1CapitalRatio",
  "资本充足率": "capitalAdequacyRatio",
  "公司金融": "corporateBanking",
  "金融市场": "financialMarket",
  "零售业务": "retailBanking"
};

export const bankMetricKeywords = Object.keys(metricDictionary);

export function mapMetricName(input: string): string | null {
  const normalized = input.replace(/\s/g, "");
  const exact = metricDictionary[normalized] ?? metricDictionary[input.trim()];
  if (exact) return exact;
  const found = bankMetricKeywords.find((key) => normalized.includes(key.replace(/\s/g, "")));
  return found ? metricDictionary[found] : null;
}
