import Link from "next/link";
import { AskForm } from "@/components/AskForm";
import { Crumbs } from "@/components/ui";
import { BUSINESS, SITE } from "@/config/site";
import { PODCAST_COLLEGES, PODCAST_HOURS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About MindCreed: Engineering Admission Help in Bangalore",
  description: "MindCreed is an engineering admission consultancy in Bangalore. What we do, how we judge a college, and what we won't promise you.",
  path: "/about",
});
export default function Page() {
  return (
    <div className="wrap section first">
      <Crumbs items={[{ name: "About", path: "/about" }]} />
      <div className="read stack">
        <h1>About MindCreed</h1>
        <p className="lead">We help students choose and apply to private engineering colleges across Karnataka, and we care about whether they&apos;ll still be happy with the choice in third year.</p>
        <div className="prose">
          <h2>What we do</h2>
          <p>Karnataka has more private engineering colleges than any family can visit. Some are excellent, some are excellent in one or two branches, and some are mainly good at advertising. We help you tell them apart, and then help you apply through COMEDK, KCET or <Link href="/services/direct-admission-bangalore">direct admission</Link>.</p>
          {BUSINESS.experience && <p>We&apos;ve worked with students and with private engineering colleges across Karnataka for {BUSINESS.experience}.</p>}
          <h2>How we judge a college</h2>
          <p>We interview students on camera and publish the conversation on <a href={SITE.youtube} target="_blank" rel="noopener">our YouTube channel</a>. So far we&apos;ve <Link href="/videos#students">sat down with students</Link> from {PODCAST_COLLEGES} colleges across India, for more than {PODCAST_HOURS} hours. We ask how placements went in their branch, and what the campus, hostel, attendance and fees are like.</p>
          <p>We read those interviews next to the closing ranks COMEDK publishes. A cutoff shows how many students wanted a seat. It doesn&apos;t show whether they were glad they took it, which is why we use both. <Link href="/data-sources">Our data page</Link> lists every sheet we use.</p>
          <h2>What we won&apos;t do</h2>
          <ul>
            <li>Promise a seat. COMEDK and KEA allot by rank, and a college decides on its own management seats.</li>
            <li>Hide a result behind a phone number. The rank tool and the cutoff tables are open to everyone.</li>
            <li>Quote a placement or fee figure without saying where it came from.</li>
          </ul>
          {(BUSINESS.howWeArePaid || BUSINESS.collegeTies) && <h2>What we charge</h2>}
          {BUSINESS.howWeArePaid && <p>{BUSINESS.howWeArePaid}</p>}
          {BUSINESS.collegeTies && <p>{BUSINESS.collegeTies}</p>}
        </div>
      </div>
      <div className="section"><AskForm placement="contact" heading="Have a question for us?" /></div>
    </div>
  );
}
