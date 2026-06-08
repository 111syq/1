"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { ChatMessage } from "@/types/agent";
import { answerQuestion } from "@/lib/agent/qaAgent";
import { selectActiveScenario, useProjectStore } from "@/lib/store/useProjectStore";

export function AgentChatPanel({ compact = false }: { compact?: boolean }) {
  const scenario = useProjectStore(selectActiveScenario);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "agent", content: "你好，我会基于当前 ForecastResult 用中文回答。可以问：为什么净利润增长、哪一年风险最大、资本是否安全、哪些图适合放进 PPT。", createdAt: new Date().toISOString() }
  ]);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim()) return;
    const user: ChatMessage = { id: crypto.randomUUID(), role: "user", content: input, createdAt: new Date().toISOString() };
    const agent: ChatMessage = { id: crypto.randomUUID(), role: "agent", content: answerQuestion(input, scenario.forecastResult), createdAt: new Date().toISOString() };
    setMessages((current) => [...current, user, agent]);
    setInput("");
  }
  return (
    <section className={`${compact ? "flex h-80 flex-col overflow-hidden" : "metric-card flex h-[calc(100vh-140px)] flex-col overflow-hidden"}`}>
      <div className="border-b border-slate-200 p-3">
        <h2 className="font-bold text-slate-950">Agent Chat</h2>
        <p className="mt-1 text-sm text-slate-500">规则问答，已预留 futureLLMAdapter，当前不调用真实 LLM API。</p>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
        {messages.map((message) => (
          <div key={message.id} className={`max-w-[92%] rounded-md px-3 py-2 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-[#0b1f3a] text-white" : "bg-white text-slate-700 shadow-sm"}`}>{message.content}</div>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t border-slate-200 p-3">
        <input value={input} onChange={(event) => setInput(event.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 focus:border-teal-600 focus:outline-none" placeholder="围绕当前模型追问..." />
        <button className="flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-white"><Send size={16} />发送</button>
      </form>
    </section>
  );
}
