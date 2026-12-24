import Link from "next/link";
import { notFound } from "next/navigation";
import { AskForm } from "@/components/AskForm";
import { mdxComponents } from "@/components/mdx";
import { PostList } from "@/components/PostList";
import { Crumbs, FaqList, JsonLd } from "@/components/ui";
import { SERVICES, getPost, getService, renderMdx, type Post } from "@/lib/content";
import { pageMeta, serviceLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: Props) {
  const s = getService((await params).slug);
  return s ? pageMeta({ title: s.seoTitle, description: s.description, path: `/services/${s.slug}` }) : {};
}
export default async function Page({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const Content = await renderMdx(s.body);
  const path = `/services/${s.slug}`;
  const posts = s.related.map(getPost).filter((p): p is Post => Boolean(p));
  return (
    <div className="wrap section first stack">
      <JsonLd data={serviceLd({ name: s.name, description: s.description, path })} />
      <Crumbs items={[{ name: "Services", path: "/services" }, { name: s.name, path }]} />
      <div className="article">
        <div className="stack">
          <h1>{s.title}</h1>
          <p className="lead">{s.summary}</p>
          <div className="actions"><a href="#callback" className="btn">Get a callback</a></div>
          <div className="prose" style={{ paddingTop: 16 }}><Content components={mdxComponents} /></div>
        </div>
        <aside className="toc stack">
          <div><h2>Other services</h2><ol>{SERVICES.filter((x) => x.slug !== s.slug).map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`}>{x.name}</Link></li>)}</ol></div>
          <div><h2>Check first</h2><ol><li><Link href="/tools/comedk-rank-vs-college">COMEDK rank vs college</Link></li><li><Link href="/colleges">Colleges in Bangalore</Link></li></ol></div>
        </aside>
      </div>
      <div style={{ paddingTop: 24 }}><AskForm placement="service" heading={s.ask.heading} text={s.ask.text} /></div>
      <FaqList items={s.faq} />
      {posts.length > 0 && <section className="stack" style={{ paddingTop: 20 }}><h2>Worth reading first</h2><PostList posts={posts} level={3} /></section>}
    </div>
  );
}
