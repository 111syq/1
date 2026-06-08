"use client";

import { Download, FileJson, FileText, Clipboard } from "lucide-react";
import { Assumptions, AnalysisReport, ForecastResult } from "@/types/finance";
import { copyReport, exportAssumptionsJson, exportForecastExcel, exportReportPdf } from "@/lib/export/exporters";

export function ExportToolbar({ report, result, assumptions }: { report: AnalysisReport | null; result: ForecastResult | null; assumptions: Assumptions }) {
  const copy = async () => {
    if (report) await copyReport(report);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={copy} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><Clipboard size={16} />复制报告</button>
      <button onClick={() => report && exportReportPdf(report)} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><FileText size={16} />导出 PDF</button>
      <button onClick={() => result && exportForecastExcel(result)} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><Download size={16} />导出预测 Excel</button>
      <button onClick={() => exportAssumptionsJson(assumptions)} className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><FileJson size={16} />导出假设 JSON</button>
    </div>
  );
}
