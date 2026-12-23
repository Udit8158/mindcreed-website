"use client";
import { createContext, useContext, useEffect, useState, type ComponentProps, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { AskForm } from "@/components/AskForm";

/** What the callback form needs to know about the rank tool on the same page. */
type ToolRank = { rank?: number; noMatches: boolean };
const Ctx = createContext<[ToolRank, Dispatch<SetStateAction<ToolRank>> | null]>([{ noMatches: false }, null]);

export function ToolRankProvider({ children }: { children: ReactNode }) {
  const value = useState<ToolRank>({ noMatches: false });
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Does nothing on a page with no provider. */
export function useShareToolRank(rank: number | undefined, noMatches: boolean) {
  const set = useContext(Ctx)[1];
  useEffect(() => set?.({ rank, noMatches }), [set, rank, noMatches]);
}

export function ToolAskForm(props: Omit<ComponentProps<typeof AskForm>, "rank" | "placement">) {
  const [{ rank, noMatches }] = useContext(Ctx);
  return <AskForm {...props} rank={rank} placement={noMatches ? "no-matches" : "results"} />;
}
