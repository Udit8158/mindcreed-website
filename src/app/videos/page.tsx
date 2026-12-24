import { AskForm } from "@/components/AskForm";
import { Crumbs } from "@/components/ui";
import { VideoGrid } from "@/components/VideoGrid";
import { SITE } from "@/config/site";
import { PODCASTS, VIDEOS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Engineering College Reviews by Students, on Video | MindCreed",
  description: "Student interviews, college comparisons and COMEDK explainers from the MindCreed YouTube channel. RVCE, BMSCE, MSRIT, PES, DSCE, BMSIT, CMRIT and more.",
  path: "/videos",
});
const of = (...formats: string[]) => VIDEOS.filter((v) => formats.includes(v.format));
const GROUPS = [
  { id: "students", title: "Students on their own colleges", text: "Full conversations, mostly half an hour or longer.", videos: PODCASTS },
  { id: "compared", title: "Colleges compared", text: "Two or more colleges side by side, usually ones with a similar cutoff.", videos: of("comparison") },
  { id: "comedk", title: "COMEDK cutoffs and counselling", text: "What each round's results meant, how to fill options, and other exams worth writing.", videos: of("cutoff", "exam") },
  { id: "reviews", title: "Reviews and direct admission", text: "Shorter reviews, and how management quota works at specific colleges.", videos: of("review", "admission") },
];
// Colleges you can reach through COMEDK come first. Newest first within each half.
const local = (v: (typeof VIDEOS)[number]) => Number(v.colleges.length > 0);

export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Videos", path: "/videos" }]} />
      <div className="section-head"><h1>Engineering college reviews, on video</h1><p className="lead">We ask students what a brochure leaves out. These are the ones we&apos;d start with. Everything else is on <a href={SITE.youtube} target="_blank" rel="noopener">our YouTube channel</a>.</p></div>
      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className="section">
          <div className="section-head"><h2>{g.title}</h2><p>{g.text}</p></div>
          <VideoGrid videos={[...g.videos].sort((a, b) => local(b) - local(a))} />
        </section>
      ))}
      <AskForm placement="home" heading="Seen a college you like?" text="Leave your number and we'll call to talk it through: the cutoff, the fee and whether it suits you. Add your rank if you have one." />
    </div>
  );
}
