import { cache } from "react";
import { db } from "./db";

export type Status = "published" | "draft";
export type Product = {
  id: string; name: string; slug: string; category: string; short_description: string | null; description: string | null;
  origin: string | null; packaging: string | null; moq: string | null; shelf_life: string | null;
  storage: string | null; hs_code: string | null; featured_image_path: string | null;
  status: Status; is_active: boolean; sort_order: number; created_at: string;
};
export type Blog = {
  id: string; title: string; slug: string; excerpt: string | null; content: string;
  featured_image_path: string | null; category: string; status: Status; is_active: boolean;
  published_at: string | null; created_at: string;
};
export type GalleryImage = { id: string; image_path: string; alt_text: string | null; sort_order: number };

export async function listProducts(limit: number | null = null) {
  return await db()`SELECT * FROM products WHERE status = 'published' AND is_active ORDER BY sort_order, created_at DESC, id LIMIT ${limit}` as Product[];
}
export async function listBlogs(limit: number | null = null, excludeSlug = "") {
  return await db()`SELECT * FROM blogs WHERE status = 'published' AND is_active AND slug <> ${excludeSlug} AND (published_at IS NULL OR published_at <= now()) ORDER BY published_at DESC NULLS LAST, created_at DESC, id LIMIT ${limit}` as Blog[];
}
export const getProduct = cache(async (key: string, admin = false) => {
  const [product] = await db()`
    SELECT * FROM products WHERE (slug = ${key} OR id::text = ${key}) AND (${admin} OR (status = 'published' AND is_active))
    ORDER BY (slug = ${key}) DESC LIMIT 1
  ` as Product[];
  return product;
});
export const getBlog = cache(async (key: string, admin = false) => {
  const [blog] = await db()`
    SELECT * FROM blogs WHERE (slug = ${key} OR (id::text = ${key} AND ${admin}))
      AND (${admin} OR (status = 'published' AND is_active AND (published_at IS NULL OR published_at <= now())))
    ORDER BY (slug = ${key}) DESC LIMIT 1
  ` as Blog[];
  return blog;
});
export async function getGallery(id: string) {
  return await db()`SELECT id, image_path, alt_text, sort_order FROM product_images WHERE product_id = ${id} ORDER BY sort_order, id` as GalleryImage[];
}

