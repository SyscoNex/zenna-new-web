"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ensureAdminOrRedirect } from "./admin";
import { db } from "@/lib/db";
import { removeImages, uploadImage } from "@/lib/media";
import { activeField, contentError, contentSlug, field, fileField, publishedField, type ActionState } from "@/lib/admin-content";

function invalidateBlogs() {
  revalidatePath("/");
  revalidatePath("/blogs");
  revalidatePath("/blogs/[slug]", "page");
  revalidatePath("/admin/blogs");
  revalidatePath("/admin");
  revalidatePath("/sitemap.xml");
}

export async function saveBlogAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await ensureAdminOrRedirect();
  const id = field(form, "id");
  const title = field(form, "title");
  const content = field(form, "content");
  if (!title || !content || !content.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, "").trim()) return { ok: false, error: "Enter a title and article content." };
  const slug = contentSlug(form, title);
  if (!slug) return { ok: false, error: "Enter a slug using letters or numbers." };
  const status = publishedField(form);
  const timestamp = field(form, "published_at");
  const published = status === "published" ? timestamp ? new Date(timestamp + "+05:30") : new Date() : null;
  if (published && Number.isNaN(published.valueOf())) return { ok: false, error: "Enter a valid publish date." };

  const file = form.get("featured_image");
  let image: string | null = null;
  if (fileField(file)) {
    try { image = await uploadImage(file, "blogs"); }
    catch (error) { return { ok: false, error: error instanceof Error ? error.message : "Image upload failed." }; }
  }
  try {
    const excerpt = field(form, "excerpt");
    const category = field(form, "category") || "Trade notes";
    const active = activeField(form);
    const date = published?.toISOString() ?? null;
    if (id) {
      const [row] = await db()`
        WITH existing AS (SELECT id, featured_image_path FROM blogs WHERE id::text = ${id} FOR UPDATE)
        UPDATE blogs AS blog SET title = ${title}, slug = ${slug}, excerpt = ${excerpt}, content = ${content},
          category = ${category}, status = ${status}, is_active = ${active}, published_at = ${date},
          featured_image_path = coalesce(${image}, existing.featured_image_path)
        FROM existing WHERE blog.id = existing.id RETURNING existing.featured_image_path AS previous_image
      `;
      if (!row) {
        await removeImages([image]);
        return { ok: false, error: "This article no longer exists." };
      }
      if (image) await removeImages([row.previous_image]);
    } else {
      await db()`INSERT INTO blogs (title, slug, excerpt, content, category, status, is_active, published_at, featured_image_path)
        VALUES (${title}, ${slug}, ${excerpt}, ${content}, ${category}, ${status}, ${active}, ${date}, ${image})`;
    }
  } catch (error) {
    // A PostgreSQL error confirms the write rolled back. A network failure may follow a commit.
    if (error instanceof Error && "code" in error && error.code) await removeImages([image]);
    return contentError(error);
  }
  invalidateBlogs();
  return { ok: true };
}

export async function deleteBlogFormAction(form: FormData): Promise<void> {
  await ensureAdminOrRedirect();
  const id = field(form, "id");
  try {
    const [row] = await db()`DELETE FROM blogs WHERE id::text = ${id} RETURNING featured_image_path`;
    if (row) await removeImages([row.featured_image_path]);
  } catch {
    redirect("/admin/blogs?error=delete");
  }
  invalidateBlogs();
}

