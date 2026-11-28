import sanitizeHtml from "sanitize-html";

export default function SafeHtml({ html, className }: { html?: string | null; className?: string }) {
  const clean = sanitizeHtml(html ?? "", {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      li: ["data-list"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
  });
  return <div className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
}
