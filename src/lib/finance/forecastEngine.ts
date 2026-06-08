import { Assumptions, ForecastResult } from "@/types/finance";
import { average, divide, round2, safeNumber } from "./formatters";

function forecastYears(start: number, end: number): string[] {
  const years: string[] = [];
  for (let y = start; y <= end; y += 1) years.push(`${y}E`);
  return years;
}

function allYears(assumptions: Assumptions): string[] {
  return [`${assumptions.baseYear}A`, ...forecastYears(assumptions.startYear, assumptions.endYear)];
}

function get(map: Record<string, number> | undefined, year: string, fallback = 0): number {
  return safeNumber(map?.[year], fallback);
}

function previousYearLabel(year: string, assumptions: Assumptions): string {
  const numeric = Number(year.slice(0, 4));
  return numeric - 1 === assumptions.baseYear ? `${assumptions.baseYear}A` : `${numeric - 1}E`;
}

function emptyResult(years: string[], yearSeries: string[]): ForecastResult {
  return {
    years,
    allYears: yearSeries,
    totalAssets: {},
    loanBalance: {},
    depositBalance: {},
    earningAssets: {},
    interestBearingLiabilities: {},
    riskWeightedAssets: {},
    interestIncome: {},
    interestExpense: {},
    netInterestIncome: {},
    feeCommissionNetIncome: {},
    otherNonInterestIncome: {},
    operatingIncome: {},
    operatingExpense: {},
    businessAndAdminExpense: {},
    creditImpairmentLoss: {},
    preProvisionProfit: {},
    nplBalance: {},
    specialMentionLoanRatio: {},
    overdueLoanRatio: {},
    provisionBalance: {},
    provisionExpense: {},
    loanProvisionRatio: {},
    creditCostRatio: {},
    profitBeforeTax: {},
    incomeTax: {},
    netProfit: {},
    equity: {},
    roa: {},
    roe: {},
    costIncomeRatioActual: {},
    loanToDepositRatio: {},
    earningAssetYield: {},
    interestBearingLiabilityCost: {},
    netInterestMargin: {},
    loanYield: {},
    depositCostRate: {},
    nplRatio: {},
    provisionCoverageRatio: {},
    coreTier1Capital: {},
    tier1Capital: {},
    netCapital: {},
    coreTier1CapitalRatio: {},
    tier1CapitalRatio: {},
    capitalAdequacyRatio: {},
    targetCapitalAdequacyRatio: {},
    targetCoreTier1Ratio: {},
    capitalGap: {},
    coreTier1CapitalGap: {},
    corporateBankingRevenue: {},
    corporateBankingNetProfit: {},
    financialMarketRevenue: {},
    financialMarketNetProfit: {},
    retailBankingRevenue: {},
    retailBankingNetProfit: {},
    loanBusinessScale: {},
    depositBusinessScale: {},
    bondInvestmentScale: {},
    microLoanScale: {},
    inclusiveLoanScale: {}
  };
}

function putBase(result: ForecastResult, assumptions: Assumptions) {
  const base = `${assumptions.baseYear}A`;
  result.totalAssets[base] = round2(get(assumptions.totalAssetsByYear, base, assumptions.totalAssetsBase));
  result.loanBalance[base] = round2(get(assumptions.loanBalanceByYear, base, assumptions.loanBalanceBase));
  result.depositBalance[base] = round2(get(assumptions.depositBalanceByYear, base, assumptions.depositBalanceBase));
  result.earningAssets[base] = round2(get(assumptions.earningAssetsByYear, base, result.totalAssets[base] * 0.86));
  result.interestBearingLiabilities[base] = round2(get(assumptions.interestBearingLiabilitiesByYear, base, result.depositBalance[base] * 0.92));
  result.equity[base] = round2(get(assumptions.equityByYear, base, assumptions.equityBase));
  result.riskWeightedAssets[base] = round2(get(assumptions.riskWeightedAssetsByYear, base, result.totalAssets[base] * 0.62));
  result.interestIncome[base] = round2(get(assumptions.interestIncomeByYear, base, result.earningAssets[base] * 0.037));
  result.interestExpense[base] = round2(get(assumptions.interestExpenseByYear, base, result.interestBearingLiabilities[base] * 0.021));
  result.netInterestIncome[base] = round2(get(assumptions.netInterestIncomeByYear, base, result.interestIncome[base] - result.interestExpense[base]));
  result.feeCommissionNetIncome[base] = round2(get(assumptions.feeCommissionNetIncomeByYear, base, assumptions.operatingIncomeBase * 0.12));
  result.otherNonInterestIncome[base] = round2(get(assumptions.otherNonInterestIncomeByYear, base, assumptions.operatingIncomeBase - result.netInterestIncome[base] - result.feeCommissionNetIncome[base]));
  result.operatingIncome[base] = round2(get(assumptions.operatingIncomeByYear, base, assumptions.operatingIncomeBase));
  result.operatingExpense[base] = round2(get(assumptions.operatingExpenseByYear, base, result.operatingIncome[base] * 0.36));
  result.businessAndAdminExpense[base] = round2(get(assumptions.businessAndAdminExpenseByYear, base, result.operatingExpense[base] * 0.84));
  result.preProvisionProfit[base] = round2(get(assumptions.preProvisionProfitByYear, base, result.operatingIncome[base] - result.operatingExpense[base]));
  result.nplRatio[base] = get(assumptions.nplRatioByYear, base, 0.0165);
  result.nplBalance[base] = round2(get(assumptions.nplBalanceByYear, base, result.loanBalance[base] * result.nplRatio[base]));
  result.specialMentionLoanRatio[base] = get(assumptions.specialMentionLoanRatioByYear, base, 0.021);
  result.overdueLoanRatio[base] = get(assumptions.overdueLoanRatioByYear, base, 0.018);
  result.provisionCoverageRatio[base] = get(assumptions.provisionCoverageRatioByYear, base, 1.82);
  result.provisionBalance[base] = round2(get(assumptions.provisionBalanceByYear, base, result.nplBalance[base] * result.provisionCoverageRatio[base]));
  result.provisionExpense[base] = round2(get(assumptions.provisionExpenseByYear, base, 0));
  result.loanProvisionRatio[base] = divide(result.provisionBalance[base], result.loanBalance[base]);
  result.creditCostRatio[base] = get(assumptions.creditCostRatioByYear, base, divide(result.provisionExpense[base], result.loanBalance[base]));
  result.profitBeforeTax[base] = round2(get(assumptions.profitBeforeTaxByYear, base, result.preProvisionProfit[base] - result.provisionExpense[base]));
  result.incomeTax[base] = round2(get(assumptions.incomeTaxByYear, base, Math.max(result.profitBeforeTax[base] * 0.25, 0)));
  result.netProfit[base] = round2(get(assumptions.netProfitByYear, base, assumptions.netProfitBase));
  result.roa[base] = divide(result.netProfit[base], result.totalAssets[base]);
  result.roe[base] = divide(result.netProfit[base], result.equity[base]);
  result.costIncomeRatioActual[base] = divide(result.operatingExpense[base], result.operatingIncome[base]);
  result.loanToDepositRatio[base] = divide(result.loanBalance[base], result.depositBalance[base]);
  result.earningAssetYield[base] = divide(result.interestIncome[base], result.earningAssets[base]);
  result.interestBearingLiabilityCost[base] = divide(result.interestExpense[base], result.interestBearingLiabilities[base]);
  result.netInterestMargin[base] = divide(result.netInterestIncome[base], result.earningAssets[base]);
  result.loanYield[base] = get(assumptions.loanYieldByYear, base, 0.045);
  result.depositCostRate[base] = get(assumptions.depositCostRateByYear, base, 0.018);
  result.coreTier1Capital[base] = round2(get(assumptions.coreTier1CapitalByYear, base, result.riskWeightedAssets[base] * 0.084));
  result.tier1Capital[base] = round2(get(assumptions.tier1CapitalByYear, base, result.riskWeightedAssets[base] * 0.104));
  result.netCapital[base] = round2(get(assumptions.netCapitalByYear, base, result.riskWeightedAssets[base] * 0.128));
  result.coreTier1CapitalRatio[base] = get(assumptions.coreTier1CapitalRatioByYear, base, divide(result.coreTier1Capital[base], result.riskWeightedAssets[base]));
  result.tier1CapitalRatio[base] = get(assumptions.tier1CapitalRatioByYear, base, divide(result.tier1Capital[base], result.riskWeightedAssets[base]));
  result.capitalAdequacyRatio[base] = get(assumptions.capitalAdequacyRatioByYear, base, divide(result.netCapital[base], result.riskWeightedAssets[base]));
  result.targetCapitalAdequacyRatio[base] = get(assumptions.targetCapitalAdequacyRatioByYear, base, 0.115);
  result.targetCoreTier1Ratio[base] = get(assumptions.targetCoreTier1RatioByYear, base, 0.085);
  result.capitalGap[base] = round2(Math.max(result.targetCapitalAdequacyRatio[base] * result.riskWeightedAssets[base] - result.netCapital[base], 0));
  result.coreTier1CapitalGap[base] = round2(Math.max(result.targetCoreTier1Ratio[base] * result.riskWeightedAssets[base] - result.coreTier1Capital[base], 0));
  result.corporateBankingRevenue[base] = round2(get(assumptions.corporateBankingRevenueByYear, base, result.operatingIncome[base] * 0.42));
  result.financialMarketRevenue[base] = round2(get(assumptions.financialMarketRevenueByYear, base, result.operatingIncome[base] * 0.26));
  result.retailBankingRevenue[base] = round2(get(assumptions.retailBankingRevenueByYear, base, result.operatingIncome[base] * 0.32));
  result.corporateBankingNetProfit[base] = round2(get(assumptions.corporateBankingNetProfitByYear, base, result.netProfit[base] * 0.38));
  result.financialMarketNetProfit[base] = round2(get(assumptions.financialMarketNetProfitByYear, base, result.netProfit[base] * 0.28));
  result.retailBankingNetProfit[base] = round2(get(assumptions.retailBankingNetProfitByYear, base, result.netProfit[base] * 0.34));
  result.loanBusinessScale[base] = round2(get(assumptions.loanBusinessScaleByYear, base, result.loanBalance[base]));
  result.depositBusinessScale[base] = round2(get(assumptions.depositBusinessScaleByYear, base, result.depositBalance[base]));
  result.bondInvestmentScale[base] = round2(get(assumptions.bondInvestmentScaleByYear, base, result.totalAssets[base] * 0.18));
  result.microLoanScale[base] = round2(get(assumptions.microLoanScaleByYear, base, result.loanBalance[base] * 0.14));
  result.inclusiveLoanScale[base] = round2(get(assumptions.inclusiveLoanScaleByYear, base, result.loanBalance[base] * 0.11));
}

export function runForecastEngine(assumptions: Assumptions): ForecastResult {
  const years = forecastYears(assumptions.startYear, assumptions.endYear);
  const yearSeries = allYears(assumptions);
  const result = emptyResult(years, yearSeries);
  putBase(result, assumptions);

  for (const year of years) {
    const prev = previousYearLabel(year, assumptions);
    const totalAssets = get(assumptions.totalAssetsByYear, year, result.totalAssets[prev] * (1 + get(assumptions.totalAssetsGrowthByYear, year)));
    const loanBalance = get(assumptions.loanBalanceByYear, year, result.loanBalance[prev] * (1 + get(assumptions.loanGrowthByYear, year)));
    const depositBalance = get(assumptions.depositBalanceByYear, year, result.depositBalance[prev] * (1 + get(assumptions.depositGrowthByYear, year)));
    const earningAssets = get(assumptions.earningAssetsByYear, year, totalAssets * 0.86);
    const interestBearingLiabilities = get(assumptions.interestBearingLiabilitiesByYear, year, depositBalance * 0.93);
    const riskWeightedAssets = get(assumptions.riskWeightedAssetsByYear, year, result.riskWeightedAssets[prev] * (1 + get(assumptions.riskWeightedAssetsGrowthByYear, year, get(assumptions.totalAssetsGrowthByYear, year) * 0.9)));
    const interestIncome = get(assumptions.interestIncomeByYear, year, average(earningAssets, result.earningAssets[prev]) * get(assumptions.earningAssetYieldByYear, year, 0.037));
    const interestExpense = get(assumptions.interestExpenseByYear, year, average(interestBearingLiabilities, result.interestBearingLiabilities[prev]) * get(assumptions.interestBearingLiabilityCostByYear, year, 0.021));
    const netInterestIncome = get(assumptions.netInterestIncomeByYear, year, interestIncome - interestExpense);
    const feeCommissionNetIncome = get(assumptions.feeCommissionNetIncomeByYear, year, loanBalance * get(assumptions.feeCommissionRateByYear, year, 0.003));
    const otherNonInterestIncome = get(assumptions.otherNonInterestIncomeByYear, year, netInterestIncome * 0.08);
    const operatingIncome = get(assumptions.operatingIncomeByYear, year, netInterestIncome + feeCommissionNetIncome + otherNonInterestIncome);
    const operatingExpense = get(assumptions.operatingExpenseByYear, year, operatingIncome * get(assumptions.costIncomeRatioByYear, year));
    const businessAndAdminExpense = get(assumptions.businessAndAdminExpenseByYear, year, operatingExpense * 0.84);
    const preProvisionProfit = get(assumptions.preProvisionProfitByYear, year, operatingIncome - operatingExpense);
    const nplRatio = get(assumptions.nplRatioByYear, year);
    const nplBalance = get(assumptions.nplBalanceByYear, year, loanBalance * nplRatio);
    const provisionCoverageRatio = get(assumptions.provisionCoverageRatioByYear, year);
    const provisionBalance = get(assumptions.provisionBalanceByYear, year, nplBalance * provisionCoverageRatio);
    const provisionExpense = get(assumptions.provisionExpenseByYear, year, Math.max(provisionBalance - result.provisionBalance[prev], 0));
    const profitBeforeTax = get(assumptions.profitBeforeTaxByYear, year, preProvisionProfit - provisionExpense);
    const incomeTax = get(assumptions.incomeTaxByYear, year, Math.max(profitBeforeTax * get(assumptions.incomeTaxRateByYear, year), 0));
    const netProfit = get(assumptions.netProfitByYear, year, profitBeforeTax - incomeTax);
    const equity = get(assumptions.equityByYear, year, result.equity[prev] + netProfit);
    const coreTier1Capital = get(assumptions.coreTier1CapitalByYear, year, riskWeightedAssets * get(assumptions.coreTier1CapitalRatioByYear, year));
    const tier1Capital = get(assumptions.tier1CapitalByYear, year, riskWeightedAssets * get(assumptions.tier1CapitalRatioByYear, year, get(assumptions.coreTier1CapitalRatioByYear, year) + 0.018));
    const netCapital = get(assumptions.netCapitalByYear, year, riskWeightedAssets * get(assumptions.capitalAdequacyRatioByYear, year));
    const targetCapitalAdequacyRatio = get(assumptions.targetCapitalAdequacyRatioByYear, year, 0.115);
    const targetCoreTier1Ratio = get(assumptions.targetCoreTier1RatioByYear, year, 0.085);

    result.totalAssets[year] = round2(totalAssets);
    result.loanBalance[year] = round2(loanBalance);
    result.depositBalance[year] = round2(depositBalance);
    result.earningAssets[year] = round2(earningAssets);
    result.interestBearingLiabilities[year] = round2(interestBearingLiabilities);
    result.riskWeightedAssets[year] = round2(riskWeightedAssets);
    result.interestIncome[year] = round2(interestIncome);
    result.interestExpense[year] = round2(interestExpense);
    result.netInterestIncome[year] = round2(netInterestIncome);
    result.feeCommissionNetIncome[year] = round2(feeCommissionNetIncome);
    result.otherNonInterestIncome[year] = round2(otherNonInterestIncome);
    result.operatingIncome[year] = round2(operatingIncome);
    result.operatingExpense[year] = round2(operatingExpense);
    result.businessAndAdminExpense[year] = round2(businessAndAdminExpense);
    result.creditImpairmentLoss[year] = round2(get(assumptions.creditImpairmentLossByYear, year, provisionExpense));
    result.preProvisionProfit[year] = round2(preProvisionProfit);
    result.nplBalance[year] = round2(nplBalance);
    result.specialMentionLoanRatio[year] = get(assumptions.specialMentionLoanRatioByYear, year, 0.02);
    result.overdueLoanRatio[year] = get(assumptions.overdueLoanRatioByYear, year, 0.017);
    result.provisionBalance[year] = round2(provisionBalance);
    result.provisionExpense[year] = round2(provisionExpense);
    result.loanProvisionRatio[year] = get(assumptions.loanProvisionRatioByYear, year, divide(provisionBalance, loanBalance));
    result.creditCostRatio[year] = get(assumptions.creditCostRatioByYear, year, divide(provisionExpense, average(loanBalance, result.loanBalance[prev])));
    result.profitBeforeTax[year] = round2(profitBeforeTax);
    result.incomeTax[year] = round2(incomeTax);
    result.netProfit[year] = round2(netProfit);
    result.equity[year] = round2(equity);
    result.roa[year] = divide(netProfit, average(totalAssets, result.totalAssets[prev]));
    result.roe[year] = divide(netProfit, average(equity, result.equity[prev]));
    result.costIncomeRatioActual[year] = divide(operatingExpense, operatingIncome);
    result.loanToDepositRatio[year] = divide(loanBalance, depositBalance);
    result.earningAssetYield[year] = divide(interestIncome, average(earningAssets, result.earningAssets[prev]));
    result.interestBearingLiabilityCost[year] = divide(interestExpense, average(interestBearingLiabilities, result.interestBearingLiabilities[prev]));
    result.netInterestMargin[year] = get(assumptions.netInterestMarginByYear, year, divide(netInterestIncome, average(earningAssets, result.earningAssets[prev])));
    result.loanYield[year] = get(assumptions.loanYieldByYear, year, 0.044);
    result.depositCostRate[year] = get(assumptions.depositCostRateByYear, year, 0.018);
    result.nplRatio[year] = nplRatio;
    result.provisionCoverageRatio[year] = provisionCoverageRatio;
    result.coreTier1Capital[year] = round2(coreTier1Capital);
    result.tier1Capital[year] = round2(tier1Capital);
    result.netCapital[year] = round2(netCapital);
    result.coreTier1CapitalRatio[year] = get(assumptions.coreTier1CapitalRatioByYear, year, divide(coreTier1Capital, riskWeightedAssets));
    result.tier1CapitalRatio[year] = get(assumptions.tier1CapitalRatioByYear, year, divide(tier1Capital, riskWeightedAssets));
    result.capitalAdequacyRatio[year] = get(assumptions.capitalAdequacyRatioByYear, year, divide(netCapital, riskWeightedAssets));
    result.targetCapitalAdequacyRatio[year] = targetCapitalAdequacyRatio;
    result.targetCoreTier1Ratio[year] = targetCoreTier1Ratio;
    result.capitalGap[year] = round2(Math.max(targetCapitalAdequacyRatio * riskWeightedAssets - netCapital, 0));
    result.coreTier1CapitalGap[year] = round2(Math.max(targetCoreTier1Ratio * riskWeightedAssets - coreTier1Capital, 0));
    result.corporateBankingRevenue[year] = round2(get(assumptions.corporateBankingRevenueByYear, year, operatingIncome * 0.43));
    result.financialMarketRevenue[year] = round2(get(assumptions.financialMarketRevenueByYear, year, operatingIncome * 0.25));
    result.retailBankingRevenue[year] = round2(get(assumptions.retailBankingRevenueByYear, year, operatingIncome * 0.32));
    result.corporateBankingNetProfit[year] = round2(get(assumptions.corporateBankingNetProfitByYear, year, netProfit * 0.39));
    result.financialMarketNetProfit[year] = round2(get(assumptions.financialMarketNetProfitByYear, year, netProfit * 0.27));
    result.retailBankingNetProfit[year] = round2(get(assumptions.retailBankingNetProfitByYear, year, netProfit * 0.34));
    result.loanBusinessScale[year] = round2(get(assumptions.loanBusinessScaleByYear, year, loanBalance));
    result.depositBusinessScale[year] = round2(get(assumptions.depositBusinessScaleByYear, year, depositBalance));
    result.bondInvestmentScale[year] = round2(get(assumptions.bondInvestmentScaleByYear, year, totalAssets * 0.18));
    result.microLoanScale[year] = round2(get(assumptions.microLoanScaleByYear, year, loanBalance * 0.14));
    result.inclusiveLoanScale[year] = round2(get(assumptions.inclusiveLoanScaleByYear, year, loanBalance * 0.11));
  }

  return result;
}
