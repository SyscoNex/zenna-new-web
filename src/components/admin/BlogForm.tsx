"use client";

import { useState } from "react";
import type { Blog } from "@/lib/catalogue";
import { QuillEditor } from "@/components/common/QuillEditor";
import { EditorialImage } from "@/components/public/Editorial";
import ContentForm, { imageTypes, type SaveContent } from "./ContentForm";

export default function BlogForm({ initial, action }: { initial?: Blog & { featured_image_url: string | null }; action: SaveContent }) {
  const [html, setHtml] = useState(initial?.content || "");
  return <ContentForm action={action} back="/admin/blogs">
    {initial && <input type="hidden" name="id" value={initial.id} />}
    <input type="hidden" name="content" value={html} />
    <div className="form-grid">
      <label className="field">Title<input required name="title" defaultValue={initial?.title} maxLength={180} /></label>
      <label className="field">Slug<input name="slug" defaultValue={initial?.slug} placeholder="Generated from the title" maxLength={180} /></label>
      <label className="field">Category<input name="category" defaultValue={initial?.category || "Trade notes"} maxLength={80} /></label>
      <label className="field">Status<select name="status" defaultValue={initial?.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      <label className="field">Publish time (Sri Lanka)<input type="datetime-local" name="published_at" defaultValue={initial?.published_at ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Colombo", dateStyle: "short", timeStyle: "short" }).format(new Date(initial.published_at)).replace(" ", "T") : ""} /></label>
      <label className="admin-checkbox"><input name="is_active" type="checkbox" defaultChecked={initial?.is_active ?? true} /> Visible when published</label>
      <label className="field field-wide">Excerpt<textarea name="excerpt" defaultValue={initial?.excerpt || ""} maxLength={600} /></label>
      <div className="field-wide"><p className="admin-field-label" id="article-content">Article content</p><QuillEditor value={html} onChange={setHtml} labelId="article-content" /></div>
      <div className="field-wide">
        <label className="field">Featured image<input type="file" name="featured_image" accept={imageTypes} /></label>
        {initial?.featured_image_url && <div className="admin-image"><EditorialImage src={initial.featured_image_url} alt="Current featured image" sizes="160px" /></div>}
      </div>
    </div>
  </ContentForm>;
}

