export const site = {
  name: "Zenna Global Trade",
  company: "Zenna Global Trade (Pvt) Ltd",
  email: "zennaglobaltrade@gmail.com",
  phone: "+94 71 133 3667",
  phoneHref: "tel:+94711333667",
  whatsapp: "https://wa.me/94711333667",
  location: "Colombo, Sri Lanka",
  imageRoot: "/images/editorial",
};

export const navigation = [
  { href: "/products", label: "Products" },
  { href: "/services", label: "Services" },
  { href: "/about-us", label: "About" },
  { href: "/blogs", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export function imageUrl(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith("/") && !path.startsWith("//")) return path;
  if (/^https?:\/\//i.test(path)) return path;
  const legacy = process.env.LEGACY_IMAGE_BASE_URL;
  return legacy ? legacy.replace(/\/$/, "") + "/" + path.split("/").map(encodeURIComponent).join("/") : null;
}

