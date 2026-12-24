import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { FindCollege } from "@/components/FindCollege";
import { CollegeName, Crumbs } from "@/components/ui";
import { AREA_LABEL, BASE_ROUND, COLLEGE_PAGES, NIRF_YEAR, YEAR, collegeSeats, findSeat, isBangalore, placeOf, type College } from "@/lib/comedk";
import { fmt, lakh } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

const path = "/colleges";
const blr = COLLEGE_PAGES.filter(isBangalore);
const rest = COLLEGE_PAGES.filter((c) => !isBangalore(c));
export const metadata = pageMeta({
  title: `Engineering Colleges in Bangalore: COMEDK ${YEAR} Cutoffs`,
  description: `COMEDK ${YEAR} CSE cutoffs for ${blr.length} private engineering colleges in and around Bangalore, listed by area, with branches and median salary. Plus ${rest.length} across Karnataka.`,
  path,
});

function List({ colleges }: { colleges: College[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th scope="col">College</th><th scope="col" className="n">CSE cutoff</th><th scope="col" className="n">Median salary</th><th scope="col" className="n hide-s">Branches</th><th scope="col" className="n hide-s">Founded</th></tr></thead>
        <tbody>
          {colleges.map((c) => {
            const cse = findSeat(c.code, "CS");
            return (
              <tr key={c.code} data-find={[c.name, c.short, placeOf(c)].filter(Boolean).join("|")}>
                <th scope="row"><CollegeName college={c} /></th>
                <td className="n">{cse ? fmt(cse.base) : "–"}{cse && cse.baseRound !== BASE_ROUND && <span className="place">Round {cse.baseRound}</span>}</td>
                <td className="n">{c.placement ? <>{lakh(c.placement.batches[0].median)}{c.placement.year < NIRF_YEAR && "*"}</> : "–"}</td>
                <td className="n hide-s">{collegeSeats(c.code).length}</td>
                <td className="n hide-s">{c.established ?? "–"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Colleges", path }]} />
      <div className="section-head">
        <h1>Engineering colleges in Bangalore under COMEDK</h1>
        <p className="lead">{blr.length} colleges in and around the city, grouped by part of town, because a two-hour commute each way is a real cost. In each list, the colleges where CSE was hardest to get in {YEAR} come first.</p>
      </div>
      <FindCollege />
      <div data-find-extra><ul className="links">{Object.entries(AREA_LABEL).map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}<li><a href="#karnataka">Rest of Karnataka</a></li></ul></div>
      {Object.entries(AREA_LABEL).map(([id, label]) => (
        <section key={id} id={id} className="stack" style={{ paddingTop: 20 }}>
          <h2>{label}</h2>
          <List colleges={blr.filter((c) => (c.area ?? "outskirts") === id)} />
        </section>
      ))}
      <div data-find-after>
        <AskForm placement="college" heading="Need a shortlist, not a list?" text="Tell us your rank and what you want to study. We'll help you narrow this down to colleges worth applying to." />
      </div>
      <section id="karnataka" className="stack" style={{ paddingTop: 20 }}>
        <h2>Rest of Karnataka</h2>
        <List colleges={rest} />
      </section>
      <p className="small">This page lists colleges with three or more branches that had a COMEDK closing rank in {YEAR}. Closing ranks are General Merit, from Round {BASE_ROUND} unless marked. Lists are sorted by the CSE rank in Round {BASE_ROUND}, or by the hardest branch that has one where CSE doesn&apos;t. Colleges with no Round {BASE_ROUND} allotment at all come last in each list. Median salary is what each college told NIRF, the government&apos;s ranking body, for its {NIRF_YEAR - 2}-{String(NIRF_YEAR - 1).slice(2)} graduates, all branches together. A star means one batch earlier. A dash means we haven&apos;t found the college&apos;s NIRF sheet. <Link href="/data-sources">Every sheet we used</Link>.</p>
    </div>
  );
}
