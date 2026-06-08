import jsPDF from "jspdf";
import { Assumptions, AnalysisReport, ForecastResult } from "@/types/finance";
import { exportForecastToExcel } from "@/lib/excel/excelExporter";

export function analysisReportToText(report: AnalysisReport): string {
  return [
    "核心结论", report.executiveSummary,
    "规模增长分析", report.scaleAnalysis,
    "盈利能力分析", report.profitabilityAnalysis,
    "资产质量分析", report.assetQualityAnalysis,
    "资本充足性分析", report.capitalAnalysis,
    "情景对比分析", report.scenarioAnalysis,
    "风险提示", ...report.riskWarnings,
    "后续尽调问题", ...report.managementQuestions
  ].join("\n");
}

export async function copyReport(report: AnalysisReport): Promise<void> {
  await navigator.clipboard.writeText(analysisReportToText(report));
}

export function exportReportPdf(report: AnalysisReport): void {
  const pdf = new jsPDF();
  pdf.setFontSize(11);
  pdf.text(analysisReportToText(report).slice(0, 1800), 12, 16, { maxWidth: 180 });
  pdf.save("management-report.pdf");
}

export function exportAssumptionsJson(assumptions: Assumptions): void {
  downloadJson("assumptions.json", assumptions);
}

export function exportForecastJson(result: ForecastResult): void {
  downloadJson("forecast-result.json", result);
}

export function exportForecastExcel(result: ForecastResult): void {
  exportForecastToExcel(result);
}

export function downloadJson(name: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
