import Link from "next/link";
import { Crumbs } from "@/components/ui";
import { BASE_ROUND, COLLEGES, DATA_UPDATED, FIRST_YEAR, ROUNDS, TOTAL_CLOSING_RANKS, VACANT, YEAR } from "@/lib/comedk";
import { longDate } from "@/lib/dates";
import { fmt } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: `COMEDK Cutoff Sheets We Use, ${FIRST_YEAR} to ${YEAR}`,
  description: `Every official COMEDK cutoff sheet behind our rank tool and tables, with links, dates and what we leave out. ${TOTAL_CLOSING_RANKS.toLocaleString("en-IN")} closing ranks in all.`,
  path: "/data-sources",
});
export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Where our numbers come from", path: "/data-sources" }]} />
      <div className="section-head"><h1>Where our numbers come from</h1><p className="lead">Every closing rank on this site is copied from a cutoff sheet COMEDK published. Here is each one, so you can check us.</p></div>
      <div className="table-wrap"><table>
        <caption>Latest sheet added: {longDate(DATA_UPDATED)}</caption>
        <thead><tr><th scope="col">Round</th><th scope="col">Published by COMEDK</th><th scope="col" className="n">Closing ranks</th><th scope="col">Sheet</th></tr></thead>
        <tbody>{[...ROUNDS].reverse().map((r) => (
          <tr key={r.key}><th scope="row">{r.year} Round {r.round}{r.final ? " (final)" : ""}</th><td>{longDate(r.notifiedOn)}</td><td className="n">{fmt(r.records)}</td><td><a href={r.source} target="_blank" rel="noopener">{r.source.endsWith(".pdf") ? "PDF" : "COMEDK page"}</a></td></tr>
        ))}</tbody>
      </table></div>
      <div className="read prose">
        <h2>Which ranks we show</h2>
        <p>General Merit only. COMEDK also prints closing ranks for Kalyana Karnataka (KKR) candidates, in the same sheets. For the same seat those are usually far higher, and mixing the two is how some sites end up showing a cutoff that is much too generous. In {YEAR}, COMEDK&apos;s Round 2 sheet had KKR ranks only, so you won&apos;t find a Round 2 column here.</p>
        <h2>How we compare your rank</h2>
        <p>We use Round {BASE_ROUND} of {YEAR}. If a seat had no Round {BASE_ROUND} allotment, we use a later round, and failing that Round 1. A better rank than 90% of the closing rank counts as likely. Between that and the closing rank is borderline. Beyond it, or reached only in another round of the same year, is a stretch.</p>
        <p>A closing rank is the rank of the last student who got that seat in that round. It isn&apos;t a pass mark set in advance, and it will be different next year.</p>
        <h2>Empty seats</h2>
        <p>COMEDK lists the seats left after its final round. {Object.entries(VACANT).sort().map(([y, v]) => `In ${y} there were ${fmt(v.seats)} across ${v.colleges} colleges`).join(". ")}.</p>
        <h2>College details</h2>
        <p>Location, founding year and type for {COLLEGES.length} colleges come from college websites and public records. Median salaries come from the data sheets colleges submit to NIRF, the government&apos;s ranking body, and we have checked those for {COLLEGES.filter((c) => c.placement).length} colleges so far. We don&apos;t use averages from admission portals, because they rarely say which students they cover. Where we have nothing solid, the page says so.</p>
        <h2>Found a mistake?</h2>
        <p><Link href="/contact">Tell us</Link> which page and which number, and we&apos;ll check it against the sheet.</p>
      </div>
    </div>
  );
}
