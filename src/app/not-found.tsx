import Link from "next/link";
export const metadata = { title: { absolute: "Page not found | MindCreed" } };
export default function NotFound() {
  return (
    <div className="wrap section first stack">
      <h1>We don&apos;t have that page</h1>
      <p className="lead">The link may be old, or the address mistyped.</p>
      <ul className="links"><li><Link href="/tools/comedk-rank-vs-college">COMEDK rank tool</Link></li><li><Link href="/colleges">Colleges</Link></li><li><Link href="/blog">Blog</Link></li><li><Link href="/contact">Contact</Link></li></ul>
    </div>
  );
}
