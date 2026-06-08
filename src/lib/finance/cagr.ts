export interface SafeCagrResult {
  value: number | null;
  label: string;
  valid: boolean;
  reason: string;
}

export function safeCagr(startValue: number, endValue: number, periods: number): SafeCagrResult {
  if (!Number.isFinite(startValue) || !Number.isFinite(endValue) || periods <= 0) {
    return { value: null, label: "不可计算", valid: false, reason: "输入值或期间数无效，CAGR 不具备解释意义" };
  }
  if (startValue <= 0) {
    return { value: null, label: "基数异常", valid: false, reason: "起始值为负数或零，CAGR 不具备解释意义" };
  }
  if (Math.abs(startValue) < 1) {
    return { value: null, label: "低基数不适用", valid: false, reason: "起始值过低，CAGR 易失真" };
  }
  const value = Math.pow(endValue / startValue, 1 / periods) - 1;
  if (!Number.isFinite(value) || Math.abs(value) > 1) {
    return { value: null, label: "低基数不适用", valid: false, reason: "CAGR 绝对值超过 100%，咨询汇报中不直接展示" };
  }
  return { value, label: `${(value * 100).toFixed(2)}%`, valid: true, reason: "按期初与期末值计算" };
}
