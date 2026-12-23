import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { Player } from "@/components/Video";
import { Crumbs, JsonLd } from "@/components/ui";
import { BASE_ROUND, COLLEGE_PAGES, FAMILIES, ROUNDS, VACANT, YEAR, collegeSeats, getCollegeBySlug, isBangalore, placeOf, roundLabel } from "@/lib/comedk";
import { postsForCollege, videosForCollege } from "@/lib/content";
import { fmt } from "@/lib/match";
import { abs, fit, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COLLEGE_PAGES.map((c) => ({ slug: c.slug }));
const TYPE: Record<string, string> = { private: "Private, affiliated", autonomous: "Private, autonomous", deemed: "Deemed university", university: "Private university", government: "Government" };
const find = (slug: string) => { const c = getCollegeBySlug(slug); return c && COLLEGE_PAGES.includes(c) ? c : null; };

export async function generateMetadata({ params }: Props) {
  const c = find((await params).slug);
  if (!c) return {};
  const seats = collegeSeats(c.code);
  const label = c.short ?? c.name;
  const cse = seats.find((s) => s.branch.code === "CS");
  return pageMeta({
    title: fit(65, `${label} COMEDK Cutoff ${YEAR}: Closing Ranks by Branch`, `${label} COMEDK Cutoff ${YEAR}: All Branches`, `${label} COMEDK Cutoff ${YEAR}`, `${label} COMEDK Cutoff`, `${label.replace(" and ", " & ")} Cutoff`),
    description: fit(165,
      `${c.name}, ${placeOf(c)}: COMEDK ${YEAR} closing ranks for ${seats.length} branches${cse ? `, with CSE at ${fmt(cse.base)}` : ""}. Compare rounds and earlier years.`,
      `${c.name}, ${placeOf(c)}: COMEDK ${YEAR} closing ranks for ${seats.length} branches${cse ? `, with CSE at ${fmt(cse.base)}` : ""}.`),
    path: `/colleges/${c.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const c = find((await params).slug);
  if (!c) notFound();
  const seats = collegeSeats(c.code);
  const rounds = ROUNDS.filter((r) => seats.some((s) => s.closings[r.key])).reverse();
  const videos = videosForCollege(c.code);
  const posts = postsForCollege(c.code);
  const cse = seats.find((s) => s.branch.code === "CS");
  const easiest = seats[seats.length - 1];
  const vacant = seats.reduce((n, s) => n + (s.vacant ?? 0), 0);
  const peers = COLLEGE_PAGES.filter((x) => x.code !== c.code && isBangalore(x) === isBangalore(c))
    .map((x) => ({ x, d: Math.abs(collegeSeats(x.code)[0].base - seats[0].base) })).sort((a, b) => a.d - b.d).slice(0, 6).map((p) => p.x);
  const path = `/colleges/${c.slug}`;
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Colleges", path: "/colleges" }, { name: c.short ?? c.name, path }]} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: c.name, ...(c.short ? { alternateName: c.short } : {}), url: abs(path), ...(c.website ? { sameAs: [c.website] } : {}), address: { "@type": "PostalAddress", addressLocality: c.city ?? undefined, addressRegion: "Karnataka", addressCountry: "IN" } }} />
      <div className="section-head">
        <h1>{c.name}{c.short && !c.name.includes(c.short) ? ` (${c.short})` : ""}: COMEDK cutoff {YEAR}</h1>
        <p className="lead">
          {cse ? <>CSE closed at rank {fmt(cse.base)} in {YEAR}. </> : null}
          {seats[0] !== cse && <>The hardest branch to get was {seats[0].branch.name}, at {fmt(seats[0].base)}. </>}
          {easiest !== seats[0] && <>The most reachable was {easiest.branch.name}, at {fmt(easiest.base)}.</>}
        </p>
      </div>
      <h2>Closing ranks by branch and round</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Closing ranks by branch and round">
        <table>
          <caption>COMEDK General Merit closing ranks. Bold is Round {BASE_ROUND}, {YEAR}. A dash means no allotment in that round.</caption>
          <thead><tr><th scope="col">Branch</th>{rounds.map((r) => <th key={r.key} scope="col" className="n">{roundLabel(r)}</th>)}</tr></thead>
          <tbody>
            {FAMILIES.flatMap((f) => seats.filter((s) => s.branch.family === f.id)).map((s) => (
              <tr key={s.branch.code}>
                <th scope="row">{s.branch.name}</th>
                {rounds.map((r) => <td key={r.key} className={`n${r.year === YEAR && r.round === BASE_ROUND ? " base" : ""}`}>{s.closings[r.key] ? fmt(s.closings[r.key]) : "–"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {vacant > 0 && VACANT[YEAR] && <p className="read">After the final {YEAR} round, COMEDK listed {fmt(vacant)} unfilled {vacant === 1 ? "seat" : "seats"} across these branches here. An empty COMEDK seat says little about quality on its own: students also leave for KCET, JEE and other states.</p>}
      <div className="split" style={{ paddingTop: 28 }}>
        <section className="stack">
          <h2>About the college</h2>
          {c.about && <p>{c.about}</p>}
          <div className="table-wrap"><table><tbody>
            <tr><th scope="row">Location</th><td>{placeOf(c)}</td></tr>
            {c.type && <tr><th scope="row">Type</th><td>{TYPE[c.type] ?? c.type}</td></tr>}
            {c.established && <tr><th scope="row">Founded</th><td>{c.established}</td></tr>}
            <tr><th scope="row">COMEDK code</th><td>{c.code}</td></tr>
            {c.placement && <tr><th scope="row">Median salary</th><td>₹{c.placement.median} lakh, all branches</td></tr>}
            {c.placement && <tr><th scope="row">Placed</th><td>{fmt(c.placement.placed)} of {fmt(c.placement.graduated)} graduates</td></tr>}
            {c.website && <tr><th scope="row">Website</th><td><a href={c.website} rel="noopener nofollow" target="_blank">{new URL(c.website).hostname.replace("www.", "")}</a></td></tr>}
          </tbody></table></div>
          {c.placement
            ? <p className="small">Placement figures are for the {c.placement.batch} graduating batch, as the college reported them in its {c.placement.source}. Ask the placement office for the median in your own branch.</p>
            : <p className="small">We haven&apos;t found placement figures for this college that we can trace to an official source, so we don&apos;t show any. Ask the placement office for the median in your branch and how many students it covers.</p>}
        </section>
        <section className="stack">
          {videos.length > 0 ? (<><h2>Hear it from students</h2><Player id={videos[0].id} title={videos[0].title} caption={videos[0].title} />
            {videos.length > 1 && <ul className="prose">{videos.slice(1, 5).map((v) => <li key={v.id}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">{v.title}</a></li>)}</ul>}</>)
            : (<><h2>Before you choose it</h2><p>We haven&apos;t reviewed this college on our channel yet. Visit on a working day, talk to second and third-year students in your branch, and ask to see the placement list for that branch.</p></>)}
          {posts.length > 0 && <><h3>Read more</h3><ul className="prose">{posts.map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul></>}
        </section>
      </div>
      <section className="stack" style={{ paddingTop: 20 }}>
        <h2>Colleges with a similar cutoff</h2>
        <ul className="links">{peers.map((p) => <li key={p.code}><Link href={`/colleges/${p.slug}`}>{p.short ?? p.name}</Link></li>)}</ul>
      </section>
      <AskForm placement="college" college={{ code: c.code, name: c.name }} heading={`Thinking about ${c.short ?? c.name}?`} />
    </div>
  );
}
