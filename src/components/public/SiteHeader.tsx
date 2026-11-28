"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { productCategories } from "@/lib/product-categories";
import { navigation } from "@/lib/site";

const productMenu = {
  title: "Browse our products",
  links: productCategories.slice(0, 4).map(({ name, detail, slug }) => ({ name, detail, href: "/products?category=" + slug + "#catalogue" })),
};

type MenuLink = { name: string; detail: string; href: string };
type MenuPath = "/products" | "/services";

function subscribeScroll(update: () => void) {
  window.addEventListener("scroll", update, { passive: true });
  return () => window.removeEventListener("scroll", update);
}

export default function SiteHeader({ serviceLinks }: { serviceLinks: MenuLink[] }) {
  const menuContent = {
    "/products": productMenu,
    "/services": { title: "Explore export services", links: serviceLinks },
  };
  const path = usePathname();
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 30, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panel, setPanel] = useState<MenuPath | "search" | null>(null);
  const header = useRef<HTMLElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const overlay = path === "/" && !scrolled && !mobileOpen && !panel;

  function close() {
    setPanel(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (panel === "search") searchInput.current?.focus();
    if (!mobileOpen && !panel) return;
    const dismiss = (event: PointerEvent) => {
      if (header.current?.contains(event.target as Node)) return;
      setPanel(null);
      setMobileOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panel === "search") searchButton.current?.focus();
      else if (mobileOpen) menuButton.current?.focus();
      else trigger.current?.focus();
      setPanel(null);
      setMobileOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [panel, mobileOpen]);

  return <header ref={header} className={"site-header" + (path === "/" ? " hero-header" : "") + (overlay ? " is-overlay" : "")}>
    <div className="wrap navigation">
      <Link href="/" className="brand" aria-label="Zenna Global Trade home" onClick={close}>
        <Image src="/logo.png" width={42} height={42} alt="" />
        <span><strong>ZENNA</strong><small>GLOBAL TRADE</small></span>
      </Link>

      <nav id="primary-navigation" aria-label="Main navigation" className={mobileOpen ? "nav-links is-open" : "nav-links"}>
        {navigation.map((item) => {
          const current = path === item.href || path.startsWith(item.href + "/");
          const hasMenu = item.href in menuContent;
          const key = item.href as MenuPath;
          return <div className="nav-group" key={item.href}>
            <div className="nav-item">
              <Link href={item.href} aria-current={current ? "page" : undefined} onClick={close}>{item.label}</Link>
              {hasMenu && <button type="button" className="nav-chevron" aria-label={(panel === key ? "Close " : "Open ") + item.label.toLowerCase() + " menu"} aria-expanded={panel === key} aria-controls={panel === key ? "site-menu-" + item.label : undefined}
                onClick={(event) => { trigger.current = event.currentTarget; setPanel(panel === key ? null : key); }}><ChevronDown size={15} aria-hidden="true" /></button>}
            </div>
            {hasMenu && panel === key && <div id={"site-menu-" + item.label} className="nav-tray">
              <div className="wrap nav-tray-inner">
                <div className="nav-tray-heading"><h2>{menuContent[key].title}</h2><Link href={item.href} className="text-link" onClick={close}>View all {item.label.toLowerCase()}</Link></div>
                <ul>{menuContent[key].links.map(({ href, name, detail }) => <li key={href}><Link href={href} onClick={close}><strong>{name}</strong><small>{detail}</small></Link></li>)}</ul>
              </div>
            </div>}
          </div>;
        })}
        <Link className="button button-green nav-mobile-quote" href="/contact#enquiry" onClick={close}>Discuss your order</Link>
      </nav>

      <div className="nav-actions">
        <button ref={searchButton} type="button" className="nav-icon" aria-label={panel === "search" ? "Close search" : "Search products"} aria-expanded={panel === "search"} aria-controls={panel === "search" ? "site-product-search" : undefined}
          onClick={() => { setMobileOpen(false); setPanel(panel === "search" ? null : "search"); }}>{panel === "search" ? <X size={21} /> : <Search size={21} />}</button>
        <Link className="button button-green nav-cta" href="/contact#enquiry" onClick={close}>Discuss your order</Link>
        <button ref={menuButton} type="button" className="menu-toggle nav-icon" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="primary-navigation" onClick={() => { setPanel(null); setMobileOpen(!mobileOpen); }}>
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </div>
    {panel === "search" && <div id="site-product-search" className="nav-tray search-tray"><div className="wrap">
      <form action="/products#catalogue" role="search">
        <label className="field">Search the product catalogue<input ref={searchInput} name="q" type="search" maxLength={120} required placeholder="Try pineapple or cinnamon" /></label>
        <button className="button button-green" type="submit">Search</button>
      </form>
    </div></div>}
  </header>;
}
