import { ContactLink } from "@/components/ContactLink";
import { Crumbs } from "@/components/ui";
import { SITE, whatsappLink } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy: What MindCreed Collects and Why",
  description: "What happens to your phone number when you ask MindCreed for a callback, what this site records about visits, and how to have your details deleted.",
  path: "/privacy",
});
export default function Page() {
  return (
    <div className="wrap section first">
      <Crumbs items={[{ name: "Privacy", path: "/privacy" }]} />
      <div className="read stack">
        <h1>Privacy</h1>
        <p className="lead">You can use everything on this site without telling us who you are. We only get your details if you send them.</p>
        <div className="prose">
          <h2>When you ask for a callback</h2>
          <p>We save your mobile number, your rank if you gave one, the page and college you were looking at, and the time. We use them to call or message you about your admission.</p>
          <p>We also keep a scrambled version of your internet address for the sole purpose of blocking repeated spam. It can&apos;t be read back as an address.</p>
          <h2>When you browse</h2>
          <p>We use Vercel Web Analytics to count visits and see which pages and buttons get used. It doesn&apos;t set cookies. If you type a rank into the tool, we count that rank without knowing whose it is.</p>
          <p>Video pictures are loaded from YouTube. The YouTube player itself loads only when you press play, and from then on Google&apos;s own privacy policy applies. The same goes for WhatsApp once you open a chat.</p>
          <h2>Having your details deleted</h2>
          <p>Message us on <ContactLink href={whatsappLink("Hi MindCreed, please delete my details.")} placement="privacy">WhatsApp</ContactLink> or call <ContactLink href={SITE.phoneHref} placement="privacy">{SITE.phoneDisplay}</ContactLink> from the number you gave us, and ask us to delete it.</p>
        </div>
      </div>
    </div>
  );
}
