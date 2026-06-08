export interface AgentInsight {
  category: "已录入数据" | "模型计算结果" | "分析判断";
  title: string;
  content: string;
  severity?: "info" | "success" | "warning" | "danger";
}

export interface ChatMessage {
  id: string;
  role: "user" | "agent";
  content: string;
  createdAt: string;
}
