import { AskForm } from "@/components/AskForm";
import { ServiceList } from "@/components/ServiceList";
import { Crumbs } from "@/components/ui";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Engineering Admission Services in Bangalore | MindCreed",
  description: "Help with direct admission, COMEDK counselling and KCET option entry for engineering colleges across Karnataka. See what each service covers and what it can't do.",
  path: "/services",
});
export default function Page() {
  return (
    <div className="wrap section first stack">
      <Crumbs items={[{ name: "Services", path: "/services" }]} />
      <div className="section-head"><h1>How we help with engineering admission</h1><p className="lead">There are three main ways into a private engineering college in Karnataka. Most families should look at more than one, so we usually start by comparing them.</p></div>
      <ServiceList level={2} />
      <div style={{ paddingTop: 24 }}><AskForm placement="service" heading="Not sure which one you need?" /></div>
    </div>
  );
}
