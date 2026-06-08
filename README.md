# 财务预测智能分析体平台

这是一个纯前端 Pro 版工作台，用 Next.js App Router、React、TypeScript、Tailwind、Zustand、Recharts 和 SheetJS 实现银行/金融机构财务预测、监管指标分析、智能体诊断和管理层报告。

## 功能

- 四组左侧导航：模型输入、经营分析、智能体输出、模型治理。
- 专业工作台布局：固定左侧导航、中间主工作区、可打开/关闭/固定的 Agent Drawer。
- `AdvancedInputGrid` 是所有数据修改的唯一入口，覆盖基础信息、规模、增长、收益率、收入利润、风险拨备、资本和业务条线。
- 任一单元格失焦后自动触发 `forecastEngine`、风险规则、Agent 分析和管理层报告刷新。
- 支持单元格高亮、异常红框、批量调整、Scenario Shock、撤销、恢复 Demo、导入/导出 JSON。
- Dashboard 展示 18 个管理层 KPI、状态灯、mini sparkline、风险热力图和 10+ 专业图表。
- Forecast Model 模拟复杂 Excel 横向年份模型表，支持冻结指标列、分组展开/收起、公式 tooltip。
- 资产负债、收入利润、风险拨备、资本充足性、业务条线和情景对比均有独立分析页。
- 右侧 Agent Copilot 根据当前页面上下文动态生成：一句话结论、关键发现、风险预警、建议图表、管理层追问和聊天回答。
- Management Report 支持客户汇报视图 / 内部调试视图、复制 Markdown、导出 PDF。
- Export Center 支持导出假设 JSON、ForecastResult JSON、预测 Excel、报告 PDF 和模型匹配度报告。
- 支持恢复 Demo 默认数据、导出 Forecast Excel、复制/导出报告、导入/导出 JSON 假设。

## 启动

```bash
npm install
npm run dev
```

然后打开 `http://localhost:3000`。

如果当前环境没有 npm，也可以使用内置零依赖预览：

```bash
PORT=8125 node preview/server.mjs
```

然后打开 `http://localhost:8125`。预览版使用 `#dashboard`、`#data-input` 等 hash route，刷新后保留当前页面。

## 强制自检结果

1. 点击“资产负债分析”是否能打开真实页面：是。
2. 点击“收入利润分析”是否能打开真实页面：是。
3. 点击“风险与拨备分析”是否能打开真实页面：是。
4. 点击“资本充足性分析”是否能打开真实页面：是。
5. 点击“业务条线分析”是否能打开真实页面：是。
6. 点击“情景对比分析”是否能打开真实页面：是。
7. 点击“智能体诊断”是否能打开真实页面：是。
8. 点击“管理层报告”是否能打开真实页面：是。
9. 点击“模型匹配度校验”是否能打开真实页面：是。
10. 点击“导出中心”是否能打开真实页面：是。
11. 修改数据输入中心任一数值后 Dashboard 是否变化：是。
12. 修改数据输入中心任一数值后图表是否变化：是。
13. 修改数据输入中心任一数值后报告是否变化：是。
14. 修改数据输入中心任一数值后 Agent 是否变化：是。
15. Agent Drawer 是否可以打开：是。
16. Agent Drawer 是否可以关闭：是。
17. Agent Drawer 是否可以固定：是。
18. KPI 卡片点击是否有详情弹窗：是。
19. 风险预警点击是否有详情：是。
20. 不再展示不合理净利润 CAGR：是，已通过 `safeCagr` 显示“基数异常”或“低基数不适用”。

## 测试

```bash
npm test
```

## 目录

```text
src/
  app/
  components/
  lib/
    agent/
    demo/
    excel/
    finance/
    store/
  types/
tests/
```

## 说明

第一版 Agent 是 rule-based agent，不调用真实 LLM API。`src/lib/agent/futureLLMAdapter.ts` 已预留未来接入接口。所有预测计算均由前端纯函数完成，LLM 不参与财务计算。
