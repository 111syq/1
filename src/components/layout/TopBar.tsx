"use client";

import { Bot, Download, RefreshCcw, RotateCcw } from "lucide-react";
import { usePathname } from "next/navigation";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";

const pageTitles: Record<string, string> = {
  "/dashboard": "总览驾驶舱",
  "/data-input": "数据输入中心",
  "/excel-mapping": "Excel 模型解析",
  "/forecast-model": "预测模型表",
  "/balance-sheet": "资产负债分析",
  "/pnl-analysis": "收入利润分析",
  "/risk-provision": "风险与拨备分析",
  "/capital-adequacy": "资本充足性分析",
  "/business-lines": "业务条线分析",
  "/scenario-analysis": "情景对比分析",
  "/agent-diagnosis": "智能体诊断",
  "/management-report": "管理层报告",
  "/model-audit": "模型匹配度校验",
  "/export-center": "导出中心"
};

export function TopBar() {
  const scenario = useProjectStore(selectActiveScenario);
  const restoreDemo = useProjectStore((state) => state.restoreDemo);
  const regenerateReport = useProjectStore((state) => state.regenerateReport);
  const lastUpdatedAt = useProjectStore((state) => state.lastUpdatedAt);
  const uiMode = useProjectStore((state) => state.uiMode);
  const setUiMode = useProjectStore((state) => state.setUiMode);
  const openAgentDrawer = useProjectStore((state) => state.openAgentDrawer);
  const pathname = usePathname();
  const pageTitle = pageTitles[pathname] ?? "工作台";
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur">
      <div>
        <div className="text-xs text-slate-500">银行预测工作台 / {pageTitle}</div>
        <div className="font-semibold text-slate-900">当前情景：{scenario.name}</div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500">最后更新时间：{new Date(lastUpdatedAt).toLocaleString("zh-CN")}</span>
        <div className="flex rounded-md border border-slate-300 p-0.5 text-xs">
          <button onClick={() => setUiMode("client")} className={`rounded px-2 py-1 ${uiMode === "client" ? "bg-[#0b1f3a] text-white" : "text-slate-600"}`}>客户汇报</button>
          <button onClick={() => setUiMode("internal")} className={`rounded px-2 py-1 ${uiMode === "internal" ? "bg-[#0b1f3a] text-white" : "text-slate-600"}`}>内部工作</button>
        </div>
        <button onClick={openAgentDrawer} className="flex items-center gap-2 rounded-md border border-teal-300 px-3 py-2 text-sm text-teal-700 hover:bg-teal-50">
          <Bot size={16} />
          打开副驾驶
        </button>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
          <Download size={16} />
          导出当前页
        </button>
        <button onClick={regenerateReport} className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
          <RefreshCcw size={16} />
          重新生成报告
        </button>
        <button onClick={restoreDemo} className="flex items-center gap-2 rounded-md bg-[#0b1f3a] px-3 py-2 text-sm text-white hover:bg-[#13375f]">
          <RotateCcw size={16} />
          恢复 Demo
        </button>
      </div>
    </header>
  );
}
