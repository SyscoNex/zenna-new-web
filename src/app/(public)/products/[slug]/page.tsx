import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialImage, PageBanner, ProductCards } from "@/components/public/Editorial";
import { FAQList, TradeSteps } from "@/components/public/TradeSections";
import SafeHtml from "@/components/common/SafeHtml";
import { getGallery, getProduct, listProducts } from "@/lib/catalogue";
import { buildMetadata } from "@/lib/seo";
import { imageUrl, site } from "@/lib/site";
import { tradeFaqs } from "@/lib/trade-faqs";
import productGuides from "@/lib/product-guides.json";

type Props = { params: Promise<{ slug: string }> };
const guides: Record<string, { brief: string[]; questions: { question: string; answer: string }[] } | undefined> = productGuides;
const defaultBrief = ["Preferred grade and pack", "Estimated order volume", "Destination and receiving window", "Any sample, handling or document requirements"];

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return buildMetadata({ title: product?.name || "Product unavailable", type: "product",
    description: product?.short_description, path: "/products/" + (product?.slug || encodeURIComponent(slug)),
    image: imageUrl(product?.featured_image_path), noIndex: !product });
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const guide = Object.hasOwn(guides, product.slug) ? guides[product.slug] : undefined;
  const [galleryEntries, products] = await Promise.all([getGallery(product.id), listProducts()]);
  const gallery = galleryEntries.flatMap((entry) => {
    const url = imageUrl(entry.image_path);
    return url ? [{ ...entry, url }] : [];
  });
  const related = products.filter((item) => item.slug !== product.slug).sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0, 3);
  const quote = "/contact?product=" + encodeURIComponent(product.name) + "#enquiry";
  const specs = [
    ["Origin", product.origin],
    ["Packaging", product.packaging || "Confirm for your order"],
    ["Minimum order", product.moq || "Depends on pack and destination"],
    ["Shelf life", product.shelf_life],
    ["Storage", product.storage],
    ["HS code", product.hs_code],
  ].filter(([, value]) => Boolean(value));
  const questions = guide ? [...guide.questions, tradeFaqs[1]] : tradeFaqs.slice(1, 4);

  return <>
    <PageBanner title={product.name} eyebrow={product.category} parent={{ href: "/products", label: "Products" }} description={product.short_description || undefined} />
    <section className="section"><div className="wrap detail-grid" data-reveal>
      <div>
        <div className="detail-visual"><EditorialImage src={imageUrl(product.featured_image_path) || site.imageRoot + "/sorting.webp"} alt={product.name} sizes="(max-width:650px) 96vw, 50vw" priority /></div>
        {gallery.length > 0 && <div className="gallery" aria-label="Product gallery">{gallery.map((entry, index) => <a key={entry.id} className="gallery-item" href={entry.url} target="_blank" rel="noreferrer" aria-label={"Open gallery image " + (index + 1)}>
          <EditorialImage src={entry.url} alt={entry.alt_text || ""} sizes="(max-width:650px) 30vw, 15vw" />
        </a>)}</div>}
      </div>
      <div className="detail-copy">
        <p className="eyebrow">Wholesale enquiries</p><h2 className="section-title">Product specifications</h2>
        <dl className="specs">{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="actions">
          <Link href={quote} className="button button-green">Request a quote</Link>
          <a href={site.whatsapp + "?text=" + encodeURIComponent("Hello, I’d like to enquire about " + product.name + ".")} className="button button-outline">Ask on WhatsApp</a>
        </div>
      </div>
    </div></section>
    <section className="section section-soft"><div className="wrap buying-guide-layout">
      <div data-reveal>
        <h2 className="section-title">Product guide</h2>
        {product.description ? <SafeHtml html={product.description} className="rich product-guide-copy" /> :
          <p className="description product-guide-intro">Ask our trade desk for available grades, pack formats and sample options for {product.name}.</p>}
      </div>
      <aside className="buyer-brief" aria-labelledby="product-brief-title" data-reveal>
        <h2 id="product-brief-title" className="subheading">What to include in your enquiry</h2>
        <ul>{(guide?.brief || defaultBrief).map((item) => <li key={item}>{item}</li>)}</ul>
        <Link href={quote} className="text-link">Discuss a sample or shipment</Link>
      </aside>
    </div></section>
    <section className="section"><div className="wrap"><div className="section-heading" data-reveal><h2 className="section-title">Plan your order</h2></div><div data-reveal><TradeSteps /></div></div></section>
    <section className="section section-soft"><div className="wrap faq-split">
      <div data-reveal><h2 className="section-title">Questions about ordering</h2><div className="actions"><Link href="/faqs" className="button button-outline">View all FAQs</Link></div></div>
      <div data-reveal><FAQList items={questions} /></div>
    </div></section>
    {related.length > 0 && <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">More from the catalogue</h2><Link href="/products" className="button button-outline">View all products</Link></div><div data-reveal><ProductCards products={related} /></div>
    </div></section>}
    <section className="section cta-band"><div className="wrap cta" data-reveal><div><h2 className="section-title">Sourcing {product.name}?</h2><p>Share your volume, destination and preferred pack.</p></div><Link href={quote} className="button button-green">Talk to the trade desk</Link></div></section>
  </>;
}
