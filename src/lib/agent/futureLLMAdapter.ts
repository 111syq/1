export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function futureLLMAdapter(_messages: LLMMessage[]): Promise<string> {
  throw new Error("futureLLMAdapter 已预留真实 LLM API 接口，当前 MVP 不调用外部模型。");
}
