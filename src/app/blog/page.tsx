import Link from "next/link";
import { PostList } from "@/components/PostList";
import { Crumbs } from "@/components/ui";
import { POSTS, TOPIC_PAGES } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Engineering Admissions Blog: COMEDK, Reviews, Comparisons",
  description: "College reviews, comparisons and COMEDK explainers for students choosing an engineering college in Bangalore. Written from our student interviews and official data.",
  path: "/blog",
});
export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Blog", path: "/blog" }]} />
      <div className="section-head"><h1>Engineering admissions, written down</h1><p className="lead">Most of these started as a video on our channel. We go back to the interview, check the numbers against official sources, and write up what holds.</p></div>
      {TOPIC_PAGES.length > 0 && <ul className="links">{TOPIC_PAGES.map((t) => <li key={t.slug}><Link href={`/blog/topic/${t.slug}`}>{t.name}</Link></li>)}</ul>}
      <PostList posts={POSTS} />
    </div>
  );
}
