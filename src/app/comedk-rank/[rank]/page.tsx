import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { ChanceKey, Crumbs, SeatTable } from "@/components/ui";
import { BANDS, BASE_ROUND, FAMILIES, TARGET_YEAR, YEAR, bandRange, closedAt, getBand, isBangalore, justMissed, matchesFor, seatsInBand, type Seat } from "@/lib/comedk";
import { fmt, type Chance } from "@/lib/match";
import { fit, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ rank: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => BANDS.map((b) => ({ rank: String(b.rank) }));
const label = (s: Seat) => `${s.college.short ?? s.college.name} (${closedAt(s)})`;

export async function generateMetadata({ params }: Props) {
  const b = getBand((await params).rank);
  if (!b) return {};
  const open = matchesFor(b.rank).filter((m) => m.chance !== "stretch");
  const cse = open.filter((m) => m.seat.branch.code === "CS" && isBangalore(m.seat.college)).slice(0, 3).map((m) => m.seat.college.short ?? m.seat.college.name);
  const lead = `At ${fmt(b.rank)}, ${new Set(open.map((m) => m.seat.college.code)).size} colleges had a seat open in COMEDK ${YEAR}.`;
  const nearest = [3, 2, 1].filter((n) => cse.length >= n).map((n) => `${lead} Nearest CSE in Bangalore: ${cse.slice(0, n).join(", ")}.`);
  return pageMeta({
    title: `${fmt(b.rank)} Rank in COMEDK: Which Colleges Can You Get?`,
    description: fit(165, ...nearest.map((d) => `${d} Covers ${bandRange(b)}.`), ...nearest, `${lead} See them by branch and area, with ${YEAR} closing ranks. Covers ${bandRange(b)}.`),
    path: `/comedk-rank/${b.rank}`,
  });
}

export default async function Page({ params }: Props) {
  const b = getBand((await params).rank);
  if (!b) notFound();
  const all = matchesFor(b.rank);
  const open = all.filter((m) => m.chance !== "stretch");
  const chances = new Map<Seat, Chance>(all.map((m) => [m.seat, m.chance]));
  const blr = open.filter((m) => isBangalore(m.seat.college));
  const cse = blr.filter((m) => m.seat.branch.code === "CS").map((m) => m.seat);
  const missed = justMissed(b.rank).filter((s) => s.branch.code === "CS" && isBangalore(s.college)).slice(0, 3);
  const inBand = seatsInBand(b);
  const inBandBlr = inBand.filter((s) => isBangalore(s.college));
  const both = inBand.filter((s) => s.closings[`${YEAR}-${BASE_ROUND}`] && s.closings[`${YEAR - 1}-${BASE_ROUND}`]);
  const harder = both.filter((s) => s.closings[`${YEAR}-${BASE_ROUND}`] < s.closings[`${YEAR - 1}-${BASE_ROUND}`]).length;
  const i = BANDS.indexOf(b);
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Tools", path: "/tools" }, { name: "COMEDK rank vs college", path: "/tools/comedk-rank-vs-college" }, { name: `${fmt(b.rank)} rank`, path: `/comedk-rank/${b.rank}` }]} />
      <div className="section-head">
        <h1>{fmt(b.rank)} rank in COMEDK: which colleges can you get?</h1>
        <p className="lead">
          With a COMEDK rank of {fmt(b.rank)}, {new Set(open.map((m) => m.seat.college.code)).size} colleges had at least one branch within reach in {YEAR}, {new Set(blr.map((m) => m.seat.college.code)).size}{" "}of them in and around Bangalore. That doesn&apos;t count what we call a stretch: a seat that closed up to 10% before your rank, or only reached it in another round.
          {cse.length > 0 && <> The closest CSE seats in Bangalore were {cse.slice(0, 3).map(label).join(", ")}.</>}
        </p>
      </div>
      <div className="read stack">
        {b.advice.map((p) => <p key={p}>{p}</p>)}
        <p>This page covers {bandRange(b)}. <Link href={`/tools/comedk-rank-vs-college?rank=${b.rank}`}>Put your exact rank in the tool</Link> for a list you can filter by branch and area, stretches included.</p>
      </div>
      <ChanceKey stretch={false} />
      {FAMILIES.map((f) => {
        const seats = blr.filter((m) => m.seat.branch.family === f.id).slice(0, f.id === "cse" || f.id === "cse_spec" ? 10 : 6).map((m) => m.seat);
        return seats.length ? (
          <section key={f.id} className="stack" style={{ paddingTop: 20 }}>
            <h2>{f.label} in Bangalore at {fmt(b.rank)}</h2>
            <SeatTable seats={seats} lead="both" chances={chances} caption={`The ${seats.length} most sought-after options still within reach, hardest first`} />
          </section>
        ) : null;
      })}
      <section className="stack read" style={{ paddingTop: 20 }}>
        <h2>What a few thousand ranks change</h2>
        <p>
          {fmt(inBand.length)} college and branch combinations closed inside this band in {YEAR}, {fmt(inBandBlr.length)} of them in Bangalore. If your rank is at the better end you can reach nearly all of them. At the other end, most have gone.
          {both.length >= 5 && ` Of the ${both.length} that also ran in Round ${BASE_ROUND} of ${YEAR - 1}, ${harder} closed at a tougher rank in ${YEAR}.`}
        </p>
        {missed.length > 0 && <p>The last CSE seats in Bangalore to close before {fmt(b.rank)} were {missed.map(label).join(", ")}. They are worth listing above your safer options, since you lose nothing by asking for them first.</p>}
        <p className="small">These are {YEAR} results, not a promise for {TARGET_YEAR}. Closing ranks move with the number of applicants, seats and who drops out.</p>
      </section>
      <nav className="stack" aria-label="Other ranks" style={{ paddingTop: 20 }}>
        <h2>Other ranks</h2>
        <ul className="links">{BANDS.filter((_, n) => n !== i).map((x) => <li key={x.rank}><Link href={`/comedk-rank/${x.rank}`}>{fmt(x.rank)} rank</Link></li>)}</ul>
      </nav>
      <AskForm placement="results" rank={b.rank} heading="Want a second pair of eyes on your list?" text="Send us your rank and we'll call you to go through your options, including the ones you may not have thought of." />
    </div>
  );
}
