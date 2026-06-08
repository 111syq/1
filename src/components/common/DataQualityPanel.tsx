"use client";

import { useProjectStore } from "@/lib/store/useProjectStore";

export function DataQualityPanel() {
  const issues = useProjectStore((state) => state.validationIssues);
  return (
    <section className="metric-card p-4">
      <h3 className="font-bold text-slate-900">DataQualityPanel</h3>
      <div className="mt-3 space-y-2">
        {issues.length ? issues.map((issue) => <div key={`${issue.field}-${issue.year}-${issue.message}`} className={`rounded-md px-3 py-2 text-sm ${issue.level === "error" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{issue.message}</div>) : <div className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-800">当前假设与计算结果未发现阻断性质量问题。</div>}
      </div>
    </section>
  );
}
