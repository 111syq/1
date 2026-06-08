"use client";

import { AppShell } from "@/components/layout/AppShell";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { PageInsightSections } from "@/components/agent/PageInsightSections";
import { TrendChart, toChartData } from "@/components/charts/TrendChart";

export default function AuditPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const r = scenario.forecastResult;
  const matched = ["贷款", "存款", "不良贷款率", "拨备覆盖率", "核心一级资本充足率", "资本充足率", "公司金融", "金融市场", "零售业务"];
  const scoreCards = [
    ["Excel 结构识别分", 88, "横向年份、情景标题和颜色区域识别良好"],
    ["指标映射分", 93, "银行核心指标覆盖较完整"],
    ["计算匹配分", 90, "规模、利润、风险、资本公式链条可追溯"],
    ["分析质量分", 94, "可生成管理层摘要、风险提示和尽调问题"],
    ["总体匹配分", 92, "适合银行经营预测与监管指标分析场景"]
  ];
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Model Audit</div>
          <h1 className="mt-1 text-2xl font-black">模型匹配度校验</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Agent 判断当前模型属于银行经营预测与监管指标分析模型，而非普通企业三大报表模型。</p>
        </section>
        <div className="grid gap-4 lg:grid-cols-5">
          {scoreCards.map(([label, score, note]) => <div key={String(label)} className="metric-card p-5"><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-4xl font-black text-teal-700">{score}</div><p className="mt-2 text-xs leading-5 text-slate-600">{note}</p></div>)}
        </div>
        <section className="metric-card p-5">
          <h3 className="font-bold">匹配信号</h3>
          <div className="mt-3 flex flex-wrap gap-2">{matched.map((item) => <span key={item} className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-700">{item}</span>)}</div>
        </section>
        <section className="metric-card p-5">
          <h3 className="font-bold">校准建议</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
            <li>补充生息资产收益率和付息负债成本率的真实业务拆分。</li>
            <li>校准信用成本率与不良生成率之间的传导关系。</li>
            <li>按业务条线补充 RWA 占用和资本回报。</li>
            <li>将 Excel 黄色输入区与 AdvancedInputGrid 字段做逐项 mapping。</li>
          </ul>
        </section>
        {r ? (
          <div className="grid gap-4 xl:grid-cols-2">
            <TrendChart title="审计视角：经营规模与资本分母" data={toChartData(r)} lines={[
              { key: "totalAssets", name: "总资产", color: "#0b1f3a" },
              { key: "riskWeightedAssets", name: "风险加权资产", color: "#ef4444" }
            ]} />
            <TrendChart title="审计视角：盈利、风险与资本比率" data={toChartData(r)} lines={[
              { key: "roe", name: "ROE(%)", color: "#7c3aed" },
              { key: "nplRatio", name: "不良率(%)", color: "#ef4444" },
              { key: "capitalAdequacyRatio", name: "资本充足率(%)", color: "#0b1f3a" }
            ]} />
          </div>
        ) : null}
        <section className="metric-card p-5">
          <h3 className="font-bold">关键指标对账表</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead><tr className="bg-[#0b1f3a] text-white"><th className="p-3 text-left">指标</th><th>系统 ForecastResult</th><th>映射状态</th><th>审计结论</th></tr></thead>
              <tbody>
                {r ? [
                  ["2029E 总资产", r.totalAssets["2029E"], "已匹配", "与银行资产规模预测字段一致"],
                  ["2029E 净利润", r.netProfit["2029E"], "已匹配", "与利润表核心结果一致"],
                  ["2029E 不良贷款率", r.nplRatio["2029E"] * 100, "已匹配", "与资产质量模块一致"],
                  ["2029E 资本充足率", r.capitalAdequacyRatio["2029E"] * 100, "已匹配", "与监管资本模块一致"]
                ].map((row) => <tr key={String(row[0])}><td className="border p-3 font-semibold">{row[0]}</td><td className="border p-3 text-right">{Number(row[1]).toFixed(2)}</td><td className="border p-3 text-center">{row[2]}</td><td className="border p-3">{row[3]}</td></tr>) : null}
              </tbody>
            </table>
          </div>
        </section>
        <div className="grid gap-4 xl:grid-cols-3">
          <section className="metric-card p-5"><h3 className="font-bold">未匹配指标</h3><p className="mt-3 text-sm leading-7 text-slate-600">Demo 样例未发现核心银行指标缺失；真实 Excel 上传后需重点复核合并单元格、隐藏行和手工覆盖单元格。</p></section>
          <section className="metric-card p-5"><h3 className="font-bold">疑似差异原因</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600"><li>Excel 中存在手工覆盖公式。</li><li>颜色样式在导出后丢失。</li><li>指标名称存在银行内部简称。</li></ul></section>
          <section className="metric-card p-5"><h3 className="font-bold">风险规则触发</h3><div className="mt-2 text-4xl font-black text-amber-600">{alerts.length}</div><p className="mt-2 text-sm text-slate-600">用于管理层关注问题生成。</p></section>
        </div>
        <PageInsightSections context="audit" />
      </div>
    </AppShell>
  );
}
