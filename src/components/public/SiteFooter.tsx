import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { navigation, site } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-media" aria-hidden="true">
        <Image src={`${site.imageRoot}/harvest.webp`} alt="" fill sizes="100vw" quality={75} />
      </div>
      <div className="wrap footer-grid">
        <div>
          <Link href="/" className="brand brand-footer" aria-label="Zenna Global Trade home">
            <Image src="/logo.png" width={45} height={45} alt="" />
            <span><strong>ZENNA</strong><small>GLOBAL TRADE</small></span>
          </Link>
          <p>Sri Lankan agricultural exports for importers, distributors and foodservice buyers.</p>
        </div>
        <div><h2>Explore</h2><ul>{navigation.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul></div>
        <div><h2>Products</h2><ul><li><Link href="/products/king-coconut">King coconut</Link></li><li><Link href="/products/pineapple">Pineapple</Link></li><li><Link href="/products/tapioca">Tapioca</Link></li><li><Link href="/products/papaya">Papaya</Link></li><li><Link href="/products?category=ceylon-spices#catalogue">Ceylon spices</Link></li></ul></div>
        <div><h2>Trade desk</h2><ul className="footer-contact">
          <li><MapPin size={16} />{site.location}</li>
          <li><Mail size={16} /><a href={"mailto:" + site.email}>{site.email}</a></li>
          <li><Phone size={16} /><a href={site.phoneHref}>{site.phone}</a></li>
          <li><a href={site.whatsapp}>Message on WhatsApp</a></li>
        </ul></div>
      </div>
      <div className="wrap footer-wordmark" aria-hidden="true"><span>ZENNA GLOBAL TRADE</span></div>
      <div className="footer-base"><div className="wrap footer-base-inner">
        <span>© {new Intl.DateTimeFormat("en-LK", { year: "numeric", timeZone: "Asia/Colombo" }).format(new Date())} {site.company}</span>
        <div><Link href="/faqs">Trade FAQs</Link><Link href="/privacy-policy">Privacy policy</Link></div>
      </div></div>
    </footer>
  );
}

