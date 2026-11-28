import Link from "next/link";
import { Box, Globe2, Leaf } from "lucide-react";
import { BlogCards, EditorialImage, ProductCards } from "@/components/public/Editorial";
import { BuyerTypes, FAQList, RangeLinks, TradeContactLink, TradeSteps } from "@/components/public/TradeSections";
import HeroVideo from "@/components/public/HeroVideo";
import ContactForm from "@/components/public/contact/ContactForm";
import { listBlogs, listProducts } from "@/lib/catalogue";
import { buildMetadata } from "@/lib/seo";
import { services, serviceHref } from "@/lib/services";
import { tradeFaqs } from "@/lib/trade-faqs";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  type: "home",
  title: "Sri Lankan Produce and Spice Exports",
  description: "Zenna Global Trade supplies Sri Lankan king coconuts, pineapple, papaya, cassava and Ceylon spices to importers and distributors.",
  path: "/",
  image: site.imageRoot + "/zenna-social.jpg",
});

const selections = ["king-coconut", "pineapple", "tapioca", "papaya"];
const leadingServices = [
  { slug: "product-sourcing", icon: Leaf },
  { slug: "custom-packaging", icon: Box },
  { slug: "export-logistics", icon: Globe2 },
];

export default async function HomePage() {
  const [products, blogs] = await Promise.all([listProducts(), listBlogs(3)]);
  const featured = selections.flatMap((slug) => products.filter((product) => product.slug === slug));
  const highlight = featured.length > 0 ? featured : products.slice(0, 4);

  return <>
    <section className="front-hero">
      <EditorialImage src={site.imageRoot + "/fresh-range.webp"} className="front-image" alt="" sizes="100vw" priority />
      <HeroVideo src="/videos/coconut-canopy.mp4" />
      <div className="wrap front-hero-inner">
        <div className="front-intro">
          <p className="eyebrow">Sri Lankan agricultural exports</p>
          <h1 className="display">Sri Lankan produce.<br />Ready for the world.</h1>
          <p>Source king coconuts, tropical fruit and Ceylon spices with a trade team that helps you plan the pack and the shipment.</p>
          <div className="actions"><Link className="button button-mint" href="/products">Explore our products</Link><Link className="button button-light-outline" href="#enquiry">Request a quote</Link></div>
        </div>
      </div>
    </section>

    <section className="section front-range" aria-labelledby="range-heading"><div className="wrap range-layout">
      <div className="range-intro" data-reveal><p className="eyebrow">Our products</p><h2 id="range-heading" className="section-title">Get to know the range</h2>
        <p className="description">Fresh produce and whole spices for importers, wholesale distributors, retailers and foodservice teams.</p></div>
      <Link href="/products" className="button button-outline range-cta">View the catalogue</Link>
      <div className="range-categories" data-reveal><RangeLinks /></div>
    </div></section>

    <section className="section section-soft"><div className="wrap home-service-panel">
      <div className="home-service-visual" data-reveal><EditorialImage src={site.imageRoot + "/packing.webp"} alt="King coconuts packed in a divided export carton" sizes="(max-width:760px) 94vw, 48vw" /></div>
      <div className="home-service-copy" data-reveal>
        <p className="eyebrow">Export services</p><h2 className="section-title">From the farm to your receiving dock</h2>
        <p className="description">Get support with the decisions that shape your order, from choosing a sample to planning how it will arrive.</p>
        <ul className="home-service-list">{leadingServices.map(({ slug, icon: Icon }) => {
          const service = services.find((item) => item.slug === slug);
          return service && <li key={slug}><Link href={serviceHref(slug)}>
            <Icon size={24} aria-hidden="true" /><div><strong>{service.title}</strong><span>{service.summary}</span></div>
          </Link></li>;
        })}</ul>
        <div className="actions"><Link className="button button-green" href="/services">View all services</Link></div>
      </div>
    </div></section>

    {highlight.length > 0 && <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">Fresh from Sri Lanka</p><h2 className="section-title">Featured produce</h2></div><Link href="/products" className="button button-outline">Browse all products</Link></div>
      <div className="product-collection" data-reveal><ProductCards products={highlight} /></div>
    </div></section>}

    <section className="origin-band dark-panel">
      <EditorialImage src={site.imageRoot + "/grove.webp"} className="origin-image" alt="" sizes="100vw" />
      <div className="wrap"><div className="origin-copy" data-reveal>
        <p className="eyebrow">About Zenna</p><h2 className="section-title">Good trade starts at the source.</h2>
        <p className="description">We start with the growing season and your product brief. Agreeing on the grade, pack and delivery window early gives everyone a clear plan for the shipment.</p>
        <div className="actions"><Link href="/about-us" className="button button-mint">Get to know Zenna</Link></div>
      </div></div>
    </section>

    <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">Who we work with</p><h2 className="section-title">Built around trade buyers</h2></div></div>
      <div data-reveal><BuyerTypes /></div>
    </div></section>

    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">How to order</p><h2 className="section-title">From enquiry to shipment</h2></div></div>
      <div data-reveal><TradeSteps /></div>
    </div></section>

    {blogs.length > 0 && <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><div><p className="eyebrow">The trade journal</p><h2 className="section-title">Articles for sourcing teams</h2><p className="description">Practical guides to evaluating samples, buying produce and planning export orders.</p></div><Link href="/blogs" className="button button-outline">Browse all articles</Link></div>
      <div data-reveal><BlogCards blogs={blogs} /></div>
    </div></section>}

    <section className="section section-soft"><div className="wrap faq-split">
      <div data-reveal><p className="eyebrow">Buyer support</p><h2 className="section-title">Frequently asked questions</h2><div className="actions"><Link href="/faqs" className="button button-outline">View all FAQs</Link></div></div>
      <div data-reveal><FAQList items={[tradeFaqs[1], tradeFaqs[2], tradeFaqs[3], tradeFaqs[4]]} /></div>
    </div></section>

    <section className="section home-enquiry"><div className="wrap contact-grid">
      <div data-reveal><p className="eyebrow">Contact the trade desk</p><h2 className="section-title">Let’s talk about your next order.</h2><p className="description">Tell us what you’re sourcing, roughly how much you need and where it’s headed. We’ll follow up on product and shipment options.</p>
        <TradeContactLink /><div className="actions"><Link className="button button-outline" href="/contact">See contact options</Link></div>
      </div>
      <div data-reveal><ContactForm compact /></div>
    </div></section>
  </>;
}
