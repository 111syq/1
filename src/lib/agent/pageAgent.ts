import { Assumptions, ForecastResult, RiskAlert } from "@/types/finance";
import { AgentInsight } from "@/types/agent";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { recommendCharts } from "./visualizationAgent";
import { safeCagr } from "@/lib/finance/cagr";

export type AgentPageContext =
  | "overview"
  | "input"
  | "mapping"
  | "forecast"
  | "balance"
  | "profit"
  | "risk"
  | "capital"
  | "business"
  | "scenario"
  | "diagnosis"
  | "report"
  | "audit"
  | "export";

export interface PageAgentOutput {
  conclusion: string;
  findings: string[];
  risks: string[];
  charts: string[];
  questions: string[];
}

function lastYear(result: ForecastResult) {
  return result.years.at(-1) ?? result.years[0];
}

function firstYear(result: ForecastResult) {
  return result.years[0];
}

function safeCagrText(start: number, end: number, periods: number): string {
  const result = safeCagr(start, end, periods);
  return result.valid ? result.label : `${result.label}，${result.reason}`;
}

function contextRisks(context: AgentPageContext, alerts: RiskAlert[]): string[] {
  const metricGroups: Partial<Record<AgentPageContext, string[]>> = {
    input: [],
    mapping: [],
    forecast: [],
    balance: ["loanToDepositRatio", "capitalAdequacyRatio"],
    profit: ["netProfit", "costIncomeRatioActual", "roe"],
    risk: ["nplRatio", "nplBalance", "provisionCoverageRatio"],
    capital: ["capitalAdequacyRatio", "coreTier1CapitalRatio", "capitalGap"],
    business: ["roe", "netProfit", "costIncomeRatioActual"],
    scenario: [],
    diagnosis: [],
    report: [],
    audit: [],
    export: []
  };
  const metrics = metricGroups[context] ?? [];
  const scoped = metrics.length ? alerts.filter((item) => metrics.includes(item.affectedMetric)) : alerts;
  const list = scoped.length ? scoped : alerts;
  return list.slice(0, 3).map((item) => `${item.year}：${item.title}，${item.description} 管理含义：${item.managementImplication} 建议动作：${item.recommendedAction}`);
}

export function generatePageAgentOutput(context: AgentPageContext, assumptions: Assumptions, result: ForecastResult | null, alerts: RiskAlert[]): PageAgentOutput {
  if (!result) {
    return {
      conclusion: "当前输入存在阻断性异常，模型计算已暂停。",
      findings: ["请先在数据输入中心修复红色边框单元格。", "修复后 ForecastResult、Dashboard、Agent 和 Report 会自动刷新。", "当前不会输出确定性预测结论。"],
      risks: alerts.slice(0, 3).map((item) => item.description),
      charts: ["数据完整度检查表", "异常输入清单", "假设变动记录"],
      questions: ["哪些输入字段为空或非法？", "是否存在百分比超过 100%？", "资本充足率是否低于红线？", "贷款和存款增速是否匹配？", "是否需要恢复 Demo 数据？"]
    };
  }
  const first = firstYear(result);
  const last = lastYear(result);
  const assetCagr = safeCagr(result.totalAssets[first], result.totalAssets[last], result.years.length - 1);
  const profitCagr = safeCagrText(result.netProfit[first], result.netProfit[last], result.years.length - 1);
  const riskTexts = contextRisks(context, alerts);
  const commonQuestions = [
    "2025E 净利润异常的原因是什么？",
    "资本压力最大的是哪一年？",
    "存款能否支撑贷款扩张？",
    "哪些内容适合放进 PPT？",
    "管理层最应该关注什么？"
  ];
  const outputs: Record<AgentPageContext, PageAgentOutput> = {
    overview: {
      conclusion: `基于当前假设，${assumptions.companyName}${first}-${last} 总资产 CAGR 为 ${assetCagr.label}，${last} 净利润为 ${formatAmount(result.netProfit[last])}，整体呈规模扩张与盈利改善并行态势。`,
      findings: [
        `${last} 总资产为 ${formatAmount(result.totalAssets[last])}，贷款余额为 ${formatAmount(result.loanBalance[last])}，存款余额为 ${formatAmount(result.depositBalance[last])}。`,
        `${last} ROA 为 ${formatPct(result.roa[last])}、ROE 为 ${formatPct(result.roe[last])}，净利润 CAGR 为 ${profitCagr}。`,
        `${last} 不良率为 ${formatPct(result.nplRatio[last])}，资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}。`
      ],
      risks: riskTexts,
      charts: ["总资产/贷款/存款趋势组合图", "收入/费用/净利润趋势图", "资本充足率与资本缺口趋势图"],
      questions: commonQuestions
    },
    input: {
      conclusion: `数据输入中心当前覆盖 ${result.allYears.join("、")}，模型显示 ${last} 资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}，输入变更会实时刷新全平台。`,
      findings: [
        `已录入 ${assumptions.scenarioName}，预测区间为 ${first}-${last}，货币单位为 ${assumptions.currencyUnit ?? "亿元"}。`,
        `${last} 贷款存款比为 ${formatPct(result.loanToDepositRatio[last])}，用于判断负债端支撑。`,
        `${last} 成本收入比为 ${formatPct(result.costIncomeRatioActual[last])}，会直接影响拨备前利润。`
      ],
      risks: riskTexts,
      charts: ["假设完整度热力图", "贷款与存款增速对比", "资本红线输入校验表"],
      questions: ["哪些假设最敏感？", "哪些单元格异常？", "如何做信用风险上升冲击？", "如何导出当前输入？", "是否需要恢复 Demo 数据？"]
    },
    mapping: {
      conclusion: "从指标体系看，该模型属于银行经营预测与监管指标分析模型，而不是普通企业三大报表模型。",
      findings: [
        "关键识别信号包括贷款、存款、不良率、拨备覆盖率、核心一级资本充足率和资本充足率。",
        `当前 ForecastResult 覆盖 ${result.allYears.length} 个年份，其中 ${last} 总资产为 ${formatAmount(result.totalAssets[last])}。`,
        "黄色输入区、绿色计算区、紫色利润区和灰色监管区可作为 Excel mapping 校验线索。"
      ],
      risks: riskTexts,
      charts: ["年份列识别表", "指标行匹配表", "疑似输入单元格热力图"],
      questions: commonQuestions
    },
    forecast: {
      conclusion: `模型表显示 ${first}-${last} 从规模、利润、风险到资本形成闭环，${last} 资本缺口为 ${formatAmount(result.capitalGap[last])}。`,
      findings: [
        `营业收入由 ${formatAmount(result.operatingIncome[first])} 变动至 ${formatAmount(result.operatingIncome[last])}。`,
        `拨备前利润由 ${formatAmount(result.preProvisionProfit[first])} 变动至 ${formatAmount(result.preProvisionProfit[last])}。`,
        `不良余额为 ${formatAmount(result.nplBalance[last])}，拨备余额为 ${formatAmount(result.provisionBalance[last])}。`
      ],
      risks: riskTexts,
      charts: ["Forecast Model 分组表", "关键公式说明", "风险预警定位表"],
      questions: commonQuestions
    },
    balance: {
      conclusion: `基于当前假设，${last} 贷款存款比为 ${formatPct(result.loanToDepositRatio[last])}，资产扩张需要同步验证负债端稳定性。`,
      findings: [
        `总资产由 ${formatAmount(result.totalAssets[first])} 增至 ${formatAmount(result.totalAssets[last])}。`,
        `贷款余额由 ${formatAmount(result.loanBalance[first])} 增至 ${formatAmount(result.loanBalance[last])}。`,
        `存款余额由 ${formatAmount(result.depositBalance[first])} 增至 ${formatAmount(result.depositBalance[last])}。`
      ],
      risks: riskTexts,
      charts: ["总资产趋势", "贷款/存款增速对比", "生息资产与付息负债对比"],
      questions: commonQuestions
    },
    profit: {
      conclusion: `模型显示 ${last} 净利润为 ${formatAmount(result.netProfit[last])}，主要受收入增长、成本收入比和拨备支出共同影响。`,
      findings: [
        `净利息收入为 ${formatAmount(result.netInterestIncome[last])}，净息差为 ${formatPct(result.netInterestMargin[last])}。`,
        `营业支出为 ${formatAmount(result.operatingExpense[last])}，成本收入比为 ${formatPct(result.costIncomeRatioActual[last])}。`,
        `拨备支出为 ${formatAmount(result.provisionExpense[last])}，对税前利润形成直接扣减。`
      ],
      risks: riskTexts,
      charts: ["净利润归因桥图", "营业收入/营业支出/净利润趋势", "ROA/ROE 趋势"],
      questions: commonQuestions
    },
    risk: {
      conclusion: `资产质量方面，${last} 不良率为 ${formatPct(result.nplRatio[last])}，不良余额为 ${formatAmount(result.nplBalance[last])}，需同时看相对指标和绝对暴露。`,
      findings: [
        `拨备覆盖率为 ${formatPct(result.provisionCoverageRatio[last])}，贷款拨备率为 ${formatPct(result.loanProvisionRatio[last])}。`,
        `关注类贷款占比为 ${formatPct(result.specialMentionLoanRatio[last])}，逾期贷款率为 ${formatPct(result.overdueLoanRatio[last])}。`,
        `信用成本率为 ${formatPct(result.creditCostRatio[last])}，会影响净利润释放。`
      ],
      risks: riskTexts,
      charts: ["不良率 vs 不良余额双轴图", "拨备覆盖率趋势", "信用成本率趋势"],
      questions: commonQuestions
    },
    capital: {
      conclusion: `资本方面，${last} 资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}，资本缺口为 ${formatAmount(result.capitalGap[last])}。`,
      findings: [
        `核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[last])}。`,
        `风险加权资产为 ${formatAmount(result.riskWeightedAssets[last])}，资本净额为 ${formatAmount(result.netCapital[last])}。`,
        `核心一级资本缺口为 ${formatAmount(result.coreTier1CapitalGap[last])}。`
      ],
      risks: riskTexts,
      charts: ["资本充足率与监管红线", "资本缺口趋势", "RWA 与资本净额趋势"],
      questions: commonQuestions
    },
    business: {
      conclusion: `业务条线方面，${last} 公司金融收入为 ${formatAmount(result.corporateBankingRevenue[last])}，是当前收入贡献的重要来源。`,
      findings: [
        `金融市场收入为 ${formatAmount(result.financialMarketRevenue[last])}，零售业务收入为 ${formatAmount(result.retailBankingRevenue[last])}。`,
        `公司金融净利润为 ${formatAmount(result.corporateBankingNetProfit[last])}，零售净利润为 ${formatAmount(result.retailBankingNetProfit[last])}。`,
        `普惠贷款规模为 ${formatAmount(result.inclusiveLoanScale[last])}，小微贷款规模为 ${formatAmount(result.microLoanScale[last])}。`
      ],
      risks: riskTexts,
      charts: ["业务条线收入堆叠图", "业务条线净利润贡献图", "条线增长与盈利对比卡"],
      questions: commonQuestions
    },
    scenario: {
      conclusion: `当前选中 ${assumptions.scenarioName}，${last} 总资产 ${formatAmount(result.totalAssets[last])}、净利润 ${formatAmount(result.netProfit[last])}、资本充足率 ${formatPct(result.capitalAdequacyRatio[last])}。`,
      findings: [
        "Upside 情景通常体现更高规模和利润，但资本消耗可能更快。",
        "Downside 情景更适合检验不良、拨备和资本安全边际。",
        "A 场景适合讨论 2027 年 5000 亿规模达成路径。"
      ],
      risks: riskTexts,
      charts: ["2029E 核心指标对比", "情景差异归因", "情景风险矩阵"],
      questions: commonQuestions
    },
    diagnosis: {
      conclusion: "智能体诊断显示，该模型可从数据理解、经营、风险、资本、情景和报告六个维度形成闭环分析。",
      findings: [
        `经营维度：${last} 总资产 ${formatAmount(result.totalAssets[last])}。`,
        `风险维度：${last} 不良率 ${formatPct(result.nplRatio[last])}。`,
        `资本维度：${last} 资本充足率 ${formatPct(result.capitalAdequacyRatio[last])}。`
      ],
      risks: riskTexts,
      charts: ["六类 Agent 诊断矩阵", "风险触发规则清单", "管理层问题清单"],
      questions: commonQuestions
    },
    report: {
      conclusion: `报告摘要：基于当前假设，${assumptions.companyName}预计保持规模扩张，${last} 净利润为 ${formatAmount(result.netProfit[last])}，但需关注资本与资产质量约束。`,
      findings: [
        `规模：总资产 CAGR ${assetCagr.label}。`,
        `盈利：净利润 CAGR ${profitCagr}。`,
        `监管：资本充足率 ${formatPct(result.capitalAdequacyRatio[last])}。`
      ],
      risks: riskTexts,
      charts: recommendCharts(result).slice(0, 3),
      questions: commonQuestions
    },
    audit: {
      conclusion: "模型匹配度校验显示当前字段高度贴合银行预测模型，建议继续校准收益率、信用成本和资本目标。",
      findings: [
        "已覆盖规模、利润、风险、资本、业务条线五类银行核心模块。",
        `当前 ${last} 净息差为 ${formatPct(result.netInterestMargin[last])}。`,
        `当前 ${last} 信用成本率为 ${formatPct(result.creditCostRatio[last])}。`
      ],
      risks: riskTexts,
      charts: ["模型字段覆盖矩阵", "缺失指标清单", "校准建议列表"],
      questions: commonQuestions
    },
    export: {
      conclusion: "导出中心可输出输入假设、ForecastResult、预测模型 Excel、管理层报告和模型匹配度报告。",
      findings: [
        `当前导出基于 ${assumptions.scenarioName}。`,
        `报告生成口径使用 ${first}-${last} ForecastResult。`,
        `风险清单当前包含 ${alerts.length} 条提示。`
      ],
      risks: riskTexts,
      charts: ["导出文件清单", "导出口径说明", "模型边界说明"],
      questions: commonQuestions
    }
  };
  return outputs[context];
}

export function toAgentInsights(output: PageAgentOutput): AgentInsight[] {
  return [
    { category: "分析判断", title: "结论", content: output.conclusion, severity: "success" },
    { category: "模型计算结果", title: "数据依据", content: output.findings.map((item, index) => `${index + 1}. ${item}`).join("\n"), severity: "info" },
    { category: "分析判断", title: "管理含义", content: output.risks.length ? output.risks.map((item, index) => `${index + 1}. ${item}`).join("\n") : "当前未触发红色风险预警；但管理层仍应结合业务计划持续跟踪资本充足率、拨备覆盖率和贷款存款比。", severity: output.risks.length ? "warning" : "success" },
    { category: "分析判断", title: "建议动作", content: [`建议图表：${output.charts.slice(0, 3).join("；")}`, `管理层追问：${output.questions.slice(0, 5).join("；")}`].join("\n"), severity: "info" }
  ];
}
