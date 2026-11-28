import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/public/Editorial";
import { FAQList, ServiceCards, TradeSteps } from "@/components/public/TradeSections";
import { buildMetadata } from "@/lib/seo";
import { services, serviceHref } from "@/lib/services";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  return buildMetadata({ title: service.title, description: service.summary, path: serviceHref(service.slug), image: site.imageRoot + "/" + service.image + ".webp" });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  const others = services.filter((item) => item.slug !== slug).slice(0, 3);
  const quote = "/contact?service=" + encodeURIComponent(service.title) + "#enquiry";
  return <>
    <PageBanner title={service.title} description={service.summary} photo={site.imageRoot + "/" + service.image + ".webp"} parent={{ label: "Services", href: "/services" }} />
    <section className="section"><div className="wrap buying-guide-layout">
      <div data-reveal>
        <h2 className="section-title">What this service covers</h2>
        <p className="description product-guide-intro">{service.intro}</p>
        <div className="service-scope">{service.includes.map(([title, description]) => <section key={title}><h3>{title}</h3><p>{description}</p></section>)}</div>
      </div>
      <aside className="buyer-brief" aria-labelledby="service-brief-title" data-reveal>
        <h2 id="service-brief-title" className="subheading">What to send us</h2>
        <ul>{service.brief.map((item) => <li key={item}>{item}</li>)}</ul>
        <Link href={quote} className="button button-green">Enquire about this service</Link>
      </aside>
    </div></section>
    <section className="section section-soft"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">How it works</h2></div><div data-reveal><TradeSteps steps={service.steps} /></div>
    </div></section>
    <section className="section"><div className="wrap service-outcomes">
      <div data-reveal><h2 className="section-title">What we agree with you</h2>
        <dl className="service-handover">{service.handover.map(([title, description]) => <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
      </div>
      <aside className="service-example" aria-labelledby="service-example-title" data-reveal>
        <h2 id="service-example-title" className="subheading">Example buyer request</h2>
        <p>{service.example}</p>
      </aside>
    </div></section>
    <section className="section section-soft"><div className="wrap faq-split">
      <div data-reveal><h2 className="section-title">Common questions</h2><div className="actions"><Link href="/faqs" className="button button-outline">Browse trade FAQs</Link></div></div>
      <div data-reveal><FAQList items={service.questions} /></div>
    </div></section>
    <section className="section"><div className="wrap">
      <div className="section-heading" data-reveal><h2 className="section-title">More export services</h2><Link href="/services" className="button button-outline">View all services</Link></div>
      <div data-reveal><ServiceCards items={others} /></div>
    </div></section>
    <section className="section cta-band"><div className="wrap cta" data-reveal><div><h2 className="section-title">Discuss {service.title.toLowerCase()}</h2><p>Share what you’re sourcing, where it’s headed and when you need it.</p></div><Link className="button button-green" href={quote}>Contact the trade desk</Link></div></section>
  </>;
}
