import { ForecastResult, RiskAlert } from "@/types/finance";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

function alert(input: Omit<RiskAlert, "riskId"> & { riskId?: string }): RiskAlert {
  return { ...input, riskId: input.riskId ?? `${input.affectedMetric}-${input.year}-${input.title}` };
}

export function generateRiskAlerts(result: ForecastResult): RiskAlert[] {
  const alerts: RiskAlert[] = [];
  for (const year of result.years) {
    const prev = result.allYears[result.allYears.indexOf(year) - 1];
    if (result.capitalAdequacyRatio[year] < 0.105) {
      alerts.push(alert({
        severity: "red",
        title: "资本充足率低于监管预警线",
        description: `模型显示 ${year} 资本充足率为 ${formatPct(result.capitalAdequacyRatio[year])}，低于 10.50%。`,
        affectedMetric: "capitalAdequacyRatio",
        year,
        triggerValue: result.capitalAdequacyRatio[year],
        threshold: 0.105,
        managementImplication: "规模扩张可能受到资本约束，风险加权资产增长空间有限。",
        recommendedAction: "复核资本补充计划、利润留存、风险加权资产结构和高资本占用业务投放节奏。"
      }));
    }
    if (result.coreTier1CapitalRatio[year] < 0.075) {
      alerts.push(alert({
        severity: "red",
        title: "核心一级资本安全边际不足",
        description: `模型显示 ${year} 核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[year])}，低于 7.50%。`,
        affectedMetric: "coreTier1CapitalRatio",
        year,
        triggerValue: result.coreTier1CapitalRatio[year],
        threshold: 0.075,
        managementImplication: "核心资本补充压力较高，可能影响监管评级和业务扩张。",
        recommendedAction: "优先评估内源资本积累、风险资产压降和资本工具发行可行性。"
      }));
    }
    if (result.provisionCoverageRatio[year] < 1.5) {
      alerts.push(alert({
        severity: "red",
        title: "拨备覆盖率低于 150%",
        description: `模型显示 ${year} 拨备覆盖率为 ${formatPct(result.provisionCoverageRatio[year])}，风险抵补能力不足。`,
        affectedMetric: "provisionCoverageRatio",
        year,
        triggerValue: result.provisionCoverageRatio[year],
        threshold: 1.5,
        managementImplication: "若资产质量承压，利润表可能需要承担额外拨备计提。",
        recommendedAction: "复核不良生成率、核销政策和拨备计提节奏。"
      }));
    }
    if (prev && result.nplRatio[year] > result.nplRatio[prev]) {
      alerts.push(alert({
        severity: result.nplRatio[year] - result.nplRatio[prev] > 0.002 ? "red" : "yellow",
        title: "不良贷款率上升",
        description: `${year} 不良贷款率由 ${formatPct(result.nplRatio[prev])} 上升至 ${formatPct(result.nplRatio[year])}。`,
        affectedMetric: "nplRatio",
        year,
        triggerValue: result.nplRatio[year],
        threshold: result.nplRatio[prev],
        managementImplication: "资产质量边际恶化，可能带来拨备和利润压力。",
        recommendedAction: "按行业、区域和客户类型拆解不良迁徙原因。"
      }));
    }
    if (prev && result.nplBalance[prev] > 0 && result.nplBalance[year] / result.nplBalance[prev] - 1 > 0.1) {
      alerts.push(alert({
        severity: "yellow",
        title: "不良贷款余额增长超过 10%",
        description: `${year} 不良贷款余额为 ${formatAmount(result.nplBalance[year])}，较上一年增长超过 10%。`,
        affectedMetric: "nplBalance",
        year,
        triggerValue: result.nplBalance[year],
        threshold: result.nplBalance[prev] * 1.1,
        managementImplication: "即便不良率下降，绝对风险暴露仍可能增加。",
        recommendedAction: "同时跟踪不良率和不良余额，避免只看相对指标。"
      }));
    }
    if (result.costIncomeRatioActual[year] > 0.35) {
      alerts.push(alert({
        severity: "yellow",
        title: "成本收入比高于 35%",
        description: `${year} 成本收入比为 ${formatPct(result.costIncomeRatioActual[year])}。`,
        affectedMetric: "costIncomeRatioActual",
        year,
        triggerValue: result.costIncomeRatioActual[year],
        threshold: 0.35,
        managementImplication: "费用效率改善空间仍在，可能削弱收入增长对利润的传导。",
        recommendedAction: "拆解人力、科技、渠道和业务管理费的投入产出。"
      }));
    }
    if (result.roe[year] < 0.08) {
      alerts.push(alert({
        severity: "yellow",
        title: "ROE 低于 8%",
        description: `${year} ROE 为 ${formatPct(result.roe[year])}，股东回报偏弱。`,
        affectedMetric: "roe",
        year,
        triggerValue: result.roe[year],
        threshold: 0.08,
        managementImplication: "资本占用和盈利释放不匹配，可能影响资本补充吸引力。",
        recommendedAction: "评估高资本消耗业务定价、非息收入增长和费用效率提升路径。"
      }));
    }
    if (result.capitalGap[year] > 0) {
      alerts.push(alert({
        severity: "red",
        title: "存在资本缺口",
        description: `${year} 资本缺口为 ${formatAmount(result.capitalGap[year])}。`,
        affectedMetric: "capitalGap",
        year,
        triggerValue: result.capitalGap[year],
        threshold: 0,
        managementImplication: "若目标资本充足率不变，需资本补充或压降风险资产。",
        recommendedAction: "形成资本补充、利润留存和风险资产结构优化三套方案。"
      }));
    }
    if (prev && result.netProfit[year] < result.netProfit[prev]) {
      alerts.push(alert({
        severity: "yellow",
        title: "净利润下降",
        description: `${year} 净利润由 ${formatAmount(result.netProfit[prev])} 下降至 ${formatAmount(result.netProfit[year])}。`,
        affectedMetric: "netProfit",
        year,
        triggerValue: result.netProfit[year],
        threshold: result.netProfit[prev],
        managementImplication: "收入增长、成本、拨备或所得税之间存在负向抵消。",
        recommendedAction: "做利润归因桥，拆分收入、费用、拨备和税费影响。"
      }));
    }
    if (prev && result.operatingIncome[year] > result.operatingIncome[prev] && result.netProfit[year] < result.netProfit[prev]) {
      alerts.push(alert({
        severity: "yellow",
        title: "收入增长但净利润下降",
        description: `${year} 营业收入增长至 ${formatAmount(result.operatingIncome[year])}，但净利润降至 ${formatAmount(result.netProfit[year])}。`,
        affectedMetric: "netProfit",
        year,
        triggerValue: result.netProfit[year],
        threshold: result.netProfit[prev],
        managementImplication: "利润承压更可能来自拨备、成本或税费，而非收入端。",
        recommendedAction: "优先复核拨备支出、成本收入比和信用成本率。"
      }));
    }
    if (prev && result.totalAssets[year] > result.totalAssets[prev] && result.capitalAdequacyRatio[year] < result.capitalAdequacyRatio[prev]) {
      alerts.push(alert({
        severity: "yellow",
        title: "资产扩张伴随资本充足率下降",
        description: `${year} 总资产增长至 ${formatAmount(result.totalAssets[year])}，资本充足率降至 ${formatPct(result.capitalAdequacyRatio[year])}。`,
        affectedMetric: "capitalAdequacyRatio",
        year,
        triggerValue: result.capitalAdequacyRatio[year],
        threshold: result.capitalAdequacyRatio[prev],
        managementImplication: "资产扩张正在消耗资本安全边际。",
        recommendedAction: "对新增资产进行 RWA 效率排序，控制高资本占用投放。"
      }));
    }
  }

  const consecutiveLoanPressure = result.years.filter((year) => {
    const prev = result.allYears[result.allYears.indexOf(year) - 1];
    return prev && result.loanBalance[prev] > 0 && result.depositBalance[prev] > 0 && result.loanBalance[year] / result.loanBalance[prev] > result.depositBalance[year] / result.depositBalance[prev];
  });
  if (consecutiveLoanPressure.length >= 3) {
    const year = consecutiveLoanPressure.at(-1) ?? result.years.at(-1) ?? "";
    alerts.push(alert({
      severity: "yellow",
      title: "贷款增速连续高于存款增速",
      description: `${consecutiveLoanPressure.join("、")} 贷款增速高于存款增速，${year} 贷款存款比为 ${formatPct(result.loanToDepositRatio[year])}。`,
      affectedMetric: "loanToDepositRatio",
      year,
      triggerValue: result.loanToDepositRatio[year],
      threshold: result.loanToDepositRatio[result.allYears[result.allYears.indexOf(year) - 1]],
      managementImplication: "负债端支撑可能不足，存款稳定性和资金成本需重点复核。",
      recommendedAction: "补充存款增长拆分、同业负债占比和付息成本敏感性测算。"
    }));
  }
  return alerts.sort((a, b) => ({ red: 3, yellow: 2, green: 1 }[b.severity] - { red: 3, yellow: 2, green: 1 }[a.severity]));
}
