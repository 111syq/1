import { ForecastResult } from "@/types/finance";
import { AgentInsight } from "@/types/agent";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export function generateRiskInsights(result: ForecastResult): AgentInsight[] {
  const last = result.years.at(-1) ?? result.years[0];
  return [
    {
      category: "模型计算结果",
      title: "资产质量风险",
      severity: result.nplRatio[last] <= 0.015 ? "success" : "warning",
      content: `模型显示 ${last} 不良贷款率为 ${formatPct(result.nplRatio[last])}，不良贷款余额为 ${formatAmount(result.nplBalance[last])}。不良率下降不等于风险确定下降，仍需结合迁徙率和行业集中度判断。`
    },
    {
      category: "模型计算结果",
      title: "资本约束风险",
      severity: result.capitalAdequacyRatio[last] < 0.115 ? "warning" : "info",
      content: `模型显示 ${last} 核心一级资本充足率为 ${formatPct(result.coreTier1CapitalRatio[last])}，资本充足率为 ${formatPct(result.capitalAdequacyRatio[last])}。`
    },
    {
      category: "分析判断",
      title: "利润波动风险",
      severity: "info",
      content: `基于当前假设，拨备余额达到 ${formatAmount(result.provisionBalance[last])}，拨备政策变化会影响净利润释放节奏。`
    }
  ];
}
