import Link from "next/link";
import { PageBanner, TradeCTA } from "@/components/public/Editorial";
import { FAQList } from "@/components/public/TradeSections";
import { buildMetadata } from "@/lib/seo";
import { tradeFaqs } from "@/lib/trade-faqs";
import { site } from "@/lib/site";

export const metadata = buildMetadata({ title: "Trade FAQs", path: "/faqs", description: "Common questions about sourcing, ordering and shipping Sri Lankan agricultural exports." });
const groups = [
  { title: "Products & samples", id: "products-and-samples" },
  { title: "Packaging & logistics", id: "packaging-and-logistics" },
  { title: "Documents & terms", id: "documents-and-terms" },
];

export default function FAQsPage() {
  return <>
    <PageBanner title="Trade FAQs" description="Answers about products, samples, shipping, documents and trade terms." />
    <section className="section"><div className="wrap faq-page">
      <aside data-reveal><h2 className="subheading">Browse by topic</h2><nav aria-label="FAQ topics">{groups.map(({ title, id }) => <a key={id} href={"#" + id}>{title}</a>)}</nav></aside>
      <div>{groups.map(({ title, id }) => <section id={id} key={id} className="faq-group" data-reveal>
        <h2 className="subheading">{title}</h2><FAQList items={tradeFaqs.filter((item) => item.group === title)} />
      </section>)}</div>
    </div></section>
    <section className="section section-soft"><div className="wrap cta" data-reveal><div><h2 className="section-title">Need advice on a particular shipment?</h2><p>Start with the product, quantity and destination. The trade desk can discuss what applies to your order.</p></div><Link className="button button-outline" href={site.whatsapp}>Ask on WhatsApp</Link></div></section>
    <TradeCTA />
  </>;
}

