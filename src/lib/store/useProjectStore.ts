"use client";

import { create } from "zustand";
import { Assumptions, Project, RiskAlert, Scenario, ValidationIssue } from "@/types/finance";
import { ExcelMapping } from "@/types/excel";
import { demoProject } from "@/lib/demo/demoProject";
import { runForecastEngine } from "@/lib/finance/forecastEngine";
import { validateAssumptions, validateForecast } from "@/lib/finance/validator";
import { generateAnalysisReport } from "@/lib/agent/reportAgent";
import { generateRiskAlerts } from "@/lib/agent/riskRules";
import { AgentPageContext } from "@/lib/agent/pageAgent";
import { loadProjects, saveProjects } from "./storage";

export interface ProjectState {
  projects: Project[];
  activeProjectId: string;
  activeScenarioId: string;
  excelMapping: ExcelMapping | null;
  validationIssues: ValidationIssue[];
  riskAlerts: RiskAlert[];
  pageContext: AgentPageContext;
  currentRoute: string;
  uiMode: "client" | "internal";
  agentDrawerOpen: boolean;
  agentPinned: boolean;
  undoStack: Assumptions[];
  lastUpdatedAt: string;
  agentStatus: string;
  hydrate: () => void;
  restoreDemo: () => void;
  createProject: () => void;
  setActiveScenario: (scenarioId: string) => void;
  copyCurrentScenario: () => void;
  setRoute: (route: string) => void;
  setPageContext: (context: AgentPageContext) => void;
  setUiMode: (mode: "client" | "internal") => void;
  openAgentDrawer: () => void;
  closeAgentDrawer: () => void;
  toggleAgentPinned: () => void;
  setExcelMapping: (mapping: ExcelMapping) => void;
  updateAssumption: (field: keyof Assumptions, year: string | null, value: number | string) => void;
  batchAdjust: (field: keyof Assumptions, delta: number) => void;
  applyScenarioShock: (shock: "assetExpansion" | "creditRisk" | "nimCompression" | "capitalShortfall") => void;
  undoLastChange: () => void;
  importAssumptions: (assumptions: Assumptions) => void;
  regenerateReport: () => void;
}

function recalcScenario(scenario: Scenario): { scenario: Scenario; issues: ValidationIssue[]; status: string } {
  const assumptionIssues = validateAssumptions(scenario.assumptions);
  const hasErrors = assumptionIssues.some((issue) => issue.level === "error");
  if (hasErrors) {
    return {
      scenario: { ...scenario, forecastResult: null, analysisReport: null },
      issues: assumptionIssues,
      status: "输入存在非法数据，相关计算已暂停。"
    };
  }
  const forecastResult = runForecastEngine(scenario.assumptions);
  const report = generateAnalysisReport(forecastResult, scenario.assumptions);
  return {
    scenario: { ...scenario, forecastResult, analysisReport: report },
    issues: [...assumptionIssues, ...validateForecast(forecastResult)],
    status: "模型已根据最新假设更新。"
  };
}

function updateActiveScenario(state: ProjectState, updater: (scenario: Scenario) => Scenario, pushUndo = true): Partial<ProjectState> {
  let validationIssues: ValidationIssue[] = state.validationIssues;
  let agentStatus = state.agentStatus;
  let riskAlerts: RiskAlert[] = state.riskAlerts;
  let previousAssumptions: Assumptions | null = null;
  const projects = state.projects.map((project) => {
    if (project.id !== state.activeProjectId) return project;
    return {
      ...project,
      updatedAt: new Date().toISOString(),
      scenarios: project.scenarios.map((scenario) => {
        if (scenario.id !== state.activeScenarioId) return scenario;
        previousAssumptions = structuredClone(scenario.assumptions);
        const recalculated = recalcScenario(updater(scenario));
        validationIssues = recalculated.issues;
        agentStatus = recalculated.status;
        riskAlerts = recalculated.scenario.forecastResult ? generateRiskAlerts(recalculated.scenario.forecastResult) : [];
        return recalculated.scenario;
      })
    };
  });
  saveProjects(projects, state.activeProjectId, state.activeScenarioId);
  const undoStack = pushUndo && previousAssumptions ? [...state.undoStack.slice(-9), previousAssumptions] : state.undoStack;
  return { projects, validationIssues, riskAlerts, undoStack, agentStatus, lastUpdatedAt: new Date().toISOString() };
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [demoProject],
  activeProjectId: demoProject.id,
  activeScenarioId: demoProject.scenarios[0].id,
  excelMapping: null,
  validationIssues: [],
  riskAlerts: demoProject.scenarios[0].forecastResult ? generateRiskAlerts(demoProject.scenarios[0].forecastResult) : [],
  pageContext: "overview",
  currentRoute: "dashboard",
  uiMode: "internal",
  agentDrawerOpen: true,
  agentPinned: true,
  undoStack: [],
  lastUpdatedAt: new Date().toISOString(),
  agentStatus: "Demo 模型已加载，Agent 正在基于银行预测结构生成分析。",
  hydrate: () => {
    const saved = loadProjects();
    if (saved?.projects?.length) {
      const project = saved.projects.find((item) => item.id === saved.activeProjectId) ?? saved.projects[0];
      const scenario = project.scenarios.find((item) => item.id === saved.activeScenarioId) ?? project.scenarios[0];
      set({
        ...saved,
        currentRoute: "dashboard",
        riskAlerts: scenario?.forecastResult ? generateRiskAlerts(scenario.forecastResult) : [],
        uiMode: "internal",
        agentDrawerOpen: true,
        agentPinned: true,
        lastUpdatedAt: new Date().toISOString(),
        agentStatus: "已从本地存储恢复项目状态，Agent 已基于当前 ForecastResult 更新分析。"
      });
    }
  },
  restoreDemo: () => {
    saveProjects([demoProject], demoProject.id, demoProject.scenarios[0].id);
    set({
      projects: [demoProject],
      activeProjectId: demoProject.id,
      activeScenarioId: demoProject.scenarios[0].id,
      excelMapping: null,
      validationIssues: [],
      riskAlerts: demoProject.scenarios[0].forecastResult ? generateRiskAlerts(demoProject.scenarios[0].forecastResult) : [],
      uiMode: "internal",
      agentDrawerOpen: true,
      agentPinned: true,
      undoStack: [],
      lastUpdatedAt: new Date().toISOString(),
      agentStatus: "已恢复 Demo 默认数据，模型已重新计算。"
    });
  },
  createProject: () =>
    set((state) => {
      const id = `project-${Date.now()}`;
      const clonedScenario = {
        ...demoProject.scenarios[0],
        id: `scenario-${Date.now()}`,
        projectId: id,
        name: "Base Case",
        assumptions: { ...demoProject.scenarios[0].assumptions, companyName: "新建银行项目", scenarioName: "Base Case" }
      };
      const recalculated = recalcScenario(clonedScenario);
      const project: Project = {
        id,
        name: "新建银行预测项目",
        companyName: "新建银行项目",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        scenarios: [recalculated.scenario]
      };
      const projects = [...state.projects, project];
      saveProjects(projects, id, clonedScenario.id);
      return { projects, activeProjectId: id, activeScenarioId: clonedScenario.id, validationIssues: recalculated.issues, riskAlerts: recalculated.scenario.forecastResult ? generateRiskAlerts(recalculated.scenario.forecastResult) : [], agentStatus: "新项目已创建并加载默认银行预测假设。", lastUpdatedAt: new Date().toISOString() };
    }),
  setActiveScenario: (scenarioId) =>
    set((state) => {
      saveProjects(state.projects, state.activeProjectId, scenarioId);
      const project = state.projects.find((item) => item.id === state.activeProjectId) ?? state.projects[0];
      const scenario = project.scenarios.find((item) => item.id === scenarioId);
      return { activeScenarioId: scenarioId, riskAlerts: scenario?.forecastResult ? generateRiskAlerts(scenario.forecastResult) : [], agentStatus: "情景已切换，Agent 已基于当前 ForecastResult 更新分析。", lastUpdatedAt: new Date().toISOString() };
    }),
  copyCurrentScenario: () =>
    set((state) => {
      const projects = state.projects.map((project) => {
        if (project.id !== state.activeProjectId) return project;
        const current = project.scenarios.find((item) => item.id === state.activeScenarioId) ?? project.scenarios[0];
        const id = `scenario-copy-${Date.now()}`;
        const copy: Scenario = {
          ...structuredClone(current),
          id,
          name: `${current.name} 副本`,
          type: "custom",
          assumptions: { ...structuredClone(current.assumptions), scenarioName: `${current.assumptions.scenarioName} 副本` }
        };
        return { ...project, updatedAt: new Date().toISOString(), scenarios: [...project.scenarios, copy] };
      });
      const project = projects.find((item) => item.id === state.activeProjectId) ?? projects[0];
      const copied = project.scenarios.at(-1);
      const activeScenarioId = copied?.id ?? state.activeScenarioId;
      saveProjects(projects, state.activeProjectId, activeScenarioId);
      return {
        projects,
        activeScenarioId,
        riskAlerts: copied?.forecastResult ? generateRiskAlerts(copied.forecastResult) : [],
        agentStatus: "已复制当前情景，可在数据输入中心继续调整。",
        lastUpdatedAt: new Date().toISOString()
      };
    }),
  setPageContext: (context) => set({ pageContext: context }),
  setRoute: (route) => set({ currentRoute: route }),
  setUiMode: (mode) => set({ uiMode: mode, agentDrawerOpen: mode === "internal", agentPinned: mode === "internal" }),
  openAgentDrawer: () => set({ agentDrawerOpen: true }),
  closeAgentDrawer: () => set({ agentDrawerOpen: false, agentPinned: false }),
  toggleAgentPinned: () => set((state) => ({ agentPinned: !state.agentPinned, agentDrawerOpen: true })),
  setExcelMapping: (mapping) => set({ excelMapping: mapping, agentStatus: "Excel 结构已识别，Agent 已更新数据摘要。", lastUpdatedAt: new Date().toISOString() }),
  updateAssumption: (field, year, value) =>
    set((state) =>
      updateActiveScenario(state, (scenario) => {
        const numeric = typeof value === "string" && value.trim() !== "" ? Number(value) : typeof value === "number" ? value : Number.NaN;
        if (year) {
          const current = (scenario.assumptions[field] ?? {}) as Record<string, number>;
          return { ...scenario, assumptions: { ...scenario.assumptions, [field]: { ...current, [year]: numeric } } };
        }
        return { ...scenario, assumptions: { ...scenario.assumptions, [field]: value } };
      })
    ),
  batchAdjust: (field, delta) =>
    set((state) =>
      updateActiveScenario(state, (scenario) => {
        const current = (scenario.assumptions[field] ?? {}) as Record<string, number>;
        const updated = Object.fromEntries(Object.entries(current).map(([year, value]) => [year, Number(value) + delta]));
        return { ...scenario, assumptions: { ...scenario.assumptions, [field]: updated } };
      })
    ),
  applyScenarioShock: (shock) =>
    set((state) =>
      updateActiveScenario(state, (scenario) => {
        const a = structuredClone(scenario.assumptions);
        const adjust = (field: keyof Assumptions, delta: number) => {
          const current = (a[field] ?? {}) as Record<string, number>;
          (a as unknown as Record<string, Record<string, number>>)[field] = Object.fromEntries(Object.entries(current).map(([year, value]) => [year, Math.max(0, Number(value) + delta)]));
        };
        if (shock === "assetExpansion") {
          adjust("totalAssetsGrowthByYear", 0.015);
          adjust("loanGrowthByYear", 0.02);
          adjust("riskWeightedAssetsGrowthByYear", 0.018);
        }
        if (shock === "creditRisk") {
          adjust("nplRatioByYear", 0.002);
          adjust("specialMentionLoanRatioByYear", 0.003);
          adjust("provisionCoverageRatioByYear", 0.1);
        }
        if (shock === "nimCompression") {
          adjust("earningAssetYieldByYear", -0.002);
          adjust("netInterestMarginByYear", -0.002);
          adjust("interestBearingLiabilityCostByYear", 0.001);
        }
        if (shock === "capitalShortfall") {
          adjust("capitalAdequacyRatioByYear", -0.006);
          adjust("coreTier1CapitalRatioByYear", -0.004);
        }
        return { ...scenario, assumptions: a };
      })
    ),
  undoLastChange: () =>
    set((state) => {
      const last = state.undoStack.at(-1);
      if (!last) return state;
      return {
        ...updateActiveScenario({ ...state, undoStack: state.undoStack.slice(0, -1) }, (scenario) => ({ ...scenario, assumptions: last }), false),
        undoStack: state.undoStack.slice(0, -1),
        agentStatus: "已撤销最近一次修改，并基于恢复后的输入重新生成分析。"
      };
    }),
  importAssumptions: (assumptions) =>
    set((state) =>
      updateActiveScenario(state, (scenario) => ({
        ...scenario,
        assumptions: { ...assumptions, companyName: assumptions.companyName || scenario.assumptions.companyName }
      }))
    ),
  regenerateReport: () =>
    set((state) =>
      updateActiveScenario(state, (scenario) => {
        if (!scenario.forecastResult) return scenario;
        return { ...scenario, analysisReport: generateAnalysisReport(scenario.forecastResult, scenario.assumptions) };
      })
    ),
}));

export function selectActiveScenario(state: ProjectState): Scenario {
  const project = state.projects.find((item) => item.id === state.activeProjectId) ?? state.projects[0];
  return project.scenarios.find((item) => item.id === state.activeScenarioId) ?? project.scenarios[0];
}

export function selectActiveProject(state: ProjectState): Project {
  return state.projects.find((item) => item.id === state.activeProjectId) ?? state.projects[0];
}
