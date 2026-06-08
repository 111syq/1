"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ProjectCard } from "@/components/common/ProjectCard";
import { ModelFlowDiagram } from "@/components/common/ModelFlowDiagram";
import { useProjectStore } from "@/lib/store/useProjectStore";

export default function HomePage() {
  const projects = useProjectStore((state) => state.projects);
  const createProject = useProjectStore((state) => state.createProject);
  return (
    <AppShell withAgent={false}>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-950">银行财务预测智能分析工作台 Pro</h1>
            <p className="mt-2 text-slate-600">面向银行/金融机构的经营预测、监管指标分析、中文报告与智能体副驾驶。</p>
          </div>
          <button onClick={createProject} className="rounded-md bg-teal-600 px-4 py-2 text-sm font-semibold text-white">创建新项目</button>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">{projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        <ModelFlowDiagram />
      </div>
    </AppShell>
  );
}
