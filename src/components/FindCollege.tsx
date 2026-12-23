"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";

/** Ignores capitals, full stops, commas and extra spaces, and reads "r. v." as "rv". */
const tidy = (s: string) => s.toLowerCase().replace(/[.,]/g, "").replace(/\s+/g, " ").trim().replace(/\b(\w) (?=\w\b)/g, "$1");

/** Families type the old city names, our data has the official ones. Either finds both. */
const CITIES = [["bangalore", "bengaluru"], ["mysore", "mysuru"], ["belgaum", "belagavi"], ["mangalore", "mangaluru"], ["tumkur", "tumakuru"], ["hubli", "hubballi"], ["bellary", "ballari"], ["gulbarga", "kalaburagi"], ["shimoga", "shivamogga"], ["bijapur", "vijayapura"], ["chikmagalur", "chikkamagaluru"], ["hospet", "hosapete"]];
const spellings = (s: string) => [s, CITIES.reduce((t, [old, now]) => t.replaceAll(old, now), s), CITIES.reduce((t, [old, now]) => t.replaceAll(now, old), s)];

const never = () => () => {};

/**
 * Filters the rows the server already sent: each has `data-find`, fields split by "|".
 * During a search `data-find-extra` hides, and `#karnataka` moves above `data-find-after`
 * so that every result sits together, under the box.
 */
export function FindCollege() {
  // False on the server, so there is no dead box without JavaScript.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(0);

  function find(value: string) {
    const page = box.current!.parentElement!;
    const rows = [...page.querySelectorAll<HTMLElement>("tr[data-find]")];
    const q = tidy(value);
    const hay = rows.map((r) => r.dataset.find!.split("|").flatMap((f) => spellings(tidy(f))).map((f) => ` ${f}`).join("|"));
    // Matches at the start of a word win, so "ait" isn't buried under names that only contain it.
    const needle = hay.some((h) => h.includes(` ${q}`)) ? ` ${q}` : q;
    let hits = 0;
    rows.forEach((row, i) => {
      row.hidden = q !== "" && !hay[i].includes(needle);
      if (!row.hidden) hits++;
    });
    page.querySelectorAll("section").forEach((s) => {
      if (s.querySelector("tr[data-find]")) s.hidden = !s.querySelector("tr[data-find]:not([hidden])");
    });
    page.querySelectorAll<HTMLElement>("[data-find-extra]").forEach((el) => { el.hidden = q !== ""; });
    const after = page.querySelector("[data-find-after]")!;
    const karnataka = page.querySelector("#karnataka")!;
    if (q) after.before(karnataka);
    else after.after(karnataka);
    setQuery(value);
    setCount(hits);
  }

  if (!ready) return null;
  return (
    <div ref={box}>
      <div className="fld" style={{ maxWidth: 420 }}>
        <label htmlFor="find-college">Find a college</label>
        <input id="find-college" type="search" autoComplete="off" spellCheck={false} placeholder="Name, short name or place" value={query} onChange={(e) => find(e.target.value)} />
      </div>
      <p className="small" aria-live="polite" style={{ marginTop: 8 }}>
        {tidy(query) && (count > 0
          ? `${count} ${count === 1 ? "college matches" : "colleges match"}.`
          : <>No college on this page matches. A college with fewer than three branches that have a COMEDK closing rank doesn&apos;t have its own page here. Check your rank in the <Link href="/tools/comedk-rank-vs-college">rank tool</Link>, or <a href="#callback">ask us to call you</a>.</>)}
      </p>
    </div>
  );
}
