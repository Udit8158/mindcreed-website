import Link from "next/link";
import { getTopic, type Post } from "@/lib/content";
import { longDate } from "@/lib/dates";

export function PostList({ posts, level = 2 }: { posts: Post[]; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <ul className="rows two">
      {posts.map((p) => (
        <li key={p.slug}>
          <div><H style={{ fontSize: "1.3rem", lineHeight: 1.25 }}><Link href={`/blog/${p.slug}`} style={{ color: "inherit" }}>{p.title}</Link></H></div>
          <div><p>{p.description}</p><p className="small" style={{ marginTop: 6 }}>{getTopic(p.topic)?.name}, {longDate(p.updated)}</p></div>
        </li>
      ))}
    </ul>
  );
}
