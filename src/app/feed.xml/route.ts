import { SITE } from "@/config/site";
import { POSTS } from "@/lib/content";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function GET() {
  const items = POSTS.map((p) => `<item><title>${esc(p.title)}</title><link>${abs(`/blog/${p.slug}`)}</link><guid>${abs(`/blog/${p.slug}`)}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${SITE.name} blog</title><link>${abs("/blog")}</link><description>${esc(SITE.tagline)}</description><language>en-in</language>${items}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
