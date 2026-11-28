import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCards, EditorialImage, PageBanner, TradeCTA } from "@/components/public/Editorial";
import SafeHtml from "@/components/common/SafeHtml";
import { getBlog, listBlogs } from "@/lib/catalogue";
import { buildMetadata, stripHtml } from "@/lib/seo";
import { imageUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  return buildMetadata({ title: blog?.title || "Article unavailable", description: blog?.excerpt,
    path: "/blogs/" + encodeURIComponent(slug), image: imageUrl(blog?.featured_image_path), type: "blog", noIndex: !blog });
}

export default async function JournalArticle({ params }: Props) {
  const blog = await getBlog((await params).slug);
  if (!blog) notFound();
  const related = (await listBlogs(null, blog.slug)).sort((a, b) => Number(b.category === blog.category) - Number(a.category === blog.category)).slice(0, 3);
  const minutes = Math.max(1, Math.ceil(stripHtml(blog.content).split(/\s+/).length / 200));
  return <>
    <PageBanner title={blog.title} eyebrow={blog.category} parent={{ label: "Journal", href: "/blogs" }} current="Article" />
    <section className="section"><div className="wrap"><article className="article">
      <div className="article-cover"><EditorialImage src={imageUrl(blog.featured_image_path) || site.imageRoot + "/grove.webp"} sizes="(max-width:800px) 96vw, 752px" priority /></div>
      <p className="card-meta article-byline">
        {blog.published_at && <><time dateTime={new Date(blog.published_at).toISOString()}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Asia/Colombo" }).format(new Date(blog.published_at))}</time><span> · </span></>}
        {minutes} min read
      </p>
      {blog.excerpt && <p className="article-intro">{blog.excerpt}</p>}
      <SafeHtml html={blog.content} className="rich" />
      <aside className="contact-prep" data-reveal><h2 className="subheading">Planning a shipment?</h2><p>Find practical guidance on sourcing, packaging, documents and freight.</p><div className="actions"><Link href="/services" className="button button-outline">Explore export services</Link></div></aside>
    </article></div></section>
    {related.length > 0 && <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">More from the journal</h2><Link href="/blogs" className="button button-outline">All articles</Link></div><div data-reveal><BlogCards blogs={related} /></div>
    </div></section>}
    <TradeCTA />
  </>;
}

