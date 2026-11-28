import DOMPurify from "isomorphic-dompurify";

export default function SafeHtml({ html, className }: { html?: string | null; className?: string }) {
  const clean = DOMPurify.sanitize(html ?? "", { USE_PROFILES: { html: true } });
  return <div className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
}

