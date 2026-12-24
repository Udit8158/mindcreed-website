"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { fmt, parseRank, RANK_PROMPT } from "@/lib/match";

const COLS = 6;

/**
 * Rank entry drawn as an OMR sheet. The text box is the real control; the
 * bubbles mirror it and can be tapped, but are hidden from screen readers so
 * nobody has to tab through sixty of them.
 */
export function OmrRank({ closings, year, start = 45000 }: { closings: number[]; year: number; start?: number }) {
  const router = useRouter();
  const [text, setText] = useState(String(start));
  const rank = parseRank(text);
  const cells = (rank ? String(rank) : "").padStart(COLS, " ").slice(-COLS).split("");
  const open = useMemo(() => (rank ? closings.filter((c) => c >= rank).length : 0), [closings, rank]);

  function tap(col: number, digit: number) {
    const next = cells.map((c) => (c === " " ? "0" : c));
    next[col] = cells[col] === String(digit) ? "0" : String(digit);
    const n = Math.min(Number(next.join("")), 200000);
    setText(n ? String(n) : "");
  }
  function go(e: React.FormEvent) {
    e.preventDefault();
    // Without a usable rank the tool would have nothing of theirs to show, so stay here.
    if (!rank) return document.getElementById("omr-rank")?.focus();
    router.push(`/tools/comedk-rank-vs-college?rank=${rank}`);
  }
  return (
    <form className="omr" onSubmit={go}>
      <div className="omr-top"><label htmlFor="omr-rank">Your COMEDK rank</label><span>General Merit</span></div>
      <div className="omr-body">
        <input id="omr-rank" className="omr-input" inputMode="numeric" autoComplete="off" value={text} onChange={(e) => setText(e.target.value.replace(/[^\d]/g, "").slice(0, COLS))} />
        <div className="omr-grid" aria-hidden>
          {cells.map((cell, col) => (
            <div className="omr-col" key={col}>
              {Array.from({ length: 10 }, (_, d) => (
                <button key={d} type="button" tabIndex={-1} className="omr-b" data-on={cell === String(d) ? 1 : 0} onClick={() => tap(col, d)}>{d}</button>
              ))}
            </div>
          ))}
        </div>
        <p className="omr-out" aria-live="polite">
          {rank ? <>In {year}, <strong>{fmt(open)}</strong> college and branch options were within reach at rank {fmt(rank)}.</> : RANK_PROMPT}
        </p>
        <button className="btn">See the colleges</button>
        <p className="small omr-free">Free. No phone number needed.</p>
      </div>
    </form>
  );
}
