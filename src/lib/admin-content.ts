import { slugify } from "./slug";

export type ActionState = { ok: boolean; error?: string };
export const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim() || null;
export const fileField = (value: FormDataEntryValue | null): value is File => value instanceof File && value.size > 0;
export const contentSlug = (form: FormData, title: string) => slugify(field(form, "slug") || title);
export const activeField = (form: FormData) => ["true", "on", "1"].includes(String(form.get("is_active")));
export const publishedField = (form: FormData) => form.get("status") === "published" ? "published" : "draft";

export function contentError(error: unknown): ActionState {
  if (error instanceof Error && "code" in error && error.code === "23505") {
    return { ok: false, error: "That URL is already used. Choose a unique slug." };
  }
  console.error("Content write failed.", error instanceof Error ? error.name : "");
  return { ok: false, error: "The record could not be saved. Please try again." };
}

