import Link from "next/link";
import { EditorialImage, PageBanner, TradeCTA } from "@/components/public/Editorial";
import { BuyerTypes, FAQList, ServiceCards, TradeSteps } from "@/components/public/TradeSections";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { tradeFaqs } from "@/lib/trade-faqs";

const description = "From product sourcing and grading to packaging, paperwork and freight, find the export support your order needs.";
export const metadata = buildMetadata({ title: "Export Services", path: "/services", description });

export default function ServicesPage() {
  return <>
    <PageBanner title="Export services" description={description} photo={site.imageRoot + "/logistics.webp"} video="/videos/shipping-port.mp4" current="Services" />
    <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">What we do</p><h2 className="section-title">Support at every handover</h2></div></div>
      <div data-reveal><ServiceCards /></div>
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">How an order comes together</h2></div>
      <div data-reveal><TradeSteps /></div>
    </div></section>
    <section className="section"><div className="wrap split story-panel dark-panel" data-reveal>
      <div className="split-visual"><EditorialImage src={site.imageRoot + "/packing.webp"} alt="Coconuts separated in an export carton" sizes="(max-width:650px) 96vw, 50vw" /></div>
      <div className="split-copy"><p className="eyebrow">Plan your shipment</p><h2 className="section-title">Give the receiving team a clear brief.</h2><p className="description">Agree on carton count, lot references and document handover before you book the shipment. Share any receiving requirements with the trade desk early.</p><div className="actions"><Link href="/blogs" className="button button-mint">Read buyer guides</Link></div></div>
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">Who we support</h2></div><div data-reveal><BuyerTypes /></div>
    </div></section>
    <section className="section"><div className="wrap faq-split">
      <div data-reveal><h2 className="section-title">Service questions</h2><div className="actions"><Link href="/faqs" className="button button-outline">View all FAQs</Link></div></div>
      <div data-reveal><FAQList items={tradeFaqs.slice(3, 7)} /></div>
    </div></section>
    <TradeCTA />
  </>;
}
