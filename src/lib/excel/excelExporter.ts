import * as XLSX from "xlsx";
import { ForecastResult } from "@/types/finance";

export function exportForecastToExcel(result: ForecastResult): void {
  const rows = [
    ["指标", ...result.years],
    ["总资产", ...result.years.map((y) => result.totalAssets[y])],
    ["贷款余额", ...result.years.map((y) => result.loanBalance[y])],
    ["存款余额", ...result.years.map((y) => result.depositBalance[y])],
    ["营业收入", ...result.years.map((y) => result.operatingIncome[y])],
    ["净利润", ...result.years.map((y) => result.netProfit[y])],
    ["不良贷款率", ...result.years.map((y) => result.nplRatio[y])],
    ["拨备覆盖率", ...result.years.map((y) => result.provisionCoverageRatio[y])],
    ["资本充足率", ...result.years.map((y) => result.capitalAdequacyRatio[y])]
  ];
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "ForecastResult");
  XLSX.writeFile(book, "forecast-result.xlsx");
}
