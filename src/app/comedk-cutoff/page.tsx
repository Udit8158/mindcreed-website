import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { Crumbs } from "@/components/ui";
import { BASE_ROUND, BRANCH_PAGES, YEAR, branchSeats, inBaseRound, isBangalore } from "@/lib/comedk";
import { fmt } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

const path = "/comedk-cutoff";
export const metadata = pageMeta({
  title: `COMEDK Cutoff ${YEAR} by Branch: CSE, ECE, ISE, AI & ML`,
  description: `COMEDK ${YEAR} closing ranks for each engineering branch, college by college, for Rounds 1, 3 and 4, with ${YEAR - 1}'s final round alongside.`,
  path,
});

export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "COMEDK cutoffs", path }]} />
      <div className="section-head">
        <h1>COMEDK {YEAR} cutoffs by branch</h1>
        <p className="lead">Pick a branch to see where it closed at every college. The same branch can close at rank 400 in one college and past 1,00,000 in another, so the college matters as much as the branch.</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th scope="col">Branch</th><th scope="col" className="n">Colleges</th><th scope="col" className="n hide-s">In Bangalore</th><th scope="col">Hardest to get</th><th scope="col" className="n">Closed at</th></tr></thead>
          <tbody>
            {BRANCH_PAGES.map((b) => {
              const seats = branchSeats(b.code), hardest = inBaseRound(seats)[0];
              return (
                <tr key={b.code}>
                  <th scope="row"><Link href={`${path}/${b.slug}`}>{b.name}</Link></th>
                  <td className="n">{seats.length}</td>
                  <td className="n hide-s">{seats.filter((s) => isBangalore(s.college)).length}</td>
                  <td>{hardest ? hardest.college.short ?? hardest.college.name : "–"}</td>
                  <td className="n">{hardest ? fmt(hardest.base) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small">General Merit closing ranks. Hardest to get is by Round {BASE_ROUND}. <Link href="/data-sources">Where these come from</Link>. Know your rank already? <Link href="/tools/comedk-rank-vs-college">Check it against every college at once</Link>.</p>
      <AskForm placement="results" heading="Want help reading these cutoffs?" />
    </div>
  );
}
