export interface ExcelMapping {
  workbookName: string;
  sheets: string[];
  yearColumns: Array<{ sheet: string; year: string; column: string; title: string }>;
  metricRows: Array<{ sheet: string; metric: string; standardField: string; row: number }>;
  inputCells: Array<{ sheet: string; address: string; reason: string; value?: string }>;
  formulaCells: Array<{ sheet: string; address: string; formula: string }>;
  unmappedMetrics: string[];
}
