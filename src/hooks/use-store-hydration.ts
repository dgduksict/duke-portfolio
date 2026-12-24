"use client";

import { useEffect } from "react";
import { usePortfolioStore } from "@/store/portfolio-store";
import { useYarnStore } from "@/store/yarn-store";

/**
 * The stores are persisted with `skipHydration`, so the server render and the
 * first client render always agree. This kicks off rehydration once mounted.
 */
export function useStoreHydration(): void {
  useEffect(() => {
    void usePortfolioStore.persist.rehydrate();
    void useYarnStore.persist.rehydrate();
  }, []);
}
