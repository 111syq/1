import { ExcelMapping } from "@/types/excel";
import { AgentInsight } from "@/types/agent";

export function summarizeExcelMapping(mapping: ExcelMapping | null): AgentInsight[] {
  if (!mapping) {
    return [{
      category: "分析判断",
      title: "模型识别",
      severity: "info",
      content: "尚未上传 Excel。Demo 结构已按银行经营预测与监管指标分析模型模拟，包含横向年份、情景标题、黄色输入区、绿色计算区、紫色利润指标和灰色监管指标。"
    }];
  }
  const years = [...new Set(mapping.yearColumns.map((item) => item.year))];
  const metrics = [...new Set(mapping.metricRows.map((item) => item.metric))];
  return [
    {
      category: "已录入数据",
      title: "Excel 结构识别",
      severity: "success",
      content: `识别到 ${mapping.sheets.length} 个 sheet，年份包括 ${years.join("、") || "未识别"}，关键指标包括 ${metrics.slice(0, 10).join("、") || "未识别"}。`
    },
    {
      category: "已录入数据",
      title: "输入区识别",
      severity: "info",
      content: `识别到 ${mapping.inputCells.length} 个疑似输入单元格，主要依据黄色填充、年份交叉列和银行指标关键词推断。`
    },
    {
      category: "分析判断",
      title: "模型类型判断",
      severity: "info",
      content: "该 Excel 更像银行经营预测与监管指标分析模型，而不是普通企业三大报表模型，因为包含存贷款、拨备覆盖率、不良贷款率、核心一级资本充足率和资本充足率等银行监管指标。"
    }
  ];
}
