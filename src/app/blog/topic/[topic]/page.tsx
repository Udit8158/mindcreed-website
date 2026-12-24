import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { PostList } from "@/components/PostList";
import { Crumbs } from "@/components/ui";
import { POSTS, TOPIC_PAGES } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPIC_PAGES.map((t) => ({ topic: t.slug }));
export async function generateMetadata({ params }: Props) {
  const slug = (await params).topic;
  const t = TOPIC_PAGES.find((x) => x.slug === slug);
  return t ? pageMeta({ title: `${t.name}: Guides from MindCreed`, description: `${t.description} Guides based on official data and our own videos.`, path: `/blog/topic/${t.slug}` }) : {};
}
export default async function Page({ params }: Props) {
  const slug = (await params).topic;
  const t = TOPIC_PAGES.find((x) => x.slug === slug);
  if (!t) notFound();
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Blog", path: "/blog" }, { name: t.name, path: `/blog/topic/${t.slug}` }]} />
      <div className="section-head"><h1>{t.name}</h1><p className="lead">{t.description}</p></div>
      <PostList posts={POSTS.filter((p) => p.topic === t.slug)} />
      <AskForm placement="blog" heading={t.ask} />
    </div>
  );
}
