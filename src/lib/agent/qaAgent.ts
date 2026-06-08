import { ForecastResult } from "@/types/finance";
import { formatAmount, formatPct } from "@/lib/finance/formatters";
import { recommendCharts } from "./visualizationAgent";

export function answerQuestion(question: string, result: ForecastResult | null): string {
  if (!result) return "当前还没有可用的 ForecastResult。请先恢复 Demo 数据、上传模型或录入假设，系统会基于最新结果回答。";
  const q = question.toLowerCase();
  const first = result.years[0];
  const last = result.years.at(-1) ?? first;
  const year2025 = "2025E";
  const minCapitalYear = result.years.reduce((min, year) => result.capitalAdequacyRatio[year] < result.capitalAdequacyRatio[min] ? year : min, result.years[0]);
  const fivePart = (conclusion: string, evidence: string, reason: string, implication: string, action: string) =>
    `结论：${conclusion}\n数据依据：${evidence}\n可能原因：${reason}\n管理含义：${implication}\n建议动作：${action}`;
  if (q.includes("2025") && (q.includes("异常") || q.includes("净利润"))) {
    const abnormal = result.netProfit[year2025] < 0 || result.netProfit[year2025] < result.netProfit[`${Number(year2025.slice(0, 4)) - 1}A`];
    return fivePart(
      abnormal ? "2025E 净利润存在异常或承压信号。" : "2025E 净利润未显示为负，但仍需关注拨备和收入拆分。",
      `模型显示 ${year2025} 净利润为 ${formatAmount(result.netProfit[year2025])}，拨备支出为 ${formatAmount(result.provisionExpense[year2025])}，营业收入为 ${formatAmount(result.operatingIncome[year2025])}。`,
      "首年异常通常来自拨备补提、成本收入比偏高、利息净收入不足或历史基准年口径切换。",
      "若首年利润异常，会影响后续 CAGR、ROE 和管理层对模型可信度的判断。",
      "请在数据输入中心复核 2025E 信用减值损失、拨备余额、成本收入比和营业收入拆分。"
    );
  }
  if (q.includes("净利润") || q.includes("利润")) {
    return fivePart(
      "基于当前假设，净利润增长主要来自收入扩张和费用效率改善，但拨备仍是关键变量。",
      `净利润由 ${first} 的 ${formatAmount(result.netProfit[first])} 变动至 ${last} 的 ${formatAmount(result.netProfit[last])}；成本收入比由 ${formatPct(result.costIncomeRatioActual[first])} 变动至 ${formatPct(result.costIncomeRatioActual[last])}。`,
      "营业收入提升扩大拨备前利润，成本收入比下降改善经营杠杆；同时拨备支出会抵消部分利润释放。",
      "管理层不能只看净利润增长，还要确认增长是否来自可持续收入，而不是拨备或税费时点差异。",
      "建议做净利润归因桥，拆分收入增长、成本改善、拨备变化和所得税影响。"
    );
  }
  if (q.includes("风险") || q.includes("不良")) {
    return fivePart(
      "不良率下降不等于风险确定下降，需要同步观察不良余额、关注类和逾期指标。",
      `${last} 不良贷款率为 ${formatPct(result.nplRatio[last])}，不良贷款余额为 ${formatAmount(result.nplBalance[last])}，关注类贷款占比为 ${formatPct(result.specialMentionLoanRatio[last])}。`,
      "资产规模扩张可能稀释不良率，但不良余额仍可能上升，风险具有滞后暴露特征。",
      "若只看不良率，可能低估绝对风险暴露和未来拨备压力。",
      "建议补充行业集中度、迁徙率、逾期率和核销政策敏感性分析。"
    );
  }
  if (q.includes("资本")) {
    return fivePart(
      `${minCapitalYear} 是当前资本压力最大的年份。`,
      `${minCapitalYear} 资本充足率为 ${formatPct(result.capitalAdequacyRatio[minCapitalYear])}，核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[minCapitalYear])}，资本缺口为 ${formatAmount(result.capitalGap[minCapitalYear])}。`,
      "资产扩张和 RWA 增长会消耗资本，若净利润留存或外源资本补充不足，资本充足率会下行。",
      "资本约束会影响信贷投放、监管评级和业务增长上限。",
      "建议形成资本补充、RWA 优化和高资本占用业务压降三套方案。"
    );
  }
  if (q.includes("ppt") || q.includes("汇报") || q.includes("图表")) {
    return `建议放入 PPT：${recommendCharts(result).join("；")}`;
  }
  if (q.includes("2029")) {
    return `基于当前假设，${last} 总资产为 ${formatAmount(result.totalAssets[last])}，净利润为 ${formatAmount(result.netProfit[last])}，不良贷款率为 ${formatPct(result.nplRatio[last])}，资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}。整体表现为规模扩张、盈利改善，但资本与负债稳定性需要继续跟踪。`;
  }
  if (q.includes("贷款")) {
    return fivePart(
      "贷款扩张基本可读，但必须与存款增长和贷存比一起评估。",
      `贷款余额由 ${formatAmount(result.loanBalance[first])} 增至 ${formatAmount(result.loanBalance[last])}，存款余额增至 ${formatAmount(result.depositBalance[last])}，${last} 贷款存款比为 ${formatPct(result.loanToDepositRatio[last])}。`,
      "若贷款增速长期高于存款增速，资产端扩张会推高负债成本和流动性压力。",
      "负债端支撑不足会影响净息差、流动性和业务扩张可持续性。",
      "建议拆解存款来源、期限结构、付息率和同业负债替代压力。"
    );
  }
  if (q.includes("成本") || q.includes("收入比")) {
    return fivePart(
      "成本收入比下降说明模型显示经营效率改善。",
      `成本收入比由 ${formatPct(result.costIncomeRatioActual[first])} 下降至 ${formatPct(result.costIncomeRatioActual[last])}，营业支出为 ${formatAmount(result.operatingExpense[last])}。`,
      "收入规模增长摊薄固定费用，或业务及管理费增速低于收入增速。",
      "费用效率改善会放大收入增长对拨备前利润的贡献。",
      "建议复核人员、科技、渠道和营销费用是否具备执行基础。"
    );
  }
  return fivePart(
    "管理层最应关注规模增长、盈利质量、资产质量和资本约束四条主线。",
    `${last} 总资产 ${formatAmount(result.totalAssets[last])}、净利润 ${formatAmount(result.netProfit[last])}、不良率 ${formatPct(result.nplRatio[last])}、资本充足率 ${formatPct(result.capitalAdequacyRatio[last])}。`,
    "银行模型不同于普通企业三大报表模型，存贷款、拨备和资本监管会共同约束经营结果。",
    "单一 KPI 改善不能代表整体经营质量改善，需要跨模块验证。",
    "建议把总资产趋势、贷款/存款对比、净利润归因、不良率/不良余额、资本充足率放入 PPT。"
  );
}
