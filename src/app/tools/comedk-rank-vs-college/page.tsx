import Link from "next/link";
import { RankTool } from "@/components/RankTool";
import { ToolAskForm, ToolRankProvider } from "@/components/ToolRank";
import { ChanceKey, Crumbs, FaqList, JsonLd } from "@/components/ui";
import { TOOLS } from "@/config/tools";
import { BANDS, BASE_ROUND, BRANCH_PAGES, COLLEGE_PAGES, FAMILIES, FIRST_YEAR, SEATS, TARGET_YEAR, TOTAL_CLOSING_RANKS, YEAR, closedAt, isBangalore, matchesFor, toolData } from "@/lib/comedk";
import { fmt } from "@/lib/match";
import { pageMeta, toolLd } from "@/lib/seo";

const tool = TOOLS.find((t) => t.slug === "comedk-rank-vs-college")!;
const path = `/tools/${tool.slug}`;
export const metadata = pageMeta({
  title: `COMEDK Rank vs College ${TARGET_YEAR}: Free College Predictor`,
  description: `Enter your COMEDK rank to see the colleges and branches it can get you, using official Round 1, 3 and 4 cutoffs from ${YEAR}. Free, no login or OTP.`,
  path,
});

const faq = [
  { q: "How do I read the result?", a: `Each row is one branch at one college. We compare your rank with where that seat closed in Round ${BASE_ROUND} of ${YEAR}. Likely means your rank was at least 10% better than the closing rank, borderline means it was better by less than that, and stretch means it closed up to 10% before your rank, or only reached your rank in another round. Seats that closed earlier than that are left out.` },
  { q: `Will the ${TARGET_YEAR} cutoffs be the same?`, a: "No. They usually land in the same region, but a branch can move by thousands of ranks from one year to the next. Use the list to plan your options, and keep some that closed well after your rank." },
  { q: "Which category are these ranks for?", a: "General Merit. COMEDK also publishes separate closing ranks for Kalyana Karnataka (KKR) candidates, which are much higher for the same seat. If you see a surprisingly generous cutoff on another site, check whether it is a KKR rank." },
  { q: "Why is there a dash in some columns?", a: `COMEDK made no allotment to that seat in that round. It may have been full, or nobody who qualified asked for it. If the dash is under Round ${BASE_ROUND}, we compare your rank with Round 4 instead, or with Round 1 if Round 4 is empty too.` },
  { q: "Can I convert my COMEDK marks to a rank here?", a: "Not reliably. COMEDK doesn't publish a marks-to-rank table, so any chart you find is someone's estimate. Wait for your rank card, then use this page." },
  { q: "Do I have to give my phone number?", a: "No. The full result is on this page. The callback form is there only if you want to talk to someone." },
];

export default function Page() {
  return (
    <div className="wrap section first stack">
      <JsonLd data={toolLd({ name: tool.name, description: tool.description, path })} />
      <Crumbs items={[{ name: "Tools", path: "/tools" }, { name: tool.name, path }]} />
      <div className="section-head">
        <h1>COMEDK rank vs college: what can your rank get you?</h1>
        <p className="lead">Type your COMEDK rank to see which colleges and branches closed near it in {YEAR}, and how each one moved between rounds. Use it to plan for {TARGET_YEAR}, and expect the numbers to move.</p>
      </div>
      <ToolRankProvider>
      <RankTool data={toolData()} families={FAMILIES.map((f) => ({ id: f.id, label: f.label }))} />
      <ChanceKey />
      <section className="stack" style={{ paddingTop: 36 }}>
        <h2>What each COMEDK rank could get in {YEAR}</h2>
        <p className="read">A quick look across the range, not counting stretches. Open a rank for the full list and what to think about at that point.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">COMEDK rank</th><th scope="col" className="n">Colleges in reach</th><th scope="col" className="n hide-s">In Bangalore</th><th scope="col">Nearest CSE seats in Bangalore</th></tr></thead>
            <tbody>
              {BANDS.map((b) => {
                const open = matchesFor(b.rank).filter((m) => m.chance !== "stretch").map((m) => m.seat);
                const blr = open.filter((s) => isBangalore(s.college));
                return (
                  <tr key={b.rank}>
                    <th scope="row"><Link href={`/comedk-rank/${b.rank}`}>{fmt(b.rank)} rank</Link></th>
                    <td className="n">{new Set(open.map((s) => s.college.code)).size}</td>
                    <td className="n hide-s">{new Set(blr.map((s) => s.college.code)).size}</td>
                    <td>{blr.filter((s) => s.branch.code === "CS").slice(0, 3).map((s) => `${s.college.short ?? s.college.name} (${closedAt(s)})`).join(", ")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="split" style={{ paddingTop: 36 }}>
        <div className="stack">
          <h2>How to use this for option entry</h2>
          <ol className="steps">
            <li><h3>Start with what you want</h3><p>List the seats you&apos;d be happiest with first, even the ones marked as a stretch. COMEDK goes down your list in order, so a hopeful choice at the top doesn&apos;t cost you a safer one below it.</p></li>
            <li><h3>Then add borderline seats</h3><p>These closed just after your rank. Some will move out of reach and some won&apos;t, so list several.</p></li>
            <li><h3>Finish with likely ones you&apos;d accept</h3><p>Leave out any college you wouldn&apos;t join. In 2026 a Round 4 seat could not be cancelled, and students who didn&apos;t join lost the fee.</p></li>
          </ol>
        </div>
        <div className="stack">
          <h2>What is behind it</h2>
          <p>{fmt(TOTAL_CLOSING_RANKS)} closing ranks taken from COMEDK&apos;s own cutoff sheets, {FIRST_YEAR} to {YEAR}. The tool shows {fmt(SEATS.length)} college and branch combinations at {new Set(SEATS.map((s) => s.college.code)).size} colleges.</p>
          <p><Link href="/data-sources">See every source sheet</Link>.</p>
          <h3>Browse instead</h3>
          <ul className="links">{BRANCH_PAGES.slice(0, 6).map((b) => <li key={b.code}><Link href={`/comedk-cutoff/${b.slug}`}>{b.short} cutoffs</Link></li>)}{COLLEGE_PAGES.slice(0, 5).map((c) => <li key={c.code}><Link href={`/colleges/${c.slug}`}>{c.short ?? c.name}</Link></li>)}</ul>
        </div>
      </section>
      <ToolAskForm heading="Unsure how to order your options?" text="Leave your number and rank. A counsellor will call and go through the list with you." />
      </ToolRankProvider>
      <FaqList items={faq} />
    </div>
  );
}
