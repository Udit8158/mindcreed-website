import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { Edge } from "@/components/Edge";
import { OmrRank } from "@/components/OmrRank";
import { PostList } from "@/components/PostList";
import { ServiceList } from "@/components/ServiceList";
import { SeatTable, FaqList } from "@/components/ui";
import { VideoGrid } from "@/components/VideoGrid";
import { BUSINESS, SITE } from "@/config/site";
import { BANDS, COLLEGE_PAGES, SEATS, YEAR, branchSeats, isBangalore } from "@/lib/comedk";
import { INTERVIEWED, PODCASTS, PODCAST_COUNT, POSTS } from "@/lib/content";
import { fmt } from "@/lib/match";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Engineering Admission Consultants in Bangalore | MindCreed",
  description: "We help you choose a private engineering college in Karnataka and apply through COMEDK, KCET or direct admission. Check your rank free, or ask for a call.",
  path: "/",
});

const faq = [
  { q: "What does MindCreed do?", a: "We help students and parents with engineering admission in Karnataka: reading your rank, choosing colleges and branches, planning your options for COMEDK or KCET, and applying directly to private colleges through management quota." },
  ...(BUSINESS.howWeArePaid ? [{ q: "Is the call free, and what do you charge?", a: BUSINESS.howWeArePaid }] : []),
  { q: "Can you guarantee me a seat?", a: "No, and be careful with anyone who says they can. COMEDK and KEA allot counselling seats by rank, and the college decides on its own management seats. You apply to the college yourself, and we help you prepare." },
  { q: "I don't have a rank yet. Is it too early to call?", a: `No. Before the exam is a good time to work out which exams to write, what rank the colleges you like would need, and what your family can spend. You can also type the rank you're aiming for into the rank tool and see what it reached in ${YEAR}.` },
  { q: "I have a low COMEDK rank. Is it worth calling?", a: "Yes. Check the rank tool first, because more colleges are open at higher ranks than most people expect. If nothing there suits you, we can talk about KCET, later rounds and direct admission." },
  { q: "Do you only work with Bangalore colleges?", a: "No. We work with private engineering colleges across Karnataka, not only in and around Bangalore. The rank tool and cutoff tables cover COMEDK colleges across the state too." },
];

export default function Home() {
  const blr = COLLEGE_PAGES.filter(isBangalore);
  const featured = PODCASTS.filter((v) => v.featured);
  const cse = branchSeats("CS").filter((s) => isBangalore(s.college)).slice(0, 8);
  return (
    <>
      <div className="wrap section first split hero">
        <div className="stack">
          <h1>Find the right engineering college for your rank and budget</h1>
          <p className="lead">MindCreed is an engineering admission consultancy in Bangalore, with {BUSINESS.experience && `${BUSINESS.experience} of experience and `}{PODCAST_COUNT} podcasts with college students. We help you work out which private colleges across Karnataka are realistic, then apply through COMEDK, KCET or direct admission.</p>
          <p>No rank yet? Type the one you&apos;re aiming for, or <a href="#callback">ask us to call you</a>.</p>
        </div>
        <OmrRank closings={SEATS.map((s) => s.base)} year={YEAR} />
        <div className="actions"><Link href="/videos#students" className="btn plain">Hear from students at {INTERVIEWED.length} colleges</Link><Link href="/services/direct-admission-bangalore" className="btn plain">How direct admission works</Link></div>
      </div>

      <section className="wrap section">
        <div className="section-head"><h2>Three ways into a private engineering college, and how we help</h2></div>
        <ServiceList />
      </section>

      <section className="section wash">
        <div className="wrap">
          <div className="section-head">
            <h2>What students say about their own college</h2>
            <p>We ask people who study at a college, or have just finished there, what the brochure leaves out: how placements went in their branch, how strict attendance is, whether the hostel is worth it. These are {featured.length} of our {PODCAST_COUNT} podcasts. Watch a few before you talk to us.</p>
          </div>
          <VideoGrid videos={featured} />
          <div className="actions"><Link href="/videos#students" className="btn plain">All student interviews</Link><a className="btn plain" href={SITE.youtube} target="_blank" rel="noopener">MindCreed on YouTube</a></div>
        </div>
      </section>

      <section className="wrap section stack">
        <div className="section-head">
          <h2>Where CSE closed in Bangalore in {YEAR}</h2>
          <p>The eight hardest computer science seats to get through COMEDK. Each number is the rank of the last student who got in. We have a table like this for {blr.length} colleges in and around the city.</p>
        </div>
        <SeatTable seats={cse} lead="college" caption="COMEDK General Merit closing ranks for Computer Science and Engineering" />
        <p><Link href="/colleges">Engineering colleges in Bangalore, by area</Link></p>
        <h3 style={{ paddingTop: 16 }}>What can your COMEDK rank get you?</h3>
        <ul className="links">{BANDS.map((b) => <li key={b.rank}><Link href={`/comedk-rank/${b.rank}`} prefetch={false}>{fmt(b.rank)} rank</Link></li>)}</ul>
      </section>

      <section className="wrap section split">
        <div className="stack">
          <h2>What happens when you ask for a call</h2>
          <ol className="steps">
            <li><h3>We start with your situation</h3><p>Your rank or marks, the branches you&apos;d consider, your budget, and how far you&apos;re willing to travel or whether you need a hostel.</p></li>
            <li><h3>We narrow it to a shortlist</h3><p>Colleges you have a fair chance at, with the reasons for each one and what to check when you visit.</p></li>
            <li><h3>You pick the route</h3><p>COMEDK, KCET, direct admission or a mix. We help with the forms, the documents and the dates for whichever you choose.</p></li>
          </ol>
        </div>
        <div className="stack">
          <h2>What we won&apos;t tell you</h2>
          <p>That a seat is guaranteed, or that every college is a good one. Nobody outside COMEDK, KEA or the college can promise an allotment.</p>
          <p>Before you pay a college anything, ask for the full four-year fee in writing, what is refundable, and a receipt in the college&apos;s name. If someone is in a hurry to take your money without those, wait.</p>
          <p><Link href="/about">More about how we work</Link></p>
        </div>
      </section>

      <Edge />

      <div className="wrap section"><AskForm placement="home" /></div>
      <div className="wrap section read" style={{ marginInline: "auto", maxWidth: "var(--wide)" }}><FaqList items={faq} /></div>

      {POSTS.length > 0 && (
        <section className="wrap section">
          <div className="section-head"><h2>From the blog</h2></div>
          <PostList posts={POSTS.slice(0, 5)} level={3} />
          <p style={{ marginTop: 20 }}><Link href="/blog">All articles</Link></p>
        </section>
      )}
    </>
  );
}
