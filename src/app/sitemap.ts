import type { MetadataRoute } from "next";
import { TOOLS } from "@/config/tools";
import { BANDS, BRANCH_PAGES, COLLEGE_PAGES, DATA_UPDATED } from "@/lib/comedk";
import { POSTS, SERVICES, TOPIC_PAGES } from "@/lib/content";
import { abs } from "@/lib/seo";

/** lastModified is only given where we know the real date. Google ignores it otherwise. */
export default function sitemap(): MetadataRoute.Sitemap {
  const plain = ["/", "/services", ...SERVICES.map((s) => `/services/${s.slug}`), "/tools", "/videos", "/blog", ...TOPIC_PAGES.map((t) => `/blog/topic/${t.slug}`), "/about", "/contact", "/privacy"];
  const data = [...TOOLS.map((t) => `/tools/${t.slug}`), "/comedk-cutoff", ...BRANCH_PAGES.map((b) => `/comedk-cutoff/${b.slug}`), ...BANDS.map((b) => `/comedk-rank/${b.rank}`), "/colleges", ...COLLEGE_PAGES.map((c) => `/colleges/${c.slug}`), "/data-sources"];
  return [
    ...plain.map((p) => ({ url: abs(p) })),
    ...data.map((p) => ({ url: abs(p), lastModified: DATA_UPDATED })),
    ...POSTS.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updated })),
  ];
}
