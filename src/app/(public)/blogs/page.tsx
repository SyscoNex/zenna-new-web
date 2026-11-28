import Link from "next/link";
import { EditorialImage, PageBanner, TradeCTA } from "@/components/public/Editorial";
import CollectionBrowser from "@/components/public/CollectionBrowser";
import { listBlogs } from "@/lib/catalogue";
import { buildMetadata } from "@/lib/seo";
import { imageUrl, site } from "@/lib/site";

export const dynamic = "force-dynamic";
const description = "Field notes and practical guides on Sri Lankan produce, sourcing and export logistics.";
export const metadata = buildMetadata({ title: "The Trade Journal", path: "/blogs", description });

export default async function JournalPage() {
  const blogs = await listBlogs();
  const featured = blogs[0];
  return <>
    <PageBanner title="The trade journal" description={description} photo={site.imageRoot + "/grove.webp"} current="Journal" />
    {featured && <section className="section section-soft"><div className="wrap split story-panel journal-feature" data-reveal>
      <div className="split-visual"><EditorialImage src={imageUrl(featured.featured_image_path) || site.imageRoot + "/grove.webp"} sizes="(max-width:650px) 96vw, 50vw" /></div>
      <div className="split-copy"><p className="eyebrow">Featured article</p><h2 className="section-title">{featured.title}</h2><p className="description">{featured.excerpt}</p><div className="actions"><Link className="button button-green" href={"/blogs/" + featured.slug}>Read the guide</Link></div></div>
    </div></section>}
    <section className="section" id="articles"><div className="wrap">
      <div className="section-heading" data-reveal><div><h2 className="section-title">Browse all articles</h2><p className="description">Filter by topic or search for a specific product or part of the export process.</p></div></div>
      {blogs.length ? <CollectionBrowser blogs={blogs} /> : <p className="description">New articles will appear here.</p>}
    </div></section>
    <section className="section section-soft"><div className="wrap split story-panel dark-panel" data-reveal>
      <div className="split-visual"><EditorialImage src={site.imageRoot + "/trade-docs.webp"} alt="Export paperwork at a packing desk" sizes="(max-width:650px) 96vw, 50vw" /></div>
      <div className="split-copy"><p className="eyebrow">Buyer support</p><h2 className="section-title">Planning a first shipment?</h2><p className="description">Review the questions buyers ask about minimum orders, sampling, freight and paperwork before you send a quote request.</p><div className="actions"><Link className="button button-mint" href="/faqs">Browse trade FAQs</Link></div></div>
    </div></section>
    <TradeCTA />
  </>;
}
