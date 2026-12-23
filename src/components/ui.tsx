import Link from "next/link";
import { CHANCE_LABEL, fmt, type Chance } from "@/lib/match";
import { ROUNDS, TABLE_ROUNDS, YEAR, BASE_ROUND, collegeHref, placeOf, roundLabel, type College, type Seat } from "@/lib/comedk";
import { breadcrumbLd, type Crumb } from "@/lib/seo";
import type { Faq } from "@/lib/content";

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Crumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>{all.map((c, i) => <li key={c.path}>{i < all.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
      <JsonLd data={breadcrumbLd(all)} />
    </nav>
  );
}

export function ChanceMark({ chance }: { chance: Chance }) {
  return <span className="chance"><span className={`bub ${chance}`} aria-hidden />{CHANCE_LABEL[chance]}</span>;
}
/** `stretch={false}` where the tables below leave stretches out. */
export function ChanceKey({ stretch = true }: { stretch?: boolean }) {
  return (
    <p className="key">
      <span><span className="bub likely" aria-hidden /> Likely: at least 10% inside the {YEAR} closing rank</span>
      <span><span className="bub borderline" aria-hidden /> Borderline: inside it, but only just</span>
      {stretch && <span><span className="bub stretch" aria-hidden /> Stretch: up to 10% outside it, or only reached in another round</span>}
    </p>
  );
}

export function CollegeName({ college, place = true }: { college: College; place?: boolean }) {
  const href = collegeHref(college);
  return <>{href ? <Link href={href} prefetch={false}>{college.name}</Link> : college.name}{place && <span className="place">{placeOf(college)}</span>}</>;
}

/**
 * Closing ranks, one row per seat. `lead` is what the first column names.
 * `rounds` pins the columns, for an article about particular rounds.
 */
export function SeatTable({ seats, lead, caption, chances, rounds }: { seats: Seat[]; lead: "college" | "branch" | "both"; caption?: string; chances?: Map<Seat, Chance>; rounds?: string[] }) {
  const columns = rounds ? rounds.map((k) => ROUNDS.find((r) => r.key === k)!) : TABLE_ROUNDS;
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption ?? "Closing ranks"}>
      <table className="ranks">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            <th scope="col">{lead === "branch" ? "Branch" : "College"}</th>
            {lead === "both" && <th scope="col">Branch</th>}
            {chances && <th scope="col">Chance</th>}
            {columns.map((r) => <th key={r.key} scope="col" className="n">{roundLabel(r)}</th>)}
          </tr>
        </thead>
        <tbody>
          {seats.map((s) => (
            <tr key={`${s.college.code}-${s.branch.code}`}>
              <th scope="row">{lead === "branch" ? s.branch.name : <CollegeName college={s.college} />}</th>
              {lead === "both" && <td>{s.branch.short}</td>}
              {chances && <td>{chances.has(s) && <ChanceMark chance={chances.get(s)!} />}</td>}
              {columns.map((r) => (
                <td key={r.key} className={`n${r.year === YEAR && r.round === BASE_ROUND ? " base" : ""}`}>
                  {s.closings[r.key] ? fmt(s.closings[r.key]) : <span aria-label="no allotment">–</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FaqList({ items, title = "Questions people ask" }: { items: Faq[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section className="stack" aria-label={title}>
      <h2>{title}</h2>
      <div className="faq">{items.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
    </section>
  );
}
