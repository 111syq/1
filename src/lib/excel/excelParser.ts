import * as XLSX from "xlsx";
import { ExcelMapping } from "@/types/excel";
import { bankMetricKeywords, mapMetricName } from "@/lib/finance/metricDictionary";

const yearPattern = /(202[4-9])\s*(年|a|e|A|E)?/;

function columnName(index: number): string {
  let n = index + 1;
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - m) / 26);
  }
  return s;
}

interface StyledCell extends XLSX.CellObject {
  s?: {
    fgColor?: { rgb?: string };
    fill?: { fgColor?: { rgb?: string } };
  };
}

function fillColor(cell: XLSX.CellObject | undefined): string {
  const styled = cell as StyledCell | undefined;
  const fg = styled?.s?.fgColor?.rgb ?? styled?.s?.fill?.fgColor?.rgb ?? "";
  return String(fg).toUpperCase();
}

function looksYellow(color: string) {
  return color.includes("FFFF00") || color.includes("FFF2CC") || color.includes("FFD966");
}

export async function parseExcelFile(file: File): Promise<ExcelMapping> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellStyles: true, cellFormula: true });
  const mapping: ExcelMapping = {
    workbookName: file.name,
    sheets: workbook.SheetNames,
    yearColumns: [],
    metricRows: [],
    inputCells: [],
    formulaCells: [],
    unmappedMetrics: []
  };

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, blankrows: false });
    rows.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const text = String(value ?? "").trim();
        const yearMatch = text.match(yearPattern);
        if (yearMatch) mapping.yearColumns.push({ sheet: sheetName, year: `${yearMatch[1]}${Number(yearMatch[1]) === 2024 ? "A" : "E"}`, column: columnName(colIndex), title: text });
        const metric = bankMetricKeywords.find((key) => text.includes(key));
        if (metric) {
          const standardField = mapMetricName(metric);
          if (standardField) mapping.metricRows.push({ sheet: sheetName, metric, standardField, row: rowIndex + 1 });
          else mapping.unmappedMetrics.push(text);
        }
        const address = `${columnName(colIndex)}${rowIndex + 1}`;
        const cell = sheet[address];
        if (cell?.f) mapping.formulaCells.push({ sheet: sheetName, address, formula: cell.f });
        if (looksYellow(fillColor(cell)) || (metric && colIndex > 2 && rowIndex > 2)) {
          mapping.inputCells.push({ sheet: sheetName, address, reason: looksYellow(fillColor(cell)) ? "黄色填充，疑似人工输入假设" : "银行指标与年份区域交叉，按位置推断为输入区", value: text });
        }
      });
    });
  }
  mapping.unmappedMetrics = [...new Set(mapping.unmappedMetrics)];
  return mapping;
}
