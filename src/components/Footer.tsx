import Link from "next/link";
import { SITE, whatsappLink } from "@/config/site";
import { TOOLS } from "@/config/tools";
import { SERVICES } from "@/lib/content";
import { BRANCH_PAGES } from "@/lib/comedk";
import { ContactLink } from "./ContactLink";
import { Mark } from "./Mark";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="stack">
            <span className="logo"><Mark />{SITE.name}</span>
            <p className="small">{SITE.tagline}.</p>
            <p className="small">
              <ContactLink href={SITE.phoneHref} placement="footer">{SITE.phoneDisplay}</ContactLink>
              {" · "}
              <ContactLink href={whatsappLink("Hi MindCreed, I'd like help with engineering admission in Karnataka.")} placement="footer">WhatsApp</ContactLink>
            </p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>{SERVICES.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.name}</Link></li>)}</ul>
          </div>
          <div>
            <h2>COMEDK</h2>
            <ul>
              {TOOLS.map((t) => <li key={t.slug}><Link href={`/tools/${t.slug}`}>{t.name}</Link></li>)}
              <li><Link href="/colleges">Colleges and cutoffs</Link></li>
              <li><Link href="/comedk-cutoff">Cutoffs by branch</Link></li>
              {BRANCH_PAGES.slice(0, 2).map((b) => <li key={b.code}><Link href={`/comedk-cutoff/${b.slug}`}>{b.short} cutoffs</Link></li>)}
            </ul>
          </div>
          <div>
            <h2>MindCreed</h2>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/videos">Videos</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/data-sources">Where our numbers come from</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <p className="small foot-note">
          MindCreed is an independent counselling service and cannot allot a seat.
          Closing ranks are from COMEDK&apos;s published sheets for the General Merit category. Check the official notice before you act on one.
        </p>
      </div>
    </footer>
  );
}
