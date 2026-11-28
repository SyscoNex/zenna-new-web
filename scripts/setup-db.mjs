import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const file = (name) => readFile(new URL("../db/" + name, import.meta.url), "utf8");
const slugify = (title) => title.toLowerCase().replace(/’/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const earlierKingCoconut = "King coconut is grown for its water. We prepare enquiries around fruit size, pack format, destination and the delivery window the buyer needs.";
const image = (name) => "/images/editorial/" + name + ".webp";
const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

try {
  const db = neon(process.env.DATABASE_URL, { fetchOptions: { signal: AbortSignal.timeout(25_000) } });
  const schema = await file("schema.sql");
  await db.transaction(schema.split(";").map((statement) => statement.trim()).filter(Boolean).map((statement) => db.query(statement)));

  const products = JSON.parse(await file("products.json"));
  const articles = JSON.parse(await file("journal.json"));
  const guides = JSON.parse(await readFile(new URL("../src/lib/product-guides.json", import.meta.url), "utf8"));
  await db.transaction([
    ...products.map(([name, slug, excerpt, description, photo, category], index) => {
      const starter = "<p>" + escape(description) + "</p>";
      const starterCopies = slug === "king-coconut" ? [starter, "<p>" + escape(earlierKingCoconut) + "</p>"] : [starter];
      const guide = guides[slug]?.sections.map(([title, text]) => "<h3>" + escape(title) + "</h3><p>" + escape(text) + "</p>").join("");
      return db`
        INSERT INTO products (name, slug, short_description, description, featured_image_path, category, sort_order, status)
        VALUES (${name}, ${slug}, ${excerpt}, ${guide || starter}, ${image(photo)}, ${category}, ${index}, 'published')
        ON CONFLICT (slug) DO UPDATE SET description = EXCLUDED.description
        WHERE products.description = ANY(${starterCopies}::text[])
          AND products.description IS DISTINCT FROM EXCLUDED.description
      `;
    }),
    ...articles.map(([title, category, photo, excerpt, ...sections], index) => {
      const content = sections.map(([heading, paragraph]) => "<h2>" + escape(heading) + "</h2><p>" + escape(paragraph) + "</p>").join("");
      return db`
        INSERT INTO blogs (title, slug, category, excerpt, content, featured_image_path, status, published_at)
        VALUES (${title}, ${slugify(title)}, ${category}, ${excerpt}, ${content}, ${image(photo)}, 'published', now() - make_interval(secs => ${index}))
        ON CONFLICT (slug) DO NOTHING
      `;
    }),
  ]);
  console.log("Schema applied. Catalogue and journal totals:", (await db`SELECT (SELECT count(*)::int FROM products) AS products, (SELECT count(*)::int FROM blogs) AS articles`)[0]);
} catch (error) {
  console.error("Database setup failed.", error.code || error.name);
  process.exitCode = 1;
}
