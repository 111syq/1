import { Project } from "@/types/finance";

const KEY = "bank-agent-workbench-state";

export function saveProjects(projects: Project[], activeProjectId: string, activeScenarioId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify({ projects, activeProjectId, activeScenarioId }));
}

export function loadProjects(): { projects: Project[]; activeProjectId: string; activeScenarioId: string } | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
