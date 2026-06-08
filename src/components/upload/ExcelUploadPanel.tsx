"use client";

import { ChangeEvent, useState } from "react";
import { Upload } from "lucide-react";
import { parseExcelFile } from "@/lib/excel/excelParser";
import { useProjectStore } from "@/lib/store/useProjectStore";

export function ExcelUploadPanel() {
  const setExcelMapping = useProjectStore((state) => state.setExcelMapping);
  const [loading, setLoading] = useState(false);
  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const mapping = await parseExcelFile(file);
      setExcelMapping(mapping);
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="metric-card p-5">
      <label className="flex cursor-pointer items-center justify-center gap-3 rounded-md border border-dashed border-teal-500 bg-teal-50 px-4 py-8 text-teal-800">
        <Upload size={22} />
        <span>{loading ? "正在解析 Excel..." : "上传 Excel 并自动识别 sheet、年份列、指标行和疑似输入区"}</span>
        <input type="file" accept=".xlsx,.xls" className="hidden" onChange={onFile} />
      </label>
    </section>
  );
}
