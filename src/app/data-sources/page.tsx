import Link from "next/link";
import { CollegeName, Crumbs } from "@/components/ui";
import { BASE_ROUND, COLLEGES, DATA_UPDATED, FIRST_YEAR, NIRF_YEAR, ROUNDS, TOTAL_CLOSING_RANKS, VACANT, WITH_PLACEMENTS, YEAR } from "@/lib/comedk";
import { longDate } from "@/lib/dates";
import { fmt, lakh } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: `COMEDK Cutoff Sheets We Use, ${FIRST_YEAR} to ${YEAR}`,
  description: `Every official COMEDK cutoff sheet behind our rank tool and tables, with links, dates and what we leave out. ${TOTAL_CLOSING_RANKS.toLocaleString("en-IN")} closing ranks in all.`,
  path: "/data-sources",
});
export default function Page() {
  const withFee = COLLEGES.filter((c) => c.fee !== null);
  const fee = withFee[0]?.fee;
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Where our numbers come from", path: "/data-sources" }]} />
      <div className="section-head"><h1>Where our numbers come from</h1><p className="lead">Every closing rank on this site is copied from a cutoff sheet COMEDK published, and the placement figures on our college pages come from forms the colleges filled in for the government. Here is each one, so you can check us.</p></div>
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
        <p>We use Round {BASE_ROUND} of {YEAR}. If a seat had no Round {BASE_ROUND} allotment, we use a later round, and failing that Round 1. A better rank than 90% of the closing rank counts as likely. Between that and the closing rank is borderline. Up to 10% beyond it, or reached only in another round of the same year, is a stretch. Anything further out we leave off the list.</p>
        <p>A closing rank is the rank of the last student who got that seat in that round. It isn&apos;t a pass mark set in advance, and it will be different next year.</p>
        <h2>Empty seats</h2>
        <p>COMEDK lists the seats left after its final round.{Object.entries(VACANT).sort().map(([y, v]) => <span key={y}> In {y} there were {fmt(v.seats)} across {v.colleges} colleges (<a href={v.source} target="_blank" rel="noopener">COMEDK&apos;s {y} list</a>).</span>)}</p>
        <h2 id="fees">COMEDK fees</h2>
        <p>The yearly fee on a college page is copied course by course from COMEDK&apos;s seat and fee sheet{fee && <> (<a href={fee.source} target="_blank" rel="noopener">{fee.year} sheet, PDF</a>)</>}. It was issued before Round 1, and COMEDK says the information is subject to change. {withFee.length} of the colleges here are in it. For the others we show no fee.</p>
        <h2>College details</h2>
        <p>Location, founding year and type for {COLLEGES.length} colleges come from college websites and public records.</p>
        <h2 id="placements">Placement figures</h2>
        <p>NIRF is the government&apos;s college ranking. Each year a college fills in a form for it, including how many students graduated, how many were placed and their median salary, and posts that form on its own website. We&apos;ve read the engineering form of {WITH_PLACEMENTS.length} colleges. {WITH_PLACEMENTS.filter((c) => c.placement!.year === NIRF_YEAR).length} of them had posted the NIRF {NIRF_YEAR} one, which covers students who graduated in {NIRF_YEAR - 1}. For the rest we show the year before.</p>
        <p>The figures cover all branches together, and colleges report them themselves. We don&apos;t use averages from admission portals, because they rarely say which students they cover. Where we have nothing solid, the page says so.</p>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="NIRF placement figures by college"><table>
        <caption>Newest batch in each college&apos;s sheet. Highest median first, which isn&apos;t a ranking of the colleges.</caption>
        <thead><tr><th scope="col">College</th><th scope="col" className="hide-s">Batch</th><th scope="col" className="n">Median salary</th><th scope="col" className="n">Placed</th><th scope="col">Sheet</th></tr></thead>
        <tbody>{WITH_PLACEMENTS.map((c) => { const p = c.placement!, b = p.batches[0]; return (
          <tr key={c.code}><th scope="row"><CollegeName college={c} place={false} />{p.note && <span className="place">{p.note}</span>}</th><td className="hide-s">{b.batch}</td><td className="n">{lakh(b.median)}</td><td className="n">{fmt(b.placed)} of {fmt(b.graduated)}</td><td><a href={p.source} target="_blank" rel="noopener nofollow">NIRF {p.year}</a></td></tr>
        ); })}</tbody>
      </table></div>
      <div className="read prose">
        <h2>Found a mistake?</h2>
        <p><Link href="/contact">Tell us</Link> which page and which number, and we&apos;ll check it against the sheet.</p>
      </div>
    </div>
  );
}
