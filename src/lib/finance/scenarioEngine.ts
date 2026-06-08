import { Assumptions } from "@/types/finance";

export function cloneScenarioAssumptions(base: Assumptions, scenarioName: string, shift: number): Assumptions {
  const bump = (map: Record<string, number>, cap = 1) =>
    Object.fromEntries(Object.entries(map).map(([year, value]) => [year, Math.min(cap, Math.max(0, value + shift))]));
  return {
    ...base,
    scenarioName,
    totalAssetsGrowthByYear: bump(base.totalAssetsGrowthByYear),
    loanGrowthByYear: bump(base.loanGrowthByYear),
    depositGrowthByYear: bump(base.depositGrowthByYear),
    operatingIncomeGrowthByYear: bump(base.operatingIncomeGrowthByYear),
    nplRatioByYear: bump(base.nplRatioByYear, 1)
  };
}
