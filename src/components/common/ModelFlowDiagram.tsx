export function ModelFlowDiagram() {
  const steps = ["Excel/JSON 假设", "Zustand 全局状态", "forecastEngine 纯函数", "ForecastResult", "Dashboard / Report / Agent"];
  return (
    <section className="metric-card p-4">
      <h3 className="font-bold text-slate-900">实时输入、实时计算、实时分析</h3>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-2">
            <div className="rounded-md bg-slate-100 px-3 py-2 font-semibold">{step}</div>
            {index < steps.length - 1 ? <span className="text-teal-700">→</span> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
