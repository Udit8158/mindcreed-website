/**
 * Everything about the business that appears on the site. Change it here and it
 * changes everywhere, including structured data and the sitemap.
 */
const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE = {
  name: "MindCreed",
  /** Set NEXT_PUBLIC_SITE_URL to the real domain at launch. */
  url: explicitUrl ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000"),
  /**
   * Search engines are kept out until NEXT_PUBLIC_SITE_URL is set, so a preview
   * deployment can never compete with the real domain in Google.
   */
  indexable: Boolean(explicitUrl),
  tagline: "Engineering admission counselling in Bangalore for colleges across Karnataka",
  city: "Bengaluru",
  region: "Karnataka",
  youtube: "https://www.youtube.com/@mindcreed23",
  whatsapp: "919740916666",
  phoneDisplay: "+91 97409 16666",
  phoneHref: "tel:+919740916666",
} as const;

/**
 * Facts only MindCreed can supply. While one is null, nothing is shown for it.
 * Fill them in with plain sentences and they appear on the About and Contact
 * pages. "How are you paid?" is the question parents most want answered.
 */
export const BUSINESS: { experience: string | null; howWeArePaid: string | null; collegeTies: string | null; address: string | null; hours: string | null } = {
  /** Given by MindCreed in December 2026. Shown on the home and About pages. */
  experience: "10+ years",
  /** Given by MindCreed in December 2026. On the About page and in the home page questions. AskForm also says the call is free. */
  howWeArePaid: "The phone call is free. If you decide to go ahead with us, we meet in person and talk about our fee then. We usually charge it after the admission is done. The college's own fees are separate, and you pay those directly to the college.",
  collegeTies: null,
  address: null,
  hours: null,
};

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/colleges", label: "Colleges" },
  { href: "/tools/comedk-rank-vs-college", label: "COMEDK rank tool" },
  { href: "/videos", label: "Videos" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
] as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
