"use client";

import { useEffect } from "react";
import { useProjectStore } from "@/lib/store/useProjectStore";

export function StoreHydrator() {
  const hydrate = useProjectStore((state) => state.hydrate);
  useEffect(() => hydrate(), [hydrate]);
  return null;
}
