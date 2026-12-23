import Link from "next/link";
import { SERVICES } from "@/lib/content";

export function ServiceList({ level = 3 }: { level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <ul className="rows two">
      {SERVICES.map((s) => (
        <li key={s.slug}>
          <div><H style={{ fontSize: "1.35rem" }}><Link href={`/services/${s.slug}`} style={{ color: "inherit" }}>{s.name}</Link></H></div>
          <p>{s.summary}</p>
        </li>
      ))}
    </ul>
  );
}
