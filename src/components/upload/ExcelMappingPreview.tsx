"use client";

import { useProjectStore } from "@/lib/store/useProjectStore";

export function ExcelMappingPreview() {
  const mapping = useProjectStore((state) => state.excelMapping);
  if (!mapping) {
    return (
      <section className="metric-card p-5">
        <h3 className="font-bold text-slate-900">ExcelMappingPreview</h3>
        <p className="mt-2 text-sm text-slate-600">尚未上传 Excel。系统会按截图风格识别横向年份、银行指标行、黄色输入区、绿色结果区和监管指标。</p>
      </section>
    );
  }
  return (
    <section className="metric-card p-5">
      <h3 className="font-bold text-slate-900">ExcelMappingPreview：{mapping.workbookName}</h3>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div><b>识别到的年份列</b><div className="mt-2 space-y-1 text-sm">{mapping.yearColumns.slice(0, 12).map((x) => <div key={`${x.sheet}-${x.column}-${x.year}`} className="rounded bg-slate-50 px-2 py-1">{x.sheet} {x.column}: {x.title}</div>)}</div></div>
        <div><b>识别到的指标行</b><div className="mt-2 space-y-1 text-sm">{mapping.metricRows.slice(0, 12).map((x) => <div key={`${x.sheet}-${x.row}-${x.metric}`} className="rounded bg-slate-50 px-2 py-1">R{x.row} {x.metric} → {x.standardField}</div>)}</div></div>
        <div><b>疑似输入单元格</b><div className="mt-2 space-y-1 text-sm">{mapping.inputCells.slice(0, 12).map((x) => <div key={`${x.sheet}-${x.address}`} className="rounded bg-yellow-50 px-2 py-1">{x.sheet}!{x.address}：{x.reason}</div>)}</div></div>
      </div>
    </section>
  );
}
