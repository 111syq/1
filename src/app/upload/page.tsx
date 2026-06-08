"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ExcelUploadPanel } from "@/components/upload/ExcelUploadPanel";
import { ExcelMappingPreview } from "@/components/upload/ExcelMappingPreview";
import { PageInsightSections } from "@/components/agent/PageInsightSections";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function UploadPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const mapping = useProjectStore((state) => state.excelMapping);
  const result = scenario.forecastResult;
  const last = result?.years.at(-1) ?? "2029E";
  const cards = [
    ["识别 Sheet", `${mapping?.sheets.length ?? 4} 个`, "按 Demo 银行模型结构模拟多情景工作表"],
    ["年份列", `${mapping?.yearColumns.length ?? 6} 组`, "覆盖 2024A-2029E 横向年份结构"],
    ["指标行", `${mapping?.metricRows.length ?? 36} 行`, "优先匹配银行规模、利润、风险、资本字段"],
    ["输入单元格", `${mapping?.inputCells.length ?? 28} 个`, "黄色区域识别为人工输入假设候选"]
  ];
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Excel Mapping</div>
          <h1 className="mt-1 text-2xl font-black text-slate-950">Excel 模型解析</h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
            解析逻辑按照截图中的银行预测模型特征设计：横向年份、分年子列、黄色输入区、绿色计算区、紫色利润区和灰蓝监管资本区。系统会把 Excel 结构映射到当前银行 ForecastResult。
          </p>
        </section>
        <div className="grid gap-3 md:grid-cols-4">
          {cards.map(([label, value, note]) => (
            <section key={label} className="metric-card p-4">
              <div className="text-xs text-slate-500">{label}</div>
              <div className="mt-2 text-2xl font-black text-slate-950">{value}</div>
              <p className="mt-2 text-xs leading-5 text-slate-500">{note}</p>
            </section>
          ))}
        </div>
        <ExcelUploadPanel />
        <ExcelMappingPreview />
        {result ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <TrendChart title="解析后核心规模校验" data={toChartData(result)} lines={[
              { key: "totalAssets", name: "总资产", color: "#0b1f3a" },
              { key: "loanBalance", name: "贷款余额", color: "#008f8c" },
              { key: "depositBalance", name: "存款余额", color: "#7c3aed" }
            ]} />
            <TrendChart title="解析后风险与资本校验" data={toChartData(result)} lines={[
              { key: "nplRatio", name: "不良率(%)", color: "#ef4444" },
              { key: "capitalAdequacyRatio", name: "资本充足率(%)", color: "#0b1f3a" },
              { key: "coreTier1CapitalRatio", name: "核心一级(%)", color: "#008f8c" }
            ]} />
          </div>
        ) : null}
        {result ? (
          <section className="metric-card p-5">
            <h3 className="font-bold text-slate-950">银行模型识别解释</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div className="rounded-md bg-teal-50 p-3 text-sm leading-6 text-teal-800">模型类型：银行经营预测与监管指标分析模型，核心信号包括贷款、存款、不良率、拨备覆盖率和资本充足率。</div>
              <div className="rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">{last} 总资产为 {formatAmount(result.totalAssets[last])}，说明解析结果已和规模预测模块联动。</div>
              <div className="rounded-md bg-amber-50 p-3 text-sm leading-6 text-amber-800">{last} 不良率为 {formatPct(result.nplRatio[last])}，资本充足率为 {formatPct(result.capitalAdequacyRatio[last])}，需在导入后复核监管字段口径。</div>
            </div>
          </section>
        ) : null}
        <PageInsightSections context="mapping" />
      </div>
    </AppShell>
  );
}
