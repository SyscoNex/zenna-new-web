import Link from "next/link";
import { Building2, ChevronDown, ClipboardList, Mail, PackageCheck, Ship, ShoppingBasket, Utensils } from "lucide-react";
import { site } from "@/lib/site";
import { services, serviceHref } from "@/lib/services";
import { productCategories } from "@/lib/product-categories";
import { EditorialCard, EditorialImage } from "./Editorial";

export function FAQList({ items }: { items: readonly { question: string; answer: string }[] }) {
  return <div className="faq-list">{items.map(({ question, answer }) => <details key={question}>
    <summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p>
  </details>)}</div>;
}

export function ServiceCards({ items = services }: { items?: typeof services }) {
  return <div className="card-grid service-card-grid">{items.map((service) => <EditorialCard key={service.slug}
    kind="service" href={serviceHref(service.slug)} title={service.title} description={service.summary}
    image={site.imageRoot + "/" + service.image + ".webp"} action="Explore service" />)}</div>;
}

export function RangeLinks() {
  return <div className="range-grid">{productCategories.slice(0, 4).map(({ name, slug, image, detail }) => (
    <Link key={slug} href={"/products?category=" + slug + "#catalogue"} className="range-card">
      <span className="range-photo"><EditorialImage src={site.imageRoot + "/" + image + ".webp"} sizes="(max-width:650px) 46vw, 25vw" /></span>
      <span className="range-info"><strong>{name}</strong><small>{detail}</small></span>
    </Link>
  ))}</div>;
}

export const tradeSteps = [
  ["Share your brief", "Tell us the product, estimated quantity, destination and the dates you need to work to."],
  ["Confirm the specification", "Agree on the product, packing and any samples or paperwork required for the order."],
  ["Plan the handover", "Confirm the freight arrangements and what the receiving team should expect."],
];

export function TradeSteps({ steps = tradeSteps }: { steps?: string[][] }) {
  const icons = [ClipboardList, PackageCheck, Ship];
  return <ol className="trade-steps">{steps.map(([title, text], index) => {
    const Icon = icons[index];
    return <li key={title}><Icon size={25} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></li>;
  })}</ol>;
}

export function BuyerTypes() {
  const buyers = [
    { icon: Building2, title: "Importers & distributors", description: "Discuss shipment sizes, arrival dates and repeat supply for your distribution network." },
    { icon: ShoppingBasket, title: "Wholesale & retail", description: "Review grades, cartons and product presentation for your stores or fresh produce counters." },
    { icon: Utensils, title: "Foodservice & ingredients", description: "Choose produce and spice formats that fit your kitchens, preparation lines or ingredient programmes." },
  ];
  return <div className="buyer-grid">{buyers.map(({ icon: Icon, title, description }) => <article key={title}>
    <Icon size={25} aria-hidden="true" /><h3>{title}</h3><p>{description}</p>
  </article>)}</div>;
}

export function TradeContactLink() {
  return <a className="trade-contact-link" href={"mailto:" + site.email}><Mail size={18} aria-hidden="true" />{site.email}</a>;
}
