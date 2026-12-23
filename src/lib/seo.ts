import type { Metadata } from "next";
import { SITE } from "@/config/site";

/** The first wording that fits, for titles and descriptions built from data. List them longest first. */
export const fit = (max: number, ...options: string[]) => options.find((o) => o.length <= max) ?? options[options.length - 1];

export const abs = (path: string) => `${SITE.url}${path === "/" ? "" : path}`;

/** Title, description, canonical and share tags for one page. */
export function pageMeta(opts: {
  title: string; description: string; path: string;
  type?: "website" | "article"; published?: string; updated?: string;
}): Metadata {
  const { title, description, path, type = "website", published, updated } = opts;
  const image = `/og?title=${encodeURIComponent(title)}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: abs(path) },
    openGraph: {
      title, description, url: abs(path), siteName: SITE.name, locale: "en_IN", type,
      images: [{ url: abs(image), width: 1200, height: 630, alt: title }],
      ...(type === "article" ? { publishedTime: published, modifiedTime: updated ?? published } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [abs(image)] },
  };
}

type Json = Record<string, unknown>;
export const ORG_ID = `${SITE.url}/#organization`;

export const organizationLd: Json = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE.name,
  url: SITE.url,
  logo: abs("/icon.svg"),
  description: SITE.tagline,
  areaServed: { "@type": "State", name: SITE.region },
  sameAs: [SITE.youtube],
  contactPoint: { "@type": "ContactPoint", telephone: SITE.phoneDisplay, contactType: "admissions counselling", areaServed: "IN" },
};
export const websiteLd: Json = {
  "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE.url}/#website`,
  name: SITE.name, url: SITE.url, inLanguage: "en-IN", publisher: { "@id": ORG_ID },
};
export type Crumb = { name: string; path: string };
export const breadcrumbLd = (crumbs: Crumb[]): Json => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
});
export const serviceLd = (o: { name: string; description: string; path: string }): Json => ({
  "@context": "https://schema.org", "@type": "Service", name: o.name, description: o.description,
  url: abs(o.path), provider: { "@id": ORG_ID }, areaServed: { "@type": "State", name: SITE.region },
});
export const articleLd = (o: { title: string; description: string; path: string; published: string; updated: string }): Json => ({
  "@context": "https://schema.org", "@type": "BlogPosting", headline: o.title, description: o.description,
  datePublished: o.published, dateModified: o.updated, inLanguage: "en-IN",
  mainEntityOfPage: abs(o.path), image: abs(`/og?title=${encodeURIComponent(o.title)}`),
  author: { "@id": ORG_ID, "@type": "Organization", name: SITE.name, url: SITE.url }, publisher: { "@id": ORG_ID },
});
export const videoLd = (v: { id: string; title: string; description: string; published: string; durationSeconds: number | null }): Json => ({
  "@context": "https://schema.org", "@type": "VideoObject", name: v.title, description: v.description,
  thumbnailUrl: [`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`], uploadDate: `${v.published}T00:00:00+05:30`,
  embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`, contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
  ...(v.durationSeconds ? { duration: `PT${v.durationSeconds}S` } : {}), publisher: { "@id": ORG_ID },
});
export const toolLd = (o: { name: string; description: string; path: string }): Json => ({
  "@context": "https://schema.org", "@type": "WebApplication", name: o.name, description: o.description, url: abs(o.path),
  applicationCategory: "EducationalApplication", operatingSystem: "Any", isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "INR" }, provider: { "@id": ORG_ID },
});
