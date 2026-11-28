import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import ContactForm from "@/components/public/contact/ContactForm";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { services } from "@/lib/services";

const description = "Get a quote, request a sample or ask about a shipment.";
export const metadata = buildMetadata({ title: "Contact Zenna", path: "/contact", description });

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string | string[]; service?: string | string[] }> }) {
  const { product, service } = await searchParams;
  const selected = services.find((item) => item.title === service);
  return (
    <section className="section contact-page">
      <div className="wrap contact-page-layout">
        <div className="contact-page-copy">
          <nav className="bread" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Contact</span></nav>
          <h1 className="display">Contact Zenna</h1>
          <p className="description">{description}</p>
          <ul className="contact-channels">
            <li><Mail size={20} aria-hidden="true" /><a href={"mailto:" + site.email}>{site.email}</a></li>
            <li><Phone size={20} aria-hidden="true" /><a href={site.phoneHref}>{site.phone}</a></li>
            <li><MessageCircle size={20} aria-hidden="true" /><a href={site.whatsapp}>Message on WhatsApp</a></li>
            <li><MapPin size={20} aria-hidden="true" /><a href="https://www.google.com/maps/search/?api=1&query=Galhitiyawa+South+Ganemulla+Sri+Lanka">400 A/3, Galhitiyawa South, Ganemulla, Sri Lanka</a></li>
          </ul>
          <Link href="/faqs" className="text-link">Trade FAQs</Link>
        </div>
        <ContactForm compact title="Send an enquiry" product={typeof product === "string" ? product.slice(0, 120) : undefined} service={selected?.title} />
      </div>
    </section>
  );
}
