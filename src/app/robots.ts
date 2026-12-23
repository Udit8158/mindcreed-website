import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { abs } from "@/lib/seo";

/**
 * Before launch every page carries noindex (see layout.tsx). Crawling stays
 * allowed even then, because a blocked crawler never sees the noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, ...(SITE.indexable ? { sitemap: abs("/sitemap.xml") } : {}) };
}
