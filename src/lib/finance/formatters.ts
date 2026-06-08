export function safeNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function round2(value: number): number {
  return Math.round((safeNumber(value) + Number.EPSILON) * 100) / 100;
}

export function divide(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return 0;
  return numerator / denominator;
}

export function average(a: number, b: number): number {
  return (safeNumber(a) + safeNumber(b)) / 2;
}

export function formatAmount(value: number): string {
  return `${round2(value).toLocaleString("zh-CN")} 亿元`;
}

export function formatPct(value: number): string {
  return `${(safeNumber(value) * 100).toFixed(2)}%`;
}

export function cagr(start: number, end: number, periods: number): number {
  if (start <= 0 || end <= 0 || periods <= 0) return 0;
  return Math.pow(end / start, 1 / periods) - 1;
}
