"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ensureAdminOrRedirect } from "./admin";
import { defaultProductCategory, productCategories } from "@/lib/product-categories";
import { db } from "@/lib/db";
import { removeImages, uploadImage } from "@/lib/media";
import { activeField, contentError, contentSlug, field, fileField, publishedField, type ActionState } from "@/lib/admin-content";

function invalidateProducts() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
}

export async function saveProductAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await ensureAdminOrRedirect();
  const id = field(form, "id");
  const productId = id || randomUUID();
  const name = field(form, "name");
  if (!name) return { ok: false, error: "Enter a product name." };
  const slug = contentSlug(form, name);
  if (!slug) return { ok: false, error: "Enter a slug using letters or numbers." };

  const sortOrder = Number(field(form, "sort_order") || 0);
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 2_147_483_647) return { ok: false, error: "Enter a valid whole number for the sort order." };
  const featured = form.get("featured_image");
  const gallery = form.getAll("gallery_images").filter(fileField);
  if (gallery.length > 12) return { ok: false, error: "Upload up to 12 gallery images at a time." };
  const removals = form.getAll("remove_gallery_ids").filter((value): value is string => typeof value === "string");

  let featuredPath: string | null = null;
  const uploaded: string[] = [];
  try {
    if (fileField(featured)) featuredPath = await uploadImage(featured, "products");
    for (const file of gallery) uploaded.push(await uploadImage(file, "products"));
  } catch (error) {
    await removeImages([featuredPath, ...uploaded]);
    return { ok: false, error: error instanceof Error ? error.message : "Image upload failed." };
  }

  const sql = db();
  const summary = field(form, "short_description");
  const description = field(form, "description");
  const origin = field(form, "origin") || "Sri Lanka";
  const packaging = field(form, "packaging");
  const moq = field(form, "moq");
  const shelfLife = field(form, "shelf_life");
  const storage = field(form, "storage");
  const hsCode = field(form, "hs_code");
  const category = productCategories.find(({ name }) => name === field(form, "category"))?.name || defaultProductCategory;
  const status = publishedField(form);
  const active = activeField(form);
  // Each transaction writes the product and its gallery together.
  try {
    const save = id ? sql`
      WITH existing AS (SELECT id, featured_image_path FROM products WHERE id = ${productId} FOR UPDATE)
      UPDATE products AS product SET name = ${name}, slug = ${slug}, short_description = ${summary}, description = ${description},
        origin = ${origin}, category = ${category}, packaging = ${packaging}, moq = ${moq}, shelf_life = ${shelfLife}, storage = ${storage}, hs_code = ${hsCode},
        status = ${status}, is_active = ${active}, sort_order = ${sortOrder}, featured_image_path = coalesce(${featuredPath}, existing.featured_image_path)
      FROM existing WHERE product.id = existing.id RETURNING existing.featured_image_path AS previous_image
    ` : sql`
      INSERT INTO products (id, name, slug, short_description, description, origin, category, packaging, moq, shelf_life, storage, hs_code, status, is_active, sort_order, featured_image_path)
      VALUES (${productId}, ${name}, ${slug}, ${summary}, ${description}, ${origin}, ${category}, ${packaging}, ${moq}, ${shelfLife}, ${storage}, ${hsCode}, ${status}, ${active}, ${sortOrder}, ${featuredPath})
      RETURNING null::text AS previous_image
    `;
    const [saved, removed] = await sql.transaction([
      save,
      sql`DELETE FROM product_images WHERE product_id = ${productId} AND id::text IN (SELECT jsonb_array_elements_text(${JSON.stringify(removals)}::jsonb)) RETURNING image_path`,
      sql`
        INSERT INTO product_images (product_id, image_path, sort_order)
        SELECT ${productId}, additions.path, (SELECT coalesce(max(sort_order), 0) FROM product_images WHERE product_id = ${productId}) + additions.position
        FROM jsonb_array_elements_text(${JSON.stringify(uploaded)}::jsonb) WITH ORDINALITY AS additions(path, position)
        WHERE EXISTS (SELECT 1 FROM products WHERE id = ${productId})
      `,
    ]);
    if (!saved.length) {
      await removeImages([featuredPath, ...uploaded]);
      return { ok: false, error: "This product no longer exists." };
    }
    await removeImages([featuredPath ? saved[0].previous_image : null, ...removed.map((row) => row.image_path)]);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code) await removeImages([featuredPath, ...uploaded]);
    return contentError(error);
  }
  invalidateProducts();
  return { ok: true };
}

export async function deleteProductFormAction(form: FormData): Promise<void> {
  await ensureAdminOrRedirect();
  const id = field(form, "id");
  try {
    const sql = db();
    const [, gallery, product] = await sql.transaction([
      sql`SELECT id FROM products WHERE id::text = ${id} FOR UPDATE`,
      sql`DELETE FROM product_images WHERE product_id::text = ${id} RETURNING image_path`,
      sql`DELETE FROM products WHERE id::text = ${id} RETURNING featured_image_path`,
    ]);
    await removeImages([product[0]?.featured_image_path, ...gallery.map((row) => row.image_path)]);
  } catch {
    redirect("/admin/products?error=delete");
  }
  invalidateProducts();
}

