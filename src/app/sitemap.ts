import type { MetadataRoute } from "next";
import { listBlogs, listProducts } from "@/lib/catalogue";
import { services, serviceHref } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.zennaglobaltrade.com").replace(/\/+$/, "");
  const [products, blogs] = await Promise.all([listProducts(), listBlogs()]);
  return [
    ...["", "/about-us", "/services", "/products", "/blogs", "/contact", "/faqs", "/privacy-policy"].map((path) => ({ url: site + path })),
    ...services.map(({ slug }) => ({ url: site + serviceHref(slug) })),
    ...products.map((product) => ({ url: site + "/products/" + product.slug, lastModified: product.created_at })),
    ...blogs.map((blog) => ({ url: site + "/blogs/" + blog.slug, lastModified: blog.published_at || blog.created_at })),
  ];
}

