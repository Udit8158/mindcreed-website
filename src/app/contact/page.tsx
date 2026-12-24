import { AskForm } from "@/components/AskForm";
import { ContactLink } from "@/components/ContactLink";
import { Crumbs } from "@/components/ui";
import { BUSINESS, SITE, whatsappLink } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact MindCreed: Talk to an Admission Counsellor",
  description: "Ask MindCreed to call you about engineering admission in Karnataka, or reach us on WhatsApp or phone. Only your mobile number is needed.",
  path: "/contact",
});
export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Contact", path: "/contact" }]} />
      <div className="section-head"><h1>Talk to an admission counsellor</h1><p className="lead">Tell us your number and we&apos;ll call you. A rank helps but you don&apos;t need one, and parents are welcome to be on the call.</p></div>
      <AskForm placement="contact" heading="Get a callback" text="We'll ask about your rank or marks, the branches you're considering and your budget." />
      <div className="split" style={{ paddingTop: 28 }}>
        <section className="stack">
          <h2>Reach us directly</h2>
          <div className="table-wrap"><table><tbody>
            <tr><th scope="row">WhatsApp</th><td><ContactLink href={whatsappLink("Hi MindCreed, I'd like help with engineering admission in Karnataka.")} placement="contact">Message {SITE.phoneDisplay}</ContactLink></td></tr>
            <tr><th scope="row">Phone</th><td><ContactLink href={SITE.phoneHref} placement="contact">{SITE.phoneDisplay}</ContactLink></td></tr>
            <tr><th scope="row">YouTube</th><td><a href={SITE.youtube} target="_blank" rel="noopener">@mindcreed23</a></td></tr>
            {BUSINESS.address && <tr><th scope="row">Office</th><td>{BUSINESS.address}</td></tr>}
            {BUSINESS.hours && <tr><th scope="row">Hours</th><td>{BUSINESS.hours}</td></tr>}
          </tbody></table></div>
        </section>
        <section className="stack">
          <h2>Useful to have ready</h2>
          <ul className="prose">
            <li>Your COMEDK, KCET or JEE rank, or your expected score</li>
            <li>Your Class 12 marks in Physics, Chemistry and Maths</li>
            <li>Two or three branches you&apos;d be happy with</li>
            <li>What your family can spend over four years, hostel included</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
