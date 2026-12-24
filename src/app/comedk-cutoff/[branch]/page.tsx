import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { Crumbs, SeatTable } from "@/components/ui";
import { BASE_ROUND, BRANCH_PAGES, YEAR, branchSeats, getBranchPage, inBaseRound, isBangalore } from "@/lib/comedk";
import { fmt } from "@/lib/match";
import { fit, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ branch: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => BRANCH_PAGES.map((b) => ({ branch: b.slug }));

export async function generateMetadata({ params }: Props) {
  const b = getBranchPage((await params).branch);
  if (!b) return {};
  const seats = branchSeats(b.code), hardest = inBaseRound(seats)[0] ?? seats[0];
  const lead = `COMEDK ${YEAR} ${b.short} cutoff at ${seats.length} colleges, from ${fmt(hardest.base)} at ${hardest.college.short ?? hardest.college.name}.`;
  const split = new Set(seats.map((s) => isBangalore(s.college))).size === 2;
  return pageMeta({
    title: fit(65, `COMEDK ${b.short} Cutoff ${YEAR}: All Rounds, ${seats.length} Colleges`, `COMEDK ${b.short} Cutoff ${YEAR}: All Rounds`),
    description: fit(165, `${lead} Rounds 1, 3 and 4 beside ${YEAR - 1}'s final round${split ? ", for Bangalore and the rest of Karnataka" : ""}.`, `${lead} Rounds 1, 3 and 4 beside ${YEAR - 1}'s final round.`),
    path: `/comedk-cutoff/${b.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const b = getBranchPage((await params).branch);
  if (!b) notFound();
  const seats = branchSeats(b.code);
  const blr = seats.filter((s) => isBangalore(s.college));
  const rest = seats.filter((s) => !isBangalore(s.college));
  const both = seats.filter((s) => s.closings[`${YEAR}-${BASE_ROUND}`] && s.closings[`${YEAR - 1}-${BASE_ROUND}`]);
  const harder = both.filter((s) => s.closings[`${YEAR}-${BASE_ROUND}`] < s.closings[`${YEAR - 1}-${BASE_ROUND}`]).length;
  const under = (n: number) => seats.filter((s) => s.base <= n).length;
  const top = inBaseRound(seats).slice(0, 3).map((s) => `${s.college.short ?? s.college.name} at ${fmt(s.base)}`);
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "COMEDK cutoffs", path: "/comedk-cutoff" }, { name: b.short, path: `/comedk-cutoff/${b.slug}` }]} />
      <div className="section-head">
        <h1>COMEDK {b.short} cutoff {YEAR}</h1>
        <p className="lead">
          {b.name} had a closing rank at {seats.length} COMEDK colleges in {YEAR}, {blr.length} of them in and around Bangalore. {top.length > 0 && `The hardest to get in Round ${BASE_ROUND} was ${top[0]}${top.length > 1 ? `, followed by ${top.slice(1).join(" and ")}` : ""}.`}
        </p>
      </div>
      <div className="read stack">
        <p>
          {under(10000) ? `Only ${under(10000)} ${under(10000) === 1 ? "college" : "colleges"} closed inside rank 10,000. ` : "No college closed inside rank 10,000. "}
          By rank 50,000 that rises to {under(50000)}.
          {both.length >= 5 && ` Between ${YEAR - 1} and ${YEAR}, Round ${BASE_ROUND} got harder at ${harder} of the ${both.length} colleges with a Round ${BASE_ROUND} rank in both years, so an older list can mislead you.`}
        </p>
        <p>A closing rank is the rank of the last student who got that seat in that round. The smaller the number, the harder it was to get.</p>
        <p className="small">The figure in bold is Round {BASE_ROUND}, the round we compare your rank with. A dash means COMEDK made no allotment in that round.</p>
      </div>
      {blr.length > 0 && <><h2>{b.short} cutoffs in Bangalore colleges</h2><SeatTable seats={blr} lead="college" caption={`${b.name}, General Merit closing ranks, Bangalore`} /></>}
      {rest.length > 0 && <><h2>{b.short} cutoffs in the rest of Karnataka</h2><SeatTable seats={rest} lead="college" caption={`${b.name}, General Merit closing ranks, outside Bangalore`} /></>}
      <div className="stack" style={{ paddingTop: 24 }}>
        <h2>Other branches</h2>
        <ul className="links">{BRANCH_PAGES.filter((x) => x.code !== b.code).map((x) => <li key={x.code}><Link href={`/comedk-cutoff/${x.slug}`}>{x.short}</Link></li>)}</ul>
        <p><Link href="/tools/comedk-rank-vs-college">Check your own rank against all branches</Link></p>
      </div>
      <AskForm placement="results" heading={`Not sure whether ${b.short} is the right call?`} />
    </div>
  );
}
