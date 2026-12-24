import { AskForm } from "@/components/AskForm";
import { ServiceList } from "@/components/ServiceList";
import { Crumbs } from "@/components/ui";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Direct Admission, COMEDK and KCET Help | MindCreed",
  description: "How we help with direct admission, COMEDK counselling and KCET options at private engineering colleges across Karnataka, and how to tell which one you need.",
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
