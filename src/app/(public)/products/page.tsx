import Link from "next/link";
import { EditorialImage, PageBanner, TradeCTA } from "@/components/public/Editorial";
import CollectionBrowser from "@/components/public/CollectionBrowser";
import { FAQList, RangeLinks, TradeSteps } from "@/components/public/TradeSections";
import { listProducts } from "@/lib/catalogue";
import { productCategories } from "@/lib/product-categories";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { tradeFaqs } from "@/lib/trade-faqs";

export const dynamic = "force-dynamic";
const description = "Sri Lankan king coconut, fresh pineapple, cassava, papaya, mature coconut and Ceylon spices for trade buyers.";
export const metadata = buildMetadata({ title: "Products", path: "/products", description });

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string | string[] }> }) {
  const [{ category, q }, products] = await Promise.all([searchParams, listProducts()]);
  const search = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const selected = productCategories.find((item) => item.slug === category && products.some((product) => product.category === item.name));
  return <>
    <PageBanner title="Export catalogue" eyebrow="Sri Lankan origin" description={description} photo={site.imageRoot + "/fresh-range.webp"} current="Products" />
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">Browse by product type</h2></div>
      <div data-reveal><RangeLinks /></div>
    </div></section>
    <section id="catalogue" className="section"><div className="wrap">
      <div className="section-heading" data-reveal><div><h2 className="section-title">Products we supply</h2><p className="description">Request a quote for your pack format, estimated volume and destination.</p></div></div>
      {products.length ? <CollectionBrowser key={JSON.stringify([selected?.name, search])} products={products} initialCategory={selected?.name} initialSearch={search} /> : <p className="description">Contact our trade desk for product availability.</p>}
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">Prepare a wholesale order</h2></div><div data-reveal><TradeSteps /></div>
    </div></section>
    <section className="section"><div className="wrap split story-panel section-soft" data-reveal>
      <div className="split-visual"><EditorialImage src={site.imageRoot + "/carton-fit.webp"} alt="Trial export carton with three king coconuts" sizes="(max-width:650px) 96vw, 50vw" /></div>
      <div className="split-copy"><p className="eyebrow">From sample to shipment</p><h2 className="section-title">Try the pack your buyers will receive.</h2><p className="description">A trial can help check sizing, appearance and how cartons handle in your operation. Tell us what your team needs to test.</p><div className="actions"><Link href="/services/product-sourcing" className="button button-green">Explore sourcing and samples</Link></div></div>
    </div></section>
    <section className="section section-soft"><div className="wrap faq-split">
      <div data-reveal><h2 className="section-title">Ordering questions</h2></div><div data-reveal><FAQList items={tradeFaqs.slice(1, 4)} /></div>
    </div></section>
    <TradeCTA />
  </>;
}
