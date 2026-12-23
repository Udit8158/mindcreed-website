"use client";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useMemo, useState } from "react";
import { useShareToolRank } from "@/components/ToolRank";
import type { ToolData } from "@/lib/comedk";
import { CHANCE_LABEL, chanceFor, fmt, parseRank, RANK_PROMPT, type Chance } from "@/lib/match";

const PAGE = 25;
const AREAS = [
  ["all", "Anywhere in Karnataka"], ["bangalore", "All of Bangalore"], ["north", "North Bangalore"], ["south", "South Bangalore"],
  ["east", "East Bangalore"], ["west", "West Bangalore"], ["outskirts", "Bangalore outskirts"], ["other", "Outside Bangalore"],
] as const;
const inArea = (area: string, want: string) => want === "all" || area === want || (want === "bangalore" && area !== "other");

export function RankTool({ data, families, start = 45000 }: { data: ToolData; families: { id: string; label: string }[]; start?: number }) {
  const [text, setText] = useState(String(start));
  const [family, setFamily] = useState("all");
  const [area, setArea] = useState("all");
  const [shown, setShown] = useState(PAGE);
  // The starting rank is only an example, so it is not passed to the callback form unless the visitor or their link chose it.
  const [chosen, setChosen] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (parseRank(new URLSearchParams(location.search).get("rank") ?? "")) setChosen(true);
  }, []);

  // The page is static, so a shared link's settings are read after it loads.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const asked = q.get("rank");
    /* eslint-disable react-hooks/set-state-in-effect */
    // A rank we can't use stays in the box, so the example rank is never shown as theirs.
    if (asked !== null) setText(String(parseRank(asked) || asked.replace(/[^\d]/g, "")));
    if (families.some((f) => f.id === q.get("branch"))) setFamily(q.get("branch")!);
    if (AREAS.some(([id]) => id === q.get("in"))) setArea(q.get("in")!);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [families]);

  const rank = parseRank(text);
  function update(next: { text?: string; family?: string; area?: string }) {
    const t = next.text ?? text, f = next.family ?? family, a = next.area ?? area;
    if (next.text !== undefined) setChosen(true);
    setText(t); setFamily(f); setArea(a); setShown(PAGE);
    const q = new URLSearchParams();
    const r = parseRank(t);
    if (r) q.set("rank", String(r));
    if (f !== "all") q.set("branch", f);
    if (a !== "all") q.set("in", a);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
  }

  const rows = useMemo(() => {
    if (!rank) return [];
    const out: { s: number[]; chance: Chance }[] = [];
    for (const s of data.seats) {
      if (family !== "all" && data.branches[s[1]].family !== family) continue;
      if (!inArea(data.colleges[s[0]].area, area)) continue;
      const chance = chanceFor(rank, s[2], s[3]);
      if (chance) out.push({ s, chance });
    }
    return out;
  }, [data, rank, family, area]);
  const noMatches = Boolean(rank) && rows.length === 0;
  useShareToolRank(rank && (chosen || text !== String(start)) ? rank : undefined, noMatches);
  // Seats with no allotment in the base round are compared with another round of the same year.
  const baseCol = data.columns.findIndex((c) => c.key === `${data.year}-${data.baseRound}`);
  const fellBack = (s: number[]) => {
    if (s[4 + baseCol]) return "";
    const from = data.columns.find((c, i) => c.key.startsWith(`${data.year}-`) && s[4 + i] === s[2]);
    return from ? ` (${from.label})` : "";
  };
  const count = (c: Chance) => rows.filter((r) => r.chance === c).length;
  const colleges = new Set(rows.map((r) => r.s[0])).size;
  const split = ([["likely", "likely"], ["borderline", "borderline"], ["stretch", "a stretch"]] as const)
    .filter(([c]) => count(c)).map(([c, word]) => `${fmt(count(c))} ${word}`).join(", ");

  return (
    <div className="tool">
      <div className="tool-top">
        <div className="fld">
          <label htmlFor="t-rank">Your COMEDK rank</label>
          <input id="t-rank" inputMode="numeric" autoComplete="off" value={text}
            onChange={(e) => update({ text: e.target.value.replace(/[^\d]/g, "").slice(0, 6) })}
            onBlur={() => rank && track("rank_check", { rank, family, area })} />
        </div>
        <div className="fld">
          <label htmlFor="t-branch">Branch</label>
          <select id="t-branch" value={family} onChange={(e) => update({ family: e.target.value })}>
            <option value="all">All engineering branches</option>
            {families.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </div>
        <div className="fld">
          <label htmlFor="t-area">Where</label>
          <select id="t-area" value={area} onChange={(e) => update({ area: e.target.value })}>
            {AREAS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
      </div>
      <div className="tool-out">
        <p className="tool-sum" aria-live="polite">
          {!rank ? RANK_PROMPT
            : rows.length ? <><strong>{fmt(rows.length)} options at {fmt(colleges)} {colleges === 1 ? "college" : "colleges"}</strong> for rank {fmt(rank)}: {split}. Hardest to get first.</>
            : <>Nothing here closed near {fmt(rank)} in {data.year}. {family !== "all" || area !== "all" ? "Try all branches or a wider area." : "Management quota, KCET and colleges outside COMEDK are still worth a look."}{" "}
              See <Link href="/services/direct-admission-bangalore">direct admission in Bangalore</Link> or <Link href="/services/kcet-counselling">KCET counselling</Link>, or <a href="#callback">ask for a callback</a>.</>}
        </p>
        {rows.length > 0 && (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Your options">
            <table>
              <thead><tr><th scope="col">College</th><th scope="col">Branch</th><th scope="col">Chance</th>{data.columns.map((c) => <th key={c.key} scope="col" className="n">{c.label}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, shown).map(({ s, chance }) => {
                  const c = data.colleges[s[0]];
                  const name = c.short ? <><span className="hide-s">{c.name}</span><span className="only-s">{c.short}</span></> : c.name;
                  return (
                    <tr key={`${s[0]}-${s[1]}`}>
                      <th scope="row">{c.href ? <Link href={c.href} prefetch={false}>{name}</Link> : name}<span className="place">{c.place}</span></th>
                      <td>{data.branches[s[1]].short}</td>
                      <td><span className="chance"><span className={`bub ${chance}`} aria-hidden />{CHANCE_LABEL[chance]}</span><span className="only-s place">Closed at {fmt(s[2])}{fellBack(s)}</span></td>
                      {data.columns.map((col, i) => <td key={col.key} className={`n${col.key === `${data.year}-${data.baseRound}` ? " base" : ""}`}>{s[4 + i] ? fmt(s[4 + i]) : "–"}</td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > shown && <p style={{ marginTop: 18 }}><button type="button" className="btn plain" onClick={() => setShown((n) => n + 50)}>Show {Math.min(50, rows.length - shown)} more</button></p>}
      </div>
    </div>
  );
}
