"use client";

import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";

export function ScenarioSelector() {
  const scenario = useProjectStore(selectActiveScenario);
  const project = useProjectStore((state) => state.projects.find((item) => item.id === state.activeProjectId) ?? state.projects[0]);
  const setActiveScenario = useProjectStore((state) => state.setActiveScenario);
  return (
    <div className="metric-card flex items-center justify-between p-4">
      <div>
        <div className="text-sm text-slate-500">当前情景</div>
        <div className="font-bold text-slate-900">{scenario.assumptions.scenarioName}</div>
      </div>
      <select className="rounded-md border border-slate-300 px-3 py-2 text-sm" value={scenario.id} onChange={(event) => setActiveScenario(event.target.value)}>
        {project.scenarios.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </div>
  );
}
