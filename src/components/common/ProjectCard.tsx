"use client";

import Link from "next/link";
import { Project } from "@/types/finance";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href="/dashboard" className="metric-card block p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="text-sm text-teal-700">{project.companyName}</div>
      <h2 className="mt-2 text-xl font-bold text-slate-900">{project.name}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">内置银行指标字典、横向年份预测、监管指标、中文 Agent 分析和实时报告。</p>
      <div className="mt-4 text-xs text-slate-500">更新时间：{new Date(project.updatedAt).toLocaleString("zh-CN")}</div>
    </Link>
  );
}
