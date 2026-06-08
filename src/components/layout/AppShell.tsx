"use client";

import { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SidebarNav } from "./SidebarNav";
import { TopBar } from "./TopBar";
import { StoreHydrator } from "./StoreHydrator";
import { AgentDrawer } from "./AgentDrawer";
import { AgentPageContext } from "@/lib/agent/pageAgent";
import { useProjectStore } from "@/lib/store/useProjectStore";

function contextFromPath(pathname: string): AgentPageContext {
  if (pathname.includes("data-input") || pathname.includes("assumptions")) return "input";
  if (pathname.includes("excel-mapping") || pathname.includes("upload")) return "mapping";
  if (pathname.includes("forecast-model") || pathname.includes("workspace")) return "forecast";
  if (pathname.includes("balance-sheet")) return "balance";
  if (pathname.includes("pnl-analysis") || pathname.includes("profitability")) return "profit";
  if (pathname.includes("risk-provision")) return "risk";
  if (pathname.includes("capital-adequacy") || pathname.includes("capital")) return "capital";
  if (pathname.includes("business-lines") || pathname.includes("business-line")) return "business";
  if (pathname.includes("scenario-analysis") || pathname.includes("scenario")) return "scenario";
  if (pathname.includes("agent-diagnosis") || pathname.includes("agent")) return "diagnosis";
  if (pathname.includes("management-report") || pathname.includes("report")) return "report";
  if (pathname.includes("model-audit") || pathname.includes("audit")) return "audit";
  if (pathname.includes("export-center") || pathname.includes("export")) return "export";
  return "overview";
}

export function AppShell({ children, withAgent = true }: { children: ReactNode; withAgent?: boolean }) {
  const pathname = usePathname();
  const setPageContext = useProjectStore((state) => state.setPageContext);
  const setRoute = useProjectStore((state) => state.setRoute);
  const agentPinned = useProjectStore((state) => state.agentPinned);
  useEffect(() => {
    setPageContext(contextFromPath(pathname));
    setRoute(pathname.split("/").filter(Boolean).at(-1) ?? "dashboard");
  }, [pathname, setPageContext, setRoute]);
  return (
    <>
      <StoreHydrator />
      <SidebarNav />
      <main className={`${withAgent && agentPinned ? "mr-[420px]" : ""} ml-60 min-h-screen transition-[margin]`}>
        <TopBar />
        <div className="p-6">{children}</div>
      </main>
      {withAgent ? <AgentDrawer /> : null}
    </>
  );
}
