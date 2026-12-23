import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { Player } from "./Video";
import { SeatTable } from "./ui";
import { ROUNDS, collegeSeats, findSeat, getBranch, type Seat } from "@/lib/comedk";
import { fmt } from "@/lib/match";
import { getVideo } from "@/lib/content";

/**
 * Extra tags available inside blog posts and service pages.
 *
 *   <Video id="..." />                                 one of the channel's videos
 *   <Cutoffs colleges="E095,E027" branch="CS" />       one branch, several colleges
 *   <Cutoffs colleges="E095" />                        every branch at one college
 *   <Cutoffs ... rounds="2025-4,2026-4" />             only these rounds
 *   <Rank college="E095" branch="CS" round="2026-4" /> a single closing rank
 *   <Note>...</Note>                                   a highlighted box
 *
 * Cutoffs and Rank read from data/, so posts stay right when the data changes.
 */
function Video({ id, caption }: { id: string; caption?: string }) {
  const v = getVideo(id);
  if (!v) throw new Error(`<Video id="${id}" />: not in content/videos.json`);
  return <Player id={id} title={v.title} caption={caption ?? v.title} />;
}
function Cutoffs({ colleges, branch, caption, rounds: list }: { colleges: string; branch?: string; caption?: string; rounds?: string }) {
  const rounds = list?.split(",").map((r) => r.trim());
  for (const k of rounds ?? []) if (!ROUNDS.some((r) => r.key === k)) throw new Error(`<Cutoffs>: no round ${k}`);
  const codes = colleges.split(",").map((c) => c.trim());
  if (!branch) return <SeatTable seats={codes.flatMap(collegeSeats)} lead={codes.length > 1 ? "both" : "branch"} rounds={rounds} caption={caption ?? "COMEDK General Merit closing ranks"} />;
  const branches = branch.split(",").map((b) => b.trim());
  const seats = branches.flatMap((b) => codes.map((c) => {
    const s = findSeat(c, b);
    if (!s) throw new Error(`<Cutoffs>: no ${b} seat at ${c}`);
    return s;
  })).filter((s): s is Seat => Boolean(s));
  return <SeatTable seats={seats} lead={branches.length > 1 ? "both" : "college"} rounds={rounds} caption={caption ?? `${branches.map((b) => getBranch(b)!.short).join(", ")}: COMEDK General Merit closing ranks`} />;
}
function Rank({ college, branch, round }: { college: string; branch: string; round: string }) {
  const n = findSeat(college, branch)?.closings[round];
  if (!n || !ROUNDS.some((r) => r.key === round)) throw new Error(`<Rank>: no ${college} ${branch} ${round}`);
  return <>{fmt(n)}</>;
}
const Note = ({ children }: { children: ReactNode }) => <aside className="note">{children}</aside>;

export const mdxComponents: MDXComponents = {
  Video, Cutoffs, Rank, Note,
  a: ({ href = "", children }) => href.startsWith("/") || href.startsWith("#") ? <Link href={href}>{children}</Link> : <a href={href} target="_blank" rel="noopener">{children}</a>,
  table: ({ children }) => <div className="table-wrap" tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
};
