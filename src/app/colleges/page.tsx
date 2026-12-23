import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { CollegeName, Crumbs } from "@/components/ui";
import { AREA_LABEL, COLLEGE_PAGES, NIRF_YEAR, YEAR, collegeSeats, findSeat, isBangalore, type College } from "@/lib/comedk";
import { fmt, lakh } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

const path = "/colleges";
const blr = COLLEGE_PAGES.filter(isBangalore);
const rest = COLLEGE_PAGES.filter((c) => !isBangalore(c));
export const metadata = pageMeta({
  title: `Engineering Colleges in Bangalore: COMEDK ${YEAR} Cutoffs`,
  description: `${blr.length} private engineering colleges in and around Bangalore that take COMEDK ranks, listed by area with their ${YEAR} CSE cutoffs and branches. Plus ${rest.length} across Karnataka.`,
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
              <tr key={c.code}>
                <th scope="row"><CollegeName college={c} /></th>
                <td className="n">{cse ? fmt(cse.base) : "–"}</td>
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
        <p className="lead">{blr.length} colleges in and around the city took COMEDK ranks in {YEAR}. They are grouped by part of town, because a two-hour commute each way is a real cost, and sorted by how hard they were to get into.</p>
      </div>
      <ul className="links">{Object.entries(AREA_LABEL).map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}<li><a href="#karnataka">Rest of Karnataka</a></li></ul>
      {Object.entries(AREA_LABEL).map(([id, label]) => (
        <section key={id} id={id} className="stack" style={{ paddingTop: 20 }}>
          <h2>{label}</h2>
          <List colleges={blr.filter((c) => (c.area ?? "outskirts") === id)} />
        </section>
      ))}
      <AskForm placement="college" heading="Need a shortlist, not a list?" text="Tell us your rank and what you want to study. We'll help you narrow this down to colleges worth applying to." />
      <section id="karnataka" className="stack" style={{ paddingTop: 20 }}>
        <h2>Rest of Karnataka</h2>
        <List colleges={rest} />
      </section>
      <p className="small">Closing ranks are COMEDK General Merit. Median salary is what each college told NIRF, the government&apos;s ranking body, for its {NIRF_YEAR - 2}-{String(NIRF_YEAR - 1).slice(2)} graduates, all branches together. A star means one batch earlier. A dash means we haven&apos;t found the college&apos;s NIRF sheet. <Link href="/data-sources">Every sheet we used</Link>.</p>
    </div>
  );
}
