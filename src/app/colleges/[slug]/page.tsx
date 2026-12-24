import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { Player } from "@/components/Video";
import { Crumbs, JsonLd } from "@/components/ui";
import { BASE_ROUND, COLLEGE_PAGES, FAMILIES, NIRF_YEAR, ROUNDS, VACANT, YEAR, closedAt, collegeCutoff, collegeSeats, getCollegeBySlug, inBaseRound, isBangalore, placeOf, roundLabel } from "@/lib/comedk";
import { postsForCollege, videosForCollege, type Video } from "@/lib/content";
import { fmt, lakh } from "@/lib/match";
import { abs, fit, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COLLEGE_PAGES.map((c) => ({ slug: c.slug }));
const TYPE: Record<string, string> = { private: "Private, affiliated", autonomous: "Private, autonomous", deemed: "Deemed university", university: "Private university", government: "Government" };
const academicYear = (y: number) => `${y}-${String(y + 1).slice(2)}`;
const find = (slug: string) => { const c = getCollegeBySlug(slug); return c && COLLEGE_PAGES.includes(c) ? c : null; };

function VideoLinks({ videos }: { videos: Video[] }) {
  if (!videos.length) return null;
  return <ul className="prose">{videos.map((v) => <li key={v.id}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">{v.title}</a></li>)}</ul>;
}

export async function generateMetadata({ params }: Props) {
  const c = find((await params).slug);
  if (!c) return {};
  const seats = collegeSeats(c.code);
  const label = c.short ?? c.name;
  const cse = seats.find((s) => s.branch.code === "CS");
  const ranks = `COMEDK ${YEAR} closing ranks for ${seats.length} branches${cse ? `, with CSE at ${closedAt(cse)}` : ""}`;
  const extra = [c.fee && "yearly fee", c.placement && "median salary"].filter(Boolean).join(" and ");
  const also = extra ? ` Plus its ${extra}.` : "";
  return pageMeta({
    title: fit(65, `${label} COMEDK Cutoff ${YEAR}: Closing Ranks by Branch`, `${label} COMEDK Cutoff ${YEAR}: All Branches`, `${label} COMEDK Cutoff ${YEAR}`, `${label} COMEDK Cutoff`, `${label.replace(" and ", " & ")} Cutoff`),
    description: fit(165, `${c.name}, ${placeOf(c)}: ${ranks}.${also}`, `${label}, ${placeOf(c)}: ${ranks}.${also}`, `${c.name}: ${ranks}.${also}`, `${c.name}, ${placeOf(c)}: ${ranks}.`),
    path: `/colleges/${c.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const c = find((await params).slug);
  if (!c) notFound();
  const seats = collegeSeats(c.code);
  const rounds = ROUNDS.filter((r) => seats.some((s) => s.closings[r.key])).reverse();
  const { podcasts, others } = videosForCollege(c.code);
  const posts = postsForCollege(c.code);
  const cse = seats.find((s) => s.branch.code === "CS");
  const main = inBaseRound(seats);
  const hardest = main[0], easiest = main[main.length - 1];
  const vacant = seats.reduce((n, s) => n + (s.vacant ?? 0), 0);
  const peers = COLLEGE_PAGES.filter((x) => x.code !== c.code && isBangalore(x) === isBangalore(c))
    .map((x) => ({ x, d: Math.abs(collegeCutoff(x) - collegeCutoff(c)) })).sort((a, b) => a.d - b.d).slice(0, 6).map((p) => p.x);
  const path = `/colleges/${c.slug}`;
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Colleges", path: "/colleges" }, { name: c.short ?? c.name, path }]} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: c.name, ...(c.short ? { alternateName: c.short } : {}), url: abs(path), ...(c.website ? { sameAs: [c.website] } : {}), address: { "@type": "PostalAddress", addressLocality: c.city ?? undefined, addressRegion: "Karnataka", addressCountry: "IN" } }} />
      <div className="section-head">
        <h1>{c.name}{c.short && !c.name.includes(c.short) ? ` (${c.short})` : ""}: COMEDK cutoff {YEAR}</h1>
        <p className="lead">
          {cse && <>CSE closed at rank {fmt(cse.base)} in Round {cse.baseRound} of {YEAR}. </>}
          {!hardest && <>None of its branches had a Round {BASE_ROUND} allotment that year, so the ranks below come from other rounds.</>}
          {hardest && hardest !== cse && <>The hardest branch to get in Round {BASE_ROUND} was {hardest.branch.name}, at {fmt(hardest.base)}. </>}
          {easiest && easiest !== hardest && easiest !== cse && <>The most reachable{hardest === cse ? ` in Round ${BASE_ROUND}` : ""} was {easiest.branch.name}, at {fmt(easiest.base)}.</>}
        </p>
      </div>
      <h2>Closing ranks by branch and round</h2>
      <p className="read">A closing rank is the rank of the last student who got that seat in that round. The smaller the number, the harder it was to get.</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Closing ranks by branch and round">
        <table className="ranks">
          <caption>COMEDK General Merit closing ranks. {main.length > 0 && `Bold is Round ${BASE_ROUND}, ${YEAR}. `}A dash means no allotment in that round.</caption>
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
            {c.fee && <tr><th scope="row">COMEDK fee, <span style={{ whiteSpace: "nowrap" }}>{academicYear(c.fee.year)}</span></th><td>{c.fee.groups.map((g) => (
              <div key={g.courses[0]} style={{ marginBottom: c.fee!.groups.length > 1 ? 10 : 0 }}>
                <strong>₹{g.total}</strong> a year in total
                <span className="place">Tuition ₹{g.tuition}{g.other === "-" ? ", no other fee listed" : `, other fee ₹${g.other}`}</span>
                {c.fee!.groups.length > 1 && <span className="place">For {g.courses.join("; ")}</span>}
                {g.note && <span className="place">{g.note}</span>}
              </div>
            ))}</td></tr>}
            {c.website && <tr><th scope="row">Website</th><td><a href={c.website} rel="noopener nofollow" target="_blank">{new URL(c.website).hostname.replace("www.", "")}</a></td></tr>}
          </tbody></table></div>
          {c.fee && <p className="small">The fee is from <a href={c.fee.source} target="_blank" rel="noopener">COMEDK&apos;s {c.fee.year} seat and fee sheet</a>, issued before Round 1 and subject to change. It says colleges may also collect university fees, and up to ₹20,000 a year per student for special skill labs. The {academicYear(c.fee.year + 1)} fee isn&apos;t out yet.</p>}
          <h2>Placements</h2>
          {c.placement ? (<>
            <div className="table-wrap" tabIndex={0} role="region" aria-label="Placements by graduating batch"><table>
              <caption>Four-year graduates who finished on time, all branches together.</caption>
              <thead><tr><th scope="col">Batch</th><th scope="col" className="n">Median salary</th><th scope="col" className="n">Placed</th><th scope="col" className="n" style={{ whiteSpace: "normal" }}>Further study</th></tr></thead>
              <tbody>{c.placement.batches.map((b) => (
                <tr key={b.batch}><th scope="row" style={{ whiteSpace: "nowrap" }}>{b.batch}</th><td className="n">{lakh(b.median)}</td><td className="n">{fmt(b.placed)} of {fmt(b.graduated)}</td><td className="n">{b.higher === null ? "–" : fmt(b.higher)}</td></tr>
              ))}</tbody>
            </table></div>
            {c.placement.note && <p>{c.placement.note}</p>}
            <p className="small">The college reported these figures itself, in <a href={c.placement.source} target="_blank" rel="noopener nofollow">the data it sent to NIRF {c.placement.year}</a>.{c.placement.year < NIRF_YEAR && ` It's the newest engineering sheet we could find on its website.`} Ask the placement office for the median in your own branch.</p>
          </>) : <p className="small">We haven&apos;t found placement figures for this college that we can trace to an official source, so we don&apos;t show any. Ask the placement office for the median in your branch and how many students it covers.</p>}
        </section>
        <section className="stack">
          {podcasts.length > 0 && <><h2>Hear it from students</h2><Player id={podcasts[0].id} title={podcasts[0].title} caption={podcasts[0].title} /><VideoLinks videos={podcasts.slice(1)} /></>}
          {podcasts.length > 0 && others.length > 0 && <><h3>Our other videos on {c.short ?? c.name}</h3><VideoLinks videos={others.slice(0, 4)} /></>}
          {podcasts.length === 0 && others.length > 0 && <><h2>Our videos on {c.short ?? c.name}</h2><Player id={others[0].id} title={others[0].title} caption={others[0].title} /><VideoLinks videos={others.slice(1, 5)} /></>}
          {podcasts.length + others.length === 0 && <><h2>Before you choose it</h2><p>We haven&apos;t reviewed this college on our channel yet. Visit on a working day, talk to second and third-year students in your branch, and ask to see the placement list for that branch.</p></>}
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
