import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { Crumbs } from "@/components/ui";
import { BUSINESS, SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About MindCreed: Engineering Admission Help in Bangalore",
  description: "MindCreed is an admission consultancy in Bangalore for private engineering colleges. What we do, how we judge a college and what we will not promise.",
  path: "/about",
});
export default function Page() {
  return (
    <div className="wrap section first">
      <Crumbs items={[{ name: "About", path: "/about" }]} />
      <div className="read stack">
        <h1>About MindCreed</h1>
        <p className="lead">We help students choose and apply to private engineering colleges in Bangalore, and we care about whether they&apos;ll still be happy with the choice in third year.</p>
        <div className="prose">
          <h2>What we do</h2>
          <p>Bangalore has more private engineering colleges than any family can visit. Some are excellent, some are excellent in one or two branches, and some are mainly good at advertising. We help you tell them apart, and then help you apply through COMEDK, KCET or <Link href="/services/direct-admission-bangalore">direct admission</Link>.</p>
          <h2>How we judge a college</h2>
          <p>We interview students on camera and publish the conversation on <a href={SITE.youtube} target="_blank" rel="noopener">our YouTube channel</a>. We ask about the branch they are in, not the college in general, because that is where the differences are.</p>
          <p>We read those interviews next to the closing ranks COMEDK publishes. A cutoff shows how many students wanted a seat. It doesn&apos;t show whether they were glad they took it, which is why we use both. <Link href="/data-sources">Our data page</Link> lists every sheet we use.</p>
          <h2>What we won&apos;t do</h2>
          <ul>
            <li>Promise a seat. COMEDK and KEA allot by rank, and a college decides on its own management seats.</li>
            <li>Hide a result behind a phone number. The rank tool and the cutoff tables are open to everyone.</li>
            <li>Quote a placement or fee figure without saying where it came from.</li>
          </ul>
          {(BUSINESS.howWeArePaid || BUSINESS.collegeTies) && <h2>How we are paid</h2>}
          {BUSINESS.howWeArePaid && <p>{BUSINESS.howWeArePaid}</p>}
          {BUSINESS.collegeTies && <p>{BUSINESS.collegeTies}</p>}
          <h2>What we are not</h2>
          <p>We are not COMEDK, KEA, VTU or a college, and we don&apos;t speak for any of them. Some colleges, RVCE and BMSCE among them, say plainly that they don&apos;t deal with consultants. You apply to those colleges yourself, and we help you prepare. When a date or a rule matters, check the official notice.</p>
        </div>
      </div>
      <div className="section"><AskForm placement="contact" /></div>
    </div>
  );
}
