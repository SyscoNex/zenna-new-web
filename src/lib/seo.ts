import type { Metadata } from "next";

const DEFAULT_TITLE = "Zenna Global Trade (Pvt) Ltd";
const DEFAULT_DESC =
  "Reliable Sri Lankan agricultural exports to the Middle East and beyond. Quality, integrity, and consistent supply.";
const DEFAULT_OG = "/images/editorial/zenna-social.jpg"; 

function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_FRONT_END_URL || 
    "https://www.zennaglobaltrade.com";

  return raw.replace(/\/+$/, "");
}

function toAbsUrl(pathOrUrl: string) {
  if (!pathOrUrl) return `${getSiteUrl()}${DEFAULT_OG}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const p = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${p}`;
}

export function stripHtml(input?: string | null) {
  if (!input) return "";
  return String(input)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function clampText(input: string, max = 160) {
  const s = (input || "").trim();
  if (s.length <= max) return s;
  return s.slice(0, max - 1).trimEnd() + "…";
}

type MetaType = "home" | "page" | "product" | "blog";

export function buildMetadata(args: {
  type?: MetaType;
  title?: string | null;
  description?: string | null;
  path?: string; 
  image?: string | null; 
  noIndex?: boolean;
}): Metadata {
  const site = getSiteUrl();
  const type = args.type || "page";

  const title = args.title?.trim()
    ? `${args.title.trim()} | ${DEFAULT_TITLE}`
    : DEFAULT_TITLE;

  const description = clampText(
    stripHtml(args.description) || DEFAULT_DESC,
    160
  );

  const canonical = args.path ? `${site}${args.path.startsWith("/") ? args.path : `/${args.path}`}` : site;
  const ogImage = toAbsUrl(args.image || DEFAULT_OG);

  return {
    title,
    description,
    alternates: { canonical },
    robots: args.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: type === "blog" ? "article" : "website",
      url: canonical,
      title,
      description,
      images: [{ url: ogImage }],
      siteName: DEFAULT_TITLE,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    metadataBase: new URL(site),
  };
}
