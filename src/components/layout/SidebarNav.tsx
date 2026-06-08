"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, Bot, BriefcaseBusiness, Building2, ClipboardCheck, Database, Download, FileText, Gauge, Landmark, LineChart, ShieldAlert, Table2, Upload } from "lucide-react";

const groups = [
  {
    title: "模型输入",
    items: [
      { href: "/dashboard", label: "总览驾驶舱", icon: Gauge },
      { href: "/data-input", label: "数据输入中心", icon: Database },
      { href: "/excel-mapping", label: "Excel 模型解析", icon: Upload },
      { href: "/forecast-model", label: "预测模型表", icon: Table2 }
    ]
  },
  {
    title: "经营分析",
    items: [
      { href: "/balance-sheet", label: "资产负债分析", icon: Building2 },
      { href: "/pnl-analysis", label: "收入利润分析", icon: LineChart },
      { href: "/risk-provision", label: "风险与拨备分析", icon: ShieldAlert },
      { href: "/capital-adequacy", label: "资本充足性分析", icon: Landmark },
      { href: "/business-lines", label: "业务条线分析", icon: BriefcaseBusiness },
      { href: "/scenario-analysis", label: "情景对比分析", icon: BarChart3 }
    ]
  },
  {
    title: "智能体输出",
    items: [
      { href: "/agent-diagnosis", label: "智能体诊断", icon: Bot },
      { href: "/management-report", label: "管理层报告", icon: FileText }
    ]
  },
  {
    title: "模型治理",
    items: [
      { href: "/model-audit", label: "模型匹配度校验", icon: ClipboardCheck },
      { href: "/export-center", label: "导出中心", icon: Download }
    ]
  }
];

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <aside className="fixed left-0 top-0 z-20 h-screen w-60 overflow-y-auto border-r border-slate-800 bg-[#0b1f3a] text-white">
      <div className="px-5 py-5">
        <div className="text-sm text-teal-200">Finance Agent</div>
        <div className="mt-1 text-lg font-bold">银行预测 Pro</div>
      </div>
      <nav className="space-y-5 px-3 pb-8">
        {groups.map((group) => (
          <section key={group.title}>
            <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{group.title}</div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${active ? "bg-teal-500 text-white" : "text-slate-200 hover:bg-slate-800"}`}>
                    <Icon size={16} />
                    <span className="truncate">{item.label}</span>
                    {active ? <Activity size={12} className="ml-auto" /> : null}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
