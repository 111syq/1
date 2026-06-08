"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";
import { AlertTriangle, Clipboard, Download, RotateCcw, Undo2, Upload, Zap } from "lucide-react";
import { Assumptions } from "@/types/finance";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { inputModules, InputMetricDefinition, InputModuleKey } from "./inputSchema";

const allYears = ["2024A", "2025E", "2026E", "2027E", "2028E", "2029E"];
const forecastYears = allYears.slice(1);

function isInvalid(type: InputMetricDefinition["type"], value: unknown) {
  const numeric = Number(value);
  if (type === "amount") return !Number.isFinite(numeric) || numeric < 0;
  if (type === "percent") return !Number.isFinite(numeric) || numeric < 0 || numeric > 1;
  return value === null || value === undefined || value === "";
}

export function AdvancedInputGrid() {
  const scenario = useProjectStore(selectActiveScenario);
  const updateAssumption = useProjectStore((state) => state.updateAssumption);
  const batchAdjust = useProjectStore((state) => state.batchAdjust);
  const applyScenarioShock = useProjectStore((state) => state.applyScenarioShock);
  const undoLastChange = useProjectStore((state) => state.undoLastChange);
  const restoreDemo = useProjectStore((state) => state.restoreDemo);
  const importAssumptions = useProjectStore((state) => state.importAssumptions);
  const issues = useProjectStore((state) => state.validationIssues);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const updatedAt = useProjectStore((state) => state.lastUpdatedAt);
  const [activeModule, setActiveModule] = useState<InputModuleKey>("scale");
  const [flashCells, setFlashCells] = useState<Record<string, boolean>>({});
  const importRef = useRef<HTMLInputElement>(null);
  const module = inputModules.find((item) => item.key === activeModule) ?? inputModules[1];
  const assumptions = scenario.assumptions;

  const completeness = useMemo(() => {
    let total = 0;
    let filled = 0;
    inputModules.forEach((group) => group.metrics.forEach((metric) => {
      if (metric.years === "single") {
        total += 1;
        if (assumptions[metric.field] !== undefined && assumptions[metric.field] !== "") filled += 1;
      } else {
        const years = metric.years === "all" ? allYears : forecastYears;
        const map = (assumptions[metric.field] ?? {}) as Record<string, number>;
        years.forEach((year) => {
          total += 1;
          if (Number.isFinite(Number(map[year]))) filled += 1;
        });
      }
    }));
    return Math.round((filled / Math.max(total, 1)) * 100);
  }, [assumptions]);

  const flash = (key: string) => {
    setFlashCells((current) => ({ ...current, [key]: true }));
    window.setTimeout(() => setFlashCells((current) => ({ ...current, [key]: false })), 2000);
  };

  const commit = (metric: InputMetricDefinition, year: string | null, raw: string) => {
    const value = metric.type === "percent" ? Number(raw) / 100 : metric.type === "amount" || metric.type === "select" && metric.field !== "currencyUnit" ? Number(raw) : raw;
    updateAssumption(metric.field, year, value);
    flash(`${String(metric.field)}-${year ?? "single"}`);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(assumptions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${assumptions.companyName}-${assumptions.scenarioName}-assumptions.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const copyTable = async () => {
    const lines = module.metrics.map((metric) => {
      const years = metric.years === "all" ? allYears : metric.years === "forecast" ? forecastYears : [];
      if (!years.length) return `${metric.label}\t${String(assumptions[metric.field] ?? "")}`;
      const map = (assumptions[metric.field] ?? {}) as Record<string, number>;
      return `${metric.label}\t${years.map((year) => metric.type === "percent" ? `${(Number(map[year] ?? 0) * 100).toFixed(2)}%` : Number(map[year] ?? 0).toFixed(2)).join("\t")}`;
    });
    await navigator.clipboard.writeText([["指标", ...allYears].join("\t"), ...lines].join("\n"));
  };

  const onImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    importAssumptions(JSON.parse(await file.text()));
    event.target.value = "";
  };

  return (
    <div className="space-y-4">
      <section className="metric-card p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase text-teal-700">Data Input Center</div>
            <h1 className="mt-1 text-xl font-black text-slate-950">银行财务模型数据输入中心</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
              <span>当前情景：<b>{scenario.name}</b></span>
              <span>更新时间：{new Date(updatedAt).toLocaleString("zh-CN")}</span>
              <span>数据完整度：<b className="text-teal-700">{completeness}%</b></span>
              <span>异常数量：<b className={issues.length || alerts.length ? "text-red-600" : "text-teal-700"}>{issues.length + alerts.length}</b></span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={undoLastChange} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm"><Undo2 size={15} />撤销</button>
            <button onClick={restoreDemo} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm"><RotateCcw size={15} />恢复 Demo</button>
            <button onClick={() => importRef.current?.click()} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm"><Upload size={15} />导入 JSON</button>
            <input ref={importRef} type="file" accept=".json" onChange={onImport} className="hidden" />
            <button onClick={exportJson} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm"><Download size={15} />导出 JSON</button>
            <button onClick={copyTable} className="flex items-center gap-2 rounded-md bg-[#0b1f3a] px-3 py-2 text-sm text-white"><Clipboard size={15} />复制当前表</button>
          </div>
        </div>
      </section>

      <section className="metric-card p-3">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-3">
          {inputModules.map((item) => (
            <button key={item.key} onClick={() => setActiveModule(item.key)} className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold ${activeModule === item.key ? "bg-[#0b1f3a] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{item.label}</button>
          ))}
        </div>

        <div className="mt-3 overflow-auto border border-slate-200" style={{ maxHeight: "58vh" }}>
          <table className="min-w-[1050px] border-collapse text-sm">
            <thead className="sticky top-0 z-20">
              <tr>
                <th className="sticky left-0 z-30 w-56 min-w-56 border border-slate-300 bg-[#0b1f3a] px-3 py-3 text-left text-white">指标 / 口径</th>
                {(activeModule === "base" ? ["当前值"] : allYears).map((year) => <th key={year} className={`min-w-32 border border-slate-300 px-3 py-3 text-center font-bold ${year === "2027E" ? "bg-cyan-600 text-white" : "bg-slate-800 text-white"}`}>{year === "2027E" ? "2027E A场景" : year}</th>)}
              </tr>
            </thead>
            <tbody>
              {module.metrics.map((metric) => {
                const years = metric.years === "single" ? [null] : metric.years === "all" ? allYears : forecastYears;
                const values = metric.years === "single" ? null : (assumptions[metric.field] ?? {}) as Record<string, number>;
                return (
                  <tr key={String(metric.field)} className={module.tone}>
                    <td title={`${metric.description}${metric.formula ? ` 公式：${metric.formula}` : ""}`} className="sticky left-0 z-10 border border-slate-300 bg-white px-3 py-2 shadow-[2px_0_0_#dbe3ef]">
                      <div className="font-semibold text-slate-900">{metric.label}</div>
                      <div className="mt-1 line-clamp-1 text-xs text-slate-500">{metric.description}</div>
                    </td>
                    {activeModule !== "base" && metric.years === "forecast" ? <td className="border border-slate-300 bg-slate-100 px-2 py-2 text-center text-xs text-slate-400">不适用</td> : null}
                    {years.map((year) => {
                      const raw = year ? values?.[year] : assumptions[metric.field];
                      const key = `${String(metric.field)}-${year ?? "single"}`;
                      const invalid = isInvalid(metric.type, raw);
                      const display = metric.type === "percent" ? (Number(raw ?? 0) * 100).toFixed(2) : metric.type === "amount" ? Number(raw ?? 0).toFixed(2) : String(raw ?? "");
                      return (
                        <td key={key} className={`border border-slate-300 p-1 transition-colors ${flashCells[key] ? "bg-yellow-200" : "bg-yellow-50"}`}>
                          {metric.type === "select" && metric.field === "currencyUnit" ? (
                            <select defaultValue={display} onBlur={(event) => commit(metric, year, event.currentTarget.value)} className={`w-full rounded border bg-transparent px-2 py-2 text-right outline-none ${invalid ? "border-red-500" : "border-transparent focus:border-teal-600"}`}>
                              <option value="亿元">亿元</option><option value="万元">万元</option><option value="百万元">百万元</option>
                            </select>
                          ) : metric.type === "select" ? (
                            <select defaultValue={display} onBlur={(event) => commit(metric, year, event.currentTarget.value)} className={`w-full rounded border bg-transparent px-2 py-2 text-right outline-none ${invalid ? "border-red-500" : "border-transparent focus:border-teal-600"}`}>
                              {[2024, 2025, 2026, 2027, 2028, 2029].map((value) => <option key={value} value={value}>{value}</option>)}
                            </select>
                          ) : (
                            <div className="relative">
                              <input key={`${key}-${display}`} defaultValue={display} onBlur={(event) => commit(metric, year, event.currentTarget.value)} className={`w-full rounded border bg-transparent px-2 py-2 text-right outline-none ${invalid ? "border-red-500 text-red-700" : "border-transparent focus:border-teal-600"}`} />
                              {metric.type === "percent" ? <span className="pointer-events-none absolute right-1 top-2 text-xs text-slate-400">%</span> : null}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="metric-card p-4">
          <h3 className="font-bold text-slate-950">一键批量调整</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => batchAdjust("loanGrowthByYear", 0.01)} className="rounded-md bg-slate-100 px-3 py-2 text-sm">所有年份贷款增速 +1pct</button>
            <button onClick={() => batchAdjust("nplRatioByYear", 0.002)} className="rounded-md bg-slate-100 px-3 py-2 text-sm">所有年份不良率 +0.2pct</button>
            <button onClick={() => batchAdjust("costIncomeRatioByYear", -0.01)} className="rounded-md bg-slate-100 px-3 py-2 text-sm">所有年份成本收入比 -1pct</button>
          </div>
        </section>
        <section className="metric-card p-4">
          <h3 className="flex items-center gap-2 font-bold text-slate-950"><Zap size={17} className="text-amber-500" />Scenario Shock</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => applyScenarioShock("assetExpansion")} className="rounded-md border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm">资产扩张压力</button>
            <button onClick={() => applyScenarioShock("creditRisk")} className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm">信用风险上升</button>
            <button onClick={() => applyScenarioShock("nimCompression")} className="rounded-md border border-purple-200 bg-purple-50 px-3 py-2 text-sm">净息差收窄</button>
            <button onClick={() => applyScenarioShock("capitalShortfall")} className="rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm">资本补充不足</button>
          </div>
        </section>
      </div>

      {(issues.length || alerts.length) ? (
        <section className="metric-card p-4">
          <h3 className="flex items-center gap-2 font-bold text-red-700"><AlertTriangle size={17} />输入与模型异常提示</h3>
          <div className="mt-3 grid gap-2 lg:grid-cols-2">
            {issues.slice(0, 6).map((issue) => <div key={`${issue.field}-${issue.year}-${issue.message}`} className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{issue.message}</div>)}
            {alerts.slice(0, 6).map((item) => <div key={item.riskId} className={`rounded-md px-3 py-2 text-sm ${item.severity === "red" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{item.year} · {item.title}：{item.recommendedAction}</div>)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
