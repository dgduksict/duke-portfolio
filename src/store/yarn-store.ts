import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { resolveStorage } from "@/store/portfolio-store";

/** One ball of yarn is hidden in each scroll story, named after it. */
export const YARN_IDS = ["career", "gogo", "newsletter", "article-monitor", "sonsy-tickets"] as const;
export type YarnId = (typeof YARN_IDS)[number];

const isYarnId = (value: unknown): value is YarnId => YARN_IDS.some((id) => id === value);

export interface YarnState {
  readonly found: readonly YarnId[];
  /** The best run in the yarn game. */
  readonly best: number;
  readonly find: (id: string) => void;
  readonly score: (points: number) => void;
}

/** Whatever was stored, cut down to balls that exist (each once, in order) and a sane best. */
export function cleanYarn(value: unknown): Pick<YarnState, "found" | "best"> {
  const raw = (typeof value === "object" && value !== null ? value : {}) as { found?: unknown; best?: unknown };
  const found = Array.isArray(raw.found) ? raw.found : [];
  const best = typeof raw.best === "number" && Number.isFinite(raw.best) ? Math.max(0, Math.floor(raw.best)) : 0;
  return { found: YARN_IDS.filter((id) => found.includes(id)), best };
}

export const useYarnStore = create<YarnState>()(
  persist(
    (set) => ({
      found: [],
      best: 0,
      find: (id) =>
        set((state) => (isYarnId(id) && !state.found.includes(id) ? cleanYarn({ ...state, found: [...state.found, id] }) : {})),
      score: (points) => set((state) => (points > state.best ? { best: Math.floor(points) } : {})),
    }),
    {
      name: "duke-yarn",
      version: 1,
      storage: createJSONStorage(resolveStorage),
      // As in the portfolio store: hydrated after mount, so the markup never disagrees with the server's.
      skipHydration: true,
      partialize: ({ found, best }) => ({ found, best }),
      merge: (persisted, current) => ({ ...current, ...cleanYarn(persisted) }),
    },
  ),
);

export function resetYarnStore(): void {
  useYarnStore.setState({ found: [], best: 0 });
}
