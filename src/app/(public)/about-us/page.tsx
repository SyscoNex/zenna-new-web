import Image from "next/image";
import Link from "next/link";
import { ClipboardCheck, Handshake, Sprout } from "lucide-react";
import { EditorialImage, PageBanner, TradeCTA } from "@/components/public/Editorial";
import { BuyerTypes, TradeSteps } from "@/components/public/TradeSections";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

const description = "Zenna Global Trade connects international buyers with Sri Lankan growers and agricultural exports.";
export const metadata = buildMetadata({ title: "About Zenna", path: "/about-us", description });
const leaders = [
  { name: "M K K Manamperi", role: "Director", photo: "/images/person1.png", text: "Manamperi leads Zenna’s work with suppliers and trade partners, with a focus on the consistency buyers need across repeat orders." },
  { name: "Prof. L. P. Vidhanaarachchi", role: "CEO", photo: "/images/person2.png", text: "Prof. Vidhanaarachchi brings more than three decades of academic and research experience in the coconut sector." },
];
const commitments = [
  { icon: Sprout, title: "Sourcing at origin", text: "Start with the growing season, suitable formats and what the buyer needs to receive." },
  { icon: ClipboardCheck, title: "Clear specifications", text: "Agree on grade, pack and handling details so the order is easier to evaluate at both ends." },
  { icon: Handshake, title: "Long-term trade", text: "Use buyer feedback and receiving records to work toward more dependable repeat orders." },
];

export default function AboutPage() {
  return <>
    <PageBanner title="Rooted in Sri Lanka" current="About" description={description} photo={site.imageRoot + "/grove.webp"} />
    <section className="section"><div className="wrap split story-panel section-soft" data-reveal>
      <div className="split-visual"><EditorialImage src={site.imageRoot + "/harvest.webp"} alt="Harvested king coconuts under a shelter" sizes="(max-width:650px) 96vw, 50vw" /></div>
      <div className="split-copy"><p className="eyebrow">Our approach</p><h2 className="section-title">Good trade starts at the source.</h2>
        <p className="description">Based in Sri Lanka, we work with importers, distributors and foodservice buyers, particularly in the Middle East and Europe. We focus on getting product, pack and shipment details clear before an order moves.</p>
        <div className="actions"><Link href="/products" className="button button-green">Explore Sri Lankan produce</Link></div></div>
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">What guides our work</p><h2 className="section-title">Our approach to trade</h2></div></div>
      <div className="buyer-grid" data-reveal>{commitments.map(({ icon: Icon, title, text }) => <article key={title}><Icon size={25} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
    </div></section>
    <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">Leadership</h2></div>
      <div className="leader-grid" data-reveal>{leaders.map((leader) => <article key={leader.name} className="leader">
        <Image src={leader.photo} alt={leader.name} width={160} height={190} />
        <div><p className="card-meta">{leader.role}</p><h3>{leader.name}</h3><p className="description">{leader.text}</p></div>
      </article>)}</div>
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">Who we work with</h2></div><div data-reveal><BuyerTypes /></div>
    </div></section>
    <section className="section"><div className="wrap"><div className="section-heading" data-reveal><h2 className="section-title">How we work with buyers</h2><Link href="/services" className="button button-outline">Explore export services</Link></div><div data-reveal><TradeSteps /></div></div></section>
    <TradeCTA />
  </>;
}

