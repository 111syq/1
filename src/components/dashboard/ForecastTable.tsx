"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, FunctionSquare } from "lucide-react";
import { ForecastResult } from "@/types/finance";
import { formatPct } from "@/lib/finance/formatters";

type MetricKey = keyof ForecastResult;
type Row = { label: string; key: MetricKey; type: "amount" | "percent"; tone: string; formula: string };

const groups: Array<{ id: string; label: string; tone: string; rows: Row[] }> = [
  {
    id: "balance",
    label: "1. 资产负债规模",
    tone: "bg-emerald-100",
    rows: [
      { label: "总资产", key: "totalAssets", type: "amount", tone: "bg-emerald-50", formula: "直接输入或上一年总资产 × (1+总资产增速)" },
      { label: "贷款余额", key: "loanBalance", type: "amount", tone: "bg-emerald-50", formula: "直接输入或上一年贷款余额 × (1+贷款增速)" },
      { label: "存款余额", key: "depositBalance", type: "amount", tone: "bg-emerald-50", formula: "直接输入或上一年存款余额 × (1+存款增速)" },
      { label: "生息资产", key: "earningAssets", type: "amount", tone: "bg-emerald-50", formula: "直接输入；默认按总资产结构测算" },
      { label: "付息负债", key: "interestBearingLiabilities", type: "amount", tone: "bg-emerald-50", formula: "直接输入；默认按存款结构测算" },
      { label: "所有者权益", key: "equity", type: "amount", tone: "bg-emerald-50", formula: "上一年权益 + 当年净利润" }
    ]
  },
  {
    id: "profit",
    label: "2. 收入利润",
    tone: "bg-purple-100",
    rows: [
      { label: "利息收入", key: "interestIncome", type: "amount", tone: "bg-purple-50", formula: "平均生息资产 × 生息资产收益率" },
      { label: "利息支出", key: "interestExpense", type: "amount", tone: "bg-purple-50", formula: "平均付息负债 × 付息负债成本率" },
      { label: "利息净收入", key: "netInterestIncome", type: "amount", tone: "bg-purple-50", formula: "利息收入 - 利息支出" },
      { label: "手续费及佣金净收入", key: "feeCommissionNetIncome", type: "amount", tone: "bg-purple-50", formula: "直接输入或业务规模 × 手续费率" },
      { label: "营业收入", key: "operatingIncome", type: "amount", tone: "bg-purple-50", formula: "利息净收入 + 手续费净收入 + 其他非息收入" },
      { label: "营业支出", key: "operatingExpense", type: "amount", tone: "bg-purple-50", formula: "营业收入 × 成本收入比" },
      { label: "拨备前利润", key: "preProvisionProfit", type: "amount", tone: "bg-purple-50", formula: "营业收入 - 营业支出" },
      { label: "信用减值损失", key: "creditImpairmentLoss", type: "amount", tone: "bg-purple-50", formula: "直接输入或参考拨备支出" },
      { label: "税前利润", key: "profitBeforeTax", type: "amount", tone: "bg-purple-50", formula: "拨备前利润 - 拨备支出" },
      { label: "净利润", key: "netProfit", type: "amount", tone: "bg-purple-100", formula: "税前利润 - 所得税" }
    ]
  },
  {
    id: "risk",
    label: "3. 资产质量",
    tone: "bg-rose-100",
    rows: [
      { label: "不良贷款率", key: "nplRatio", type: "percent", tone: "bg-rose-50", formula: "不良贷款余额 / 贷款余额" },
      { label: "不良贷款余额", key: "nplBalance", type: "amount", tone: "bg-rose-50", formula: "贷款余额 × 不良贷款率" },
      { label: "拨备覆盖率", key: "provisionCoverageRatio", type: "percent", tone: "bg-rose-50", formula: "拨备余额 / 不良贷款余额" },
      { label: "贷款拨备率", key: "loanProvisionRatio", type: "percent", tone: "bg-rose-50", formula: "拨备余额 / 贷款余额" },
      { label: "信用成本率", key: "creditCostRatio", type: "percent", tone: "bg-rose-50", formula: "拨备支出 / 平均贷款余额" }
    ]
  },
  {
    id: "capital",
    label: "4. 资本充足",
    tone: "bg-slate-200",
    rows: [
      { label: "核心一级资本净额", key: "coreTier1Capital", type: "amount", tone: "bg-slate-100", formula: "核心一级资本充足率 × 风险加权资产" },
      { label: "风险加权资产", key: "riskWeightedAssets", type: "amount", tone: "bg-slate-100", formula: "直接输入或按 RWA 增速预测" },
      { label: "核心一级资本充足率", key: "coreTier1CapitalRatio", type: "percent", tone: "bg-slate-100", formula: "核心一级资本净额 / 风险加权资产" },
      { label: "一级资本充足率", key: "tier1CapitalRatio", type: "percent", tone: "bg-slate-100", formula: "一级资本净额 / 风险加权资产" },
      { label: "资本充足率", key: "capitalAdequacyRatio", type: "percent", tone: "bg-slate-100", formula: "资本净额 / 风险加权资产" },
      { label: "资本缺口", key: "capitalGap", type: "amount", tone: "bg-slate-100", formula: "max(目标资本充足率 × RWA - 资本净额, 0)" }
    ]
  },
  {
    id: "business",
    label: "5. 业务条线",
    tone: "bg-amber-100",
    rows: [
      { label: "公司金融收入", key: "corporateBankingRevenue", type: "amount", tone: "bg-amber-50", formula: "公司金融条线收入" },
      { label: "公司金融净利润", key: "corporateBankingNetProfit", type: "amount", tone: "bg-amber-50", formula: "公司金融条线净利润" },
      { label: "金融市场收入", key: "financialMarketRevenue", type: "amount", tone: "bg-amber-50", formula: "金融市场条线收入" },
      { label: "金融市场净利润", key: "financialMarketNetProfit", type: "amount", tone: "bg-amber-50", formula: "金融市场条线净利润" },
      { label: "零售业务收入", key: "retailBankingRevenue", type: "amount", tone: "bg-amber-50", formula: "零售条线收入" },
      { label: "零售业务净利润", key: "retailBankingNetProfit", type: "amount", tone: "bg-amber-50", formula: "零售条线净利润" }
    ]
  }
];

function metricMap(result: ForecastResult, key: MetricKey): Record<string, number> {
  return result[key] as Record<string, number>;
}

export function ForecastTable({ result }: { result: ForecastResult }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  return (
    <section className="metric-card overflow-hidden p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Forecast Model · 银行经营预测模型表</h3>
          <p className="mt-1 text-xs text-slate-500">支持横向滚动、冻结指标列、分组展开/收起和公式口径提示。</p>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="rounded bg-yellow-100 px-2 py-1">黄色：输入</span>
          <span className="rounded bg-emerald-100 px-2 py-1">绿色：计算</span>
          <span className="rounded bg-purple-100 px-2 py-1">紫色：利润</span>
          <span className="rounded bg-slate-200 px-2 py-1">灰蓝：资本</span>
        </div>
      </div>
      <div className="max-h-[70vh] overflow-auto border border-slate-300">
        <table className="min-w-[2600px] border-collapse text-xs">
          <thead className="sticky top-0 z-30">
            <tr>
              <th className="sticky left-0 z-40 min-w-60 border border-slate-300 bg-[#0b1f3a] px-3 py-3 text-left text-white">指标名称</th>
              {result.allYears.map((year) => <th key={year} colSpan={6} className={`border border-slate-300 px-3 py-3 text-center text-sm font-black text-white ${year === "2027E" ? "bg-cyan-600" : "bg-[#12395f]"}`}>{year === "2027E" ? "2027E（A场景5000亿规模）" : year}</th>)}
            </tr>
            <tr>
              <th className="sticky left-0 z-40 border border-slate-300 bg-slate-800 px-3 py-2 text-left text-white">模型字段</th>
              {result.allYears.flatMap((year) => ["期末余额/规模", "日均", "净增", "增速", "收益率/成本率", "利息收入/支出"].map((sub) => <th key={`${year}-${sub}`} className="min-w-28 border border-slate-300 bg-slate-700 px-2 py-2 text-white">{sub}</th>))}
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <>
                <tr key={`${group.id}-header`} className={group.tone}>
                  <td className="sticky left-0 z-20 border border-slate-300 bg-inherit px-3 py-2 font-black text-slate-900">
                    <button className="flex w-full items-center gap-2 text-left" onClick={() => setCollapsed((current) => ({ ...current, [group.id]: !current[group.id] }))}>
                      {collapsed[group.id] ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                      {group.label}
                    </button>
                  </td>
                  <td colSpan={result.allYears.length * 6} className="border border-slate-300 px-3 py-2 text-left text-xs text-slate-600">点击展开或收起分组</td>
                </tr>
                {!collapsed[group.id] && group.rows.map((row) => {
                  const values = metricMap(result, row.key);
                  return (
                    <tr key={`${group.id}-${String(row.key)}`} className={row.tone}>
                      <td title={row.formula} className="sticky left-0 z-10 border border-slate-300 bg-inherit px-3 py-2 font-semibold shadow-[2px_0_0_#cbd5e1]">
                        <div className="flex items-center justify-between gap-2"><span>{row.label}</span><FunctionSquare size={13} className="text-slate-400" /></div>
                      </td>
                      {result.allYears.flatMap((year, index) => {
                        const value = Number(values[year] ?? 0);
                        const prevYear = result.allYears[index - 1];
                        const prev = Number(values[prevYear] ?? value);
                        const amount = row.type === "percent" ? formatPct(value) : value.toFixed(2);
                        const daily = row.type === "percent" ? formatPct(value) : ((value + prev) / 2).toFixed(2);
                        const delta = row.type === "percent" ? formatPct(value - prev) : (value - prev).toFixed(2);
                        const growth = index === 0 || prev === 0 ? "-" : formatPct(value / prev - 1);
                        const rate = row.type === "percent" ? formatPct(value) : "-";
                        const interest = row.key === "earningAssets" ? result.interestIncome[year]?.toFixed(2) ?? "-" : row.key === "interestBearingLiabilities" ? result.interestExpense[year]?.toFixed(2) ?? "-" : "-";
                        const warning = row.key === "capitalAdequacyRatio" && value < 0.105 || row.key === "coreTier1CapitalRatio" && value < 0.075 || row.key === "provisionCoverageRatio" && value < 1.5;
                        return [
                          <td key={`${String(row.key)}-${year}-amount`} className={`border border-slate-300 px-2 py-2 text-right font-semibold ${warning ? "text-red-600" : ""}`}>{amount}</td>,
                          <td key={`${String(row.key)}-${year}-daily`} className="border border-slate-300 px-2 py-2 text-right">{daily}</td>,
                          <td key={`${String(row.key)}-${year}-delta`} className="border border-slate-300 px-2 py-2 text-right">{delta}</td>,
                          <td key={`${String(row.key)}-${year}-growth`} className="border border-slate-300 px-2 py-2 text-right">{growth}</td>,
                          <td key={`${String(row.key)}-${year}-rate`} className="border border-slate-300 px-2 py-2 text-right">{rate}</td>,
                          <td key={`${String(row.key)}-${year}-interest`} className="border border-slate-300 px-2 py-2 text-right">{interest}</td>
                        ];
                      })}
                    </tr>
                  );
                })}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
