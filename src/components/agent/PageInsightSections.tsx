"use client";

import { AgentPageContext, generatePageAgentOutput } from "@/lib/agent/pageAgent";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";

export function PageInsightSections({ context }: { context: AgentPageContext }) {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const output = generatePageAgentOutput(context, scenario.assumptions, scenario.forecastResult, alerts);
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <section className="metric-card p-5">
        <div className="text-xs font-semibold uppercase text-teal-700">Conclusion</div>
        <h3 className="mt-1 font-bold text-slate-950">分析结论</h3>
        <p className="mt-3 text-sm leading-7 text-slate-700">{output.conclusion}</p>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          {output.findings.slice(0, 3).map((item) => <div key={item} className="rounded-md bg-slate-50 px-3 py-2">{item}</div>)}
        </div>
      </section>
      <section className="metric-card p-5">
        <div className="text-xs font-semibold uppercase text-red-700">Risk</div>
        <h3 className="mt-1 font-bold text-slate-950">风险提示</h3>
        <div className="mt-3 space-y-2">
          {(output.risks.length ? output.risks : ["当前未触发红色风险预警；仍需结合管理计划复核资本充足率、拨备覆盖率、贷款存款比和净利润质量。"]).slice(0, 3).map((item) => (
            <div key={item} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800">{item}</div>
          ))}
        </div>
      </section>
      <section className="metric-card p-5">
        <div className="text-xs font-semibold uppercase text-slate-500">Management Questions</div>
        <h3 className="mt-1 font-bold text-slate-950">管理层关注问题</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
          {output.questions.slice(0, 5).map((item) => <li key={item}>{item}</li>)}
        </ol>
      </section>
    </div>
  );
}
