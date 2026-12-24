import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { mdxComponents } from "@/components/mdx";
import { PostList } from "@/components/PostList";
import { Player } from "@/components/Video";
import { Crumbs, FaqList, JsonLd } from "@/components/ui";
import { SITE } from "@/config/site";
import { collegeHref, getCollege } from "@/lib/comedk";
import { POSTS, TOPIC_PAGES, getPost, getTopic, getVideo, relatedPosts, renderMdx } from "@/lib/content";
import { longDate } from "@/lib/dates";
import { articleLd, pageMeta, videoLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props) {
  const p = getPost((await params).slug);
  return p ? pageMeta({ title: p.seoTitle, description: p.description, path: `/blog/${p.slug}`, type: "article", published: p.published, updated: p.updated }) : {};
}

export default async function Page({ params }: Props) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const Content = await renderMdx(p.body);
  const path = `/blog/${p.slug}`;
  const topic = getTopic(p.topic)!;
  const main = p.videos[0] ? getVideo(p.videos[0]) : undefined;
  const colleges = p.colleges.map(getCollege).filter((c) => c && collegeHref(c));
  const crumbs = [{ name: "Blog", path: "/blog" }, ...(TOPIC_PAGES.includes(topic) ? [{ name: topic.name, path: `/blog/topic/${topic.slug}` }] : []), { name: p.title, path }];
  return (
    <div className="wrap section first">
      <JsonLd data={[articleLd({ ...p, path }), ...(main?.published ? [videoLd({ ...main, published: main.published, description: main.title })] : [])]} />
      <Crumbs items={crumbs} />
      <div className="article">
        <article className="stack">
          <h1 style={{ fontSize: "clamp(2rem, 4.4vw, 2.9rem)" }}>{p.title}</h1>
          <p className="small">By {SITE.name}. {p.updated !== p.published ? `Updated ${longDate(p.updated)}` : longDate(p.published)}. {p.readMinutes} minute read.</p>
          <p className="answer">{p.summary}</p>
          {main && <Player id={main.id} title={main.title} caption={`This article is based on our video: ${main.title}`} />}
          <div className="prose"><Content components={mdxComponents} /></div>
          <div style={{ paddingTop: 20 }}><FaqList items={p.faq} /></div>
          {p.sources.length > 0 && <section className="stack" style={{ paddingTop: 20 }}><h2 style={{ fontSize: "1.3rem" }}>Sources</h2><ul className="sources">{p.sources.map((s) => <li key={s.label}>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.label}</a> : s.label}</li>)}</ul></section>}
        </article>
        <aside className="toc stack">
          {p.headings.length > 2 && <nav aria-label="On this page"><h2>On this page</h2><ol>{p.headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol></nav>}
          <div><h2>Use your rank</h2><p><Link href="/tools/comedk-rank-vs-college">COMEDK rank vs college tool</Link></p></div>
          {colleges.length > 0 && <div><h2>Cutoffs</h2><ol>{colleges.map((c) => <li key={c!.code}><Link href={collegeHref(c!)!}>{c!.short ?? c!.name}</Link></li>)}</ol></div>}
        </aside>
      </div>
      <div className="section"><AskForm placement="blog" heading={topic.ask} /></div>
      {relatedPosts(p).length > 0 && <section className="stack"><h2>Read next</h2><PostList posts={relatedPosts(p)} level={3} /></section>}
    </div>
  );
}
