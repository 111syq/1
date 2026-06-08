"use client";

import { Bot, CircleAlert, PanelRightClose, PanelRightOpen, Pin, PinOff, Sparkles, X } from "lucide-react";
import { useMemo } from "react";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";
import { generatePageAgentOutput, toAgentInsights } from "@/lib/agent/pageAgent";
import { AgentChatPanel } from "@/components/agent/AgentChatPanel";

const pageNames: Record<string, string> = {
  overview: "总览驾驶舱",
  input: "数据输入中心",
  mapping: "Excel 模型解析",
  forecast: "预测模型表",
  balance: "资产负债分析",
  profit: "收入利润分析",
  risk: "风险与拨备分析",
  capital: "资本充足性分析",
  business: "业务条线分析",
  scenario: "情景对比分析",
  diagnosis: "智能体诊断",
  report: "管理层报告",
  audit: "模型匹配度校验",
  export: "导出中心"
};

export function AgentDrawer() {
  const scenario = useProjectStore(selectActiveScenario);
  const status = useProjectStore((state) => state.agentStatus);
  const issues = useProjectStore((state) => state.validationIssues);
  const alerts = useProjectStore((state) => state.riskAlerts);
  const pageContext = useProjectStore((state) => state.pageContext);
  const open = useProjectStore((state) => state.agentDrawerOpen);
  const pinned = useProjectStore((state) => state.agentPinned);
  const openAgentDrawer = useProjectStore((state) => state.openAgentDrawer);
  const closeAgentDrawer = useProjectStore((state) => state.closeAgentDrawer);
  const toggleAgentPinned = useProjectStore((state) => state.toggleAgentPinned);
  const insights = useMemo(() => {
    return toAgentInsights(generatePageAgentOutput(pageContext, scenario.assumptions, scenario.forecastResult, alerts));
  }, [alerts, pageContext, scenario.assumptions, scenario.forecastResult]);

  if (!open) {
    return (
      <button onClick={openAgentDrawer} className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#0b1f3a] px-4 py-3 text-sm font-semibold text-white shadow-xl hover:bg-[#12395f]">
        <Bot size={18} />
        打开财务分析副驾驶
      </button>
    );
  }

  return (
    <aside className={`${pinned ? "fixed" : "fixed shadow-2xl"} right-0 top-0 z-40 flex h-screen w-[420px] flex-col border-l border-slate-200 bg-white`}>
      <div className="border-b border-slate-200 bg-[#0b1f3a] px-4 py-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-teal-100">
            <Bot size={18} />
            Agent Drawer
          </div>
          <div className="flex items-center gap-1">
            <button title={pinned ? "取消固定" : "固定到右侧"} onClick={toggleAgentPinned} className="rounded p-1.5 hover:bg-white/10">{pinned ? <PinOff size={16} /> : <Pin size={16} />}</button>
            <button title="关闭" onClick={closeAgentDrawer} className="rounded p-1.5 hover:bg-white/10"><X size={16} /></button>
          </div>
        </div>
        <div className="mt-2 text-lg font-bold">财务分析副驾驶 · {pageNames[pageContext]}</div>
        <div className="mt-1 text-xs text-teal-100">当前情景：{scenario.name}</div>
        <div className="mt-2 rounded-md bg-white/10 px-3 py-2 text-xs">{status}</div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {issues.some((issue) => issue.level === "error") ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <div className="mb-1 flex items-center gap-2 font-semibold"><CircleAlert size={16} />计算已暂停</div>
            {issues.filter((issue) => issue.level === "error").slice(0, 3).map((issue) => <div key={`${issue.field}-${issue.year}`}>{issue.message}</div>)}
          </div>
        ) : null}
        {insights.map((item, index) => (
          <section key={`${item.title}-${index}`} className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-700">{item.category}</span>
              <Sparkles size={14} className="text-teal-600" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{item.content}</p>
          </section>
        ))}
        <div className="rounded-md border border-slate-200 bg-white">
          <AgentChatPanel compact />
        </div>
      </div>
      <div className="border-t border-slate-200 p-3 text-xs text-slate-500">
        {pinned ? <span className="inline-flex items-center gap-1"><PanelRightClose size={14} />已固定，页面为三栏布局</span> : <span className="inline-flex items-center gap-1"><PanelRightOpen size={14} />浮层模式，不占用主工作区</span>}
      </div>
    </aside>
  );
}
