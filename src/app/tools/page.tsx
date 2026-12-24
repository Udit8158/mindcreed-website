import Link from "next/link";
import { Crumbs } from "@/components/ui";
import { TOOLS } from "@/config/tools";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Engineering Admission Tools for Karnataka | MindCreed",
  description: "Free tools for engineering admissions in Karnataka, built on official cutoff data. Check which colleges your COMEDK rank can get you. No sign-up.",
  path: "/tools",
});
export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Tools", path: "/tools" }]} />
      <div className="section-head"><h1>Engineering admission tools for Karnataka</h1><p className="lead">Built on official data, free to use, and you never have to leave a phone number to see a result.</p></div>
      <ul className="rows two">{TOOLS.map((t) => <li key={t.slug}><h2 style={{ fontSize: "1.4rem" }}><Link href={`/tools/${t.slug}`}>{t.name}</Link></h2><p>{t.description}</p></li>)}</ul>
      <h2 style={{ paddingTop: 24 }}>Also useful</h2>
      <ul className="links"><li><Link href="/comedk-cutoff">COMEDK cutoffs by branch</Link></li><li><Link href="/colleges">Colleges in Bangalore by area</Link></li></ul>
    </div>
  );
}
