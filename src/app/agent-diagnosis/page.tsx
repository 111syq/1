"use client";

import { AppShell } from "@/components/layout/AppShell";
import { AgentChatPanel } from "@/components/agent/AgentChatPanel";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { formatAmount, formatPct } from "@/lib/finance/formatters";

export default function AgentDiagnosisPage() {
  const scenario = useProjectStore(selectActiveScenario);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const r = scenario.forecastResult;
  if (!r) return <AppShell><div className="metric-card p-5 text-red-700">输入异常，智能体诊断暂停。</div></AppShell>;
  const last = r.years.at(-1) ?? r.years[0];
  const cards = [
    {
      name: "数据理解 Agent",
      task: "识别模型类型、年份结构、指标和业务条线。",
      input: `${r.allYears.join("、")}；贷款、存款、不良、拨备、资本充足率、业务条线。`,
      output: `该模型属于银行经营预测与监管指标分析模型，${last} 总资产为 ${formatAmount(r.totalAssets[last])}。`,
      rule: "银行指标命中 + 横向年份 + 情景列 + 监管资本字段。",
      limit: "若 Excel 颜色或合并单元格缺失，需人工复核 mapping。"
    },
    {
      name: "经营分析 Agent",
      task: "分析资产、贷款、存款、收入和利润变化。",
      input: `总资产 ${formatAmount(r.totalAssets[last])}，贷款 ${formatAmount(r.loanBalance[last])}，存款 ${formatAmount(r.depositBalance[last])}。`,
      output: `模型显示规模扩张，${last} 贷款存款比为 ${formatPct(r.loanToDepositRatio[last])}。`,
      rule: "资产 CAGR、贷款/存款匹配、贷存比和收入利润联动。",
      limit: "暂未接入真实客户经营计划和监管沟通口径。"
    },
    {
      name: "风险分析 Agent",
      task: "分析不良、拨备、信用成本、逾期和关注类贷款。",
      input: `${last} 不良率 ${formatPct(r.nplRatio[last])}，不良余额 ${formatAmount(r.nplBalance[last])}。`,
      output: `不良率下降不代表风险确定下降，需同步看不良余额和关注类贷款占比 ${formatPct(r.specialMentionLoanRatio[last])}。`,
      rule: "不良率、不良余额、拨备覆盖率、信用成本率阈值和趋势。",
      limit: "无法替代逐户资产质量尽调。"
    },
    {
      name: "资本分析 Agent",
      task: "分析核心一级资本、资本充足率、RWA 和资本缺口。",
      input: `${last} 资本充足率 ${formatPct(r.capitalAdequacyRatio[last])}，资本缺口 ${formatAmount(r.capitalGap[last])}。`,
      output: `资产扩张会消耗资本安全边际，需验证资本补充计划。`,
      rule: "资本充足率红线、目标资本缺口、RWA 增速和净资本增速。",
      limit: "资本工具发行、分红政策和监管批复需外部信息补充。"
    },
    {
      name: "情景分析 Agent",
      task: "对比 Base / Upside / Downside / A 场景。",
      input: `当前情景：${scenario.name}。`,
      output: `${last} 净利润为 ${formatAmount(r.netProfit[last])}，资本充足率为 ${formatPct(r.capitalAdequacyRatio[last])}。`,
      rule: "末年总资产、净利润、不良率、资本充足率和 ROE 对比。",
      limit: "情景概率和宏观假设尚需客户确认。"
    },
    {
      name: "报告生成 Agent",
      task: "生成管理层摘要、PPT 要点和尽调问题。",
      input: `ForecastResult、riskAlerts ${alerts.length} 条、当前情景假设。`,
      output: `推荐汇报重点：规模扩张、盈利改善、资产质量、资本约束和业务条线贡献。`,
      rule: "结论先行 + 数据依据 + 管理含义 + 建议动作。",
      limit: "报告是管理层讨论材料，不构成投资买卖建议。"
    }
  ];
  return (
    <AppShell>
      <div className="space-y-5">
        <section className="metric-card p-5">
          <div className="text-xs font-semibold uppercase text-teal-700">Agent Diagnosis</div>
          <h1 className="mt-1 text-2xl font-black text-slate-950">智能体诊断</h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">展示六类规则型财务分析 Agent 的任务、输入数据、输出结论、触发规则、可解释性和局限性。所有输出均基于当前情景和 ForecastResult 动态生成。</p>
        </section>
        <div className="grid gap-4 xl:grid-cols-2">
          {cards.map((card) => (
            <section key={card.name} className="metric-card p-5">
              <h3 className="font-bold text-slate-950">{card.name}</h3>
              <div className="mt-3 grid gap-2 text-sm leading-6 text-slate-700">
                <p><b>任务：</b>{card.task}</p>
                <p><b>输入数据：</b>{card.input}</p>
                <p><b>输出结论：</b>{card.output}</p>
                <p><b>触发规则：</b>{card.rule}</p>
                <p><b>局限性：</b>{card.limit}</p>
              </div>
            </section>
          ))}
        </div>
        <AgentChatPanel />
      </div>
    </AppShell>
  );
}
