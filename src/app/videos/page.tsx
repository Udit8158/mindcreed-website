import { AskForm } from "@/components/AskForm";
import { Crumbs } from "@/components/ui";
import { VideoGrid } from "@/components/VideoGrid";
import { SITE } from "@/config/site";
import { VIDEOS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "College Review Videos: Bangalore Engineering Students Talk",
  description: "Student interviews, college comparisons and COMEDK explainers from the MindCreed YouTube channel. RVCE, BMSCE, MSRIT, PES, DSCE, BMSIT, CMRIT and more.",
  path: "/videos",
});
const GROUPS = [
  { title: "Students on their own colleges", text: "Full conversations, mostly half an hour or longer.", formats: ["podcast"] },
  { title: "Colleges compared", text: "Two or more colleges side by side, usually ones with a similar cutoff.", formats: ["comparison"] },
  { title: "COMEDK cutoffs and counselling", text: "What each round's results meant and how to fill options.", formats: ["cutoff", "exam"] },
  { title: "Reviews and direct admission", text: "Shorter reviews, and how management quota works at specific colleges.", formats: ["review", "admission"] },
];
// Colleges you can reach through COMEDK come first. Newest first within each half.
const local = (v: (typeof VIDEOS)[number]) => Number(v.colleges.length > 0);

export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Videos", path: "/videos" }]} />
      <div className="section-head"><h1>Engineering college reviews, on video</h1><p className="lead">We ask students what a brochure leaves out. These are the ones we&apos;d start with. Everything else is on <a href={SITE.youtube} target="_blank" rel="noopener">our YouTube channel</a>.</p></div>
      {GROUPS.map((g) => (
        <section key={g.title} className="section">
          <div className="section-head"><h2>{g.title}</h2><p>{g.text}</p></div>
          <VideoGrid videos={VIDEOS.filter((v) => g.formats.includes(v.format)).sort((a, b) => local(b) - local(a))} />
        </section>
      ))}
      <AskForm placement="home" />
    </div>
  );
}
