import { ValidationIssue } from "@/types/finance";

export function RiskAlertCard({ issues }: { issues: ValidationIssue[] }) {
  const warnings = issues.filter((issue) => issue.level === "warning");
  return (
    <section className="metric-card p-4">
      <h3 className="font-bold text-slate-900">风险标签</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {warnings.length ? warnings.slice(0, 8).map((issue) => (
          <span key={`${issue.field}-${issue.year}-${issue.message}`} className="rounded-md bg-amber-100 px-2 py-1 text-xs text-amber-800">{issue.message}</span>
        )) : <span className="rounded-md bg-teal-100 px-2 py-1 text-xs text-teal-800">当前未触发主要预警</span>}
      </div>
    </section>
  );
}
