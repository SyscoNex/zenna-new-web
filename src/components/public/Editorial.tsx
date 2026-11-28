import Image from "next/image";
import Link from "next/link";
import type { Blog, Product } from "@/lib/catalogue";
import { imageUrl, site } from "@/lib/site";
import HeroVideo from "./HeroVideo";

const cloudinaryUpload = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/[^?#]+$/;

export function EditorialImage({ src, alt = "", sizes, className, priority = false }: {
  src: string; alt?: string; sizes: string; className?: string; priority?: boolean;
}) {
  const unoptimized = /^https?:\/\//i.test(src) && !cloudinaryUpload.test(src);
  return <Image src={src} alt={alt} fill sizes={sizes} className={className} preload={priority} unoptimized={unoptimized} />;
}

export function PageBanner({ title, eyebrow, description, photo, video, parent, current }: {
  title: string; eyebrow?: string; description?: string; photo?: string; video?: string;
  parent?: { label: string; href: string }; current?: string;
}) {
  return (
    <section className={photo || video ? "page-banner has-image" : "page-banner"}>
      {photo && <EditorialImage src={photo} className="banner-image" sizes="100vw" priority />}
      {video && <HeroVideo src={video} />}
      <div className="wrap">
        <div className="banner-copy">
          <nav className="bread" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            {parent && <><Link href={parent.href}>{parent.label}</Link><span aria-hidden="true">/</span></>}
            <span aria-current="page">{current || title}</span>
          </nav>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="display">{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
    </section>
  );
}

export function EditorialCard({ href, title, image, eyebrow, description, action, kind }: {
  href: string; title: string; image: string; eyebrow?: string | null; description?: string | null; action: string; kind: "product" | "article" | "service";
}) {
  return (
    <article>
      <Link href={href} className={"editorial-card card-" + kind}>
        <span className="card-visual"><EditorialImage src={image} sizes="(max-width:650px) 94vw, (max-width:1250px) 32vw, 405px" /></span>
        <div className="card-body">
          {eyebrow && <span className="card-meta">{eyebrow}</span>}
          <h3>{title}</h3>
          {description && <p>{description}</p>}
          <span className="card-link">{action}</span>
        </div>
      </Link>
    </article>
  );
}

export function ProductCards({ products }: { products: Product[] }) {
  return <div className="card-grid">{products.map((product) => <EditorialCard kind="product" key={product.id} href={"/products/" + product.slug}
    title={product.name} eyebrow={product.category} description={product.short_description}
    image={imageUrl(product.featured_image_path) || site.imageRoot + "/sorting.webp"} action="Product details" />)}</div>;
}

export function BlogCards({ blogs }: { blogs: Blog[] }) {
  return <div className="card-grid">{blogs.map((blog) => <EditorialCard kind="article" key={blog.id} href={"/blogs/" + blog.slug}
    title={blog.title} eyebrow={blog.category} description={blog.excerpt}
    image={imageUrl(blog.featured_image_path) || site.imageRoot + "/grove.webp"} action="Read article" />)}</div>;
}

export function TradeCTA() {
  return <section className="section cta-band"><div className="wrap cta" data-reveal>
    <div><p className="eyebrow">The trade desk</p><h2 className="section-title">Tell us what you need.</h2>
      <p>Share your product, estimated volume and destination to start a conversation.</p></div>
    <Link className="button button-green" href="/contact#enquiry">Start an enquiry</Link>
  </div></section>;
}
