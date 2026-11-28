"use client";

import { useState } from "react";
import { defaultProductCategory, productCategories } from "@/lib/product-categories";
import type { Product } from "@/lib/catalogue";
import { QuillEditor } from "@/components/common/QuillEditor";
import { EditorialImage } from "@/components/public/Editorial";
import ContentForm, { imageTypes, type SaveContent } from "./ContentForm";

type InitialProduct = Product & { featured_image_url: string | null; gallery: { id: string; url: string }[] };
const specs = [["origin", "Origin"], ["packaging", "Packaging"], ["moq", "Minimum order"], ["shelf_life", "Shelf life"], ["storage", "Storage"], ["hs_code", "HS code"]] as const;

export default function ProductForm({ initial, action }: { initial?: InitialProduct; action: SaveContent }) {
  const [html, setHtml] = useState(initial?.description || "");
  return <ContentForm action={action} back="/admin/products">
    {initial && <input type="hidden" name="id" value={initial.id} />}
    <input type="hidden" name="description" value={html} />
    <div className="form-grid">
      <label className="field">Name<input name="name" required defaultValue={initial?.name} maxLength={130} /></label>
      <label className="field">Slug<input name="slug" defaultValue={initial?.slug} placeholder="Generated from the name" maxLength={160} /></label>
      <label className="field field-wide">Short description<textarea name="short_description" defaultValue={initial?.short_description || ""} maxLength={600} /></label>
      <div className="field-wide"><p className="admin-field-label" id="product-description">Product description</p><QuillEditor value={html} onChange={setHtml} labelId="product-description" /></div>
      {specs.map(([key, label]) => <label className="field" key={key}>{label}<input name={key} defaultValue={initial?.[key] || (key === "origin" ? "Sri Lanka" : "")} maxLength={160} /></label>)}
      <label className="field">Category<select name="category" defaultValue={initial?.category || defaultProductCategory}>{productCategories.map(({ name }) => <option key={name}>{name}</option>)}</select></label>
      <label className="field">Status<select name="status" defaultValue={initial?.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      <label className="field">Sort order<input name="sort_order" type="number" step="1" defaultValue={initial?.sort_order ?? 0} /></label>
      <label className="admin-checkbox field-wide"><input name="is_active" type="checkbox" defaultChecked={initial?.is_active ?? true} /> Visible when published</label>
      <div className="field-wide">
        <label className="field">Featured image<input name="featured_image" type="file" accept={imageTypes} /></label>
        {initial?.featured_image_url && <div className="admin-image"><EditorialImage src={initial.featured_image_url} alt="Current featured image" sizes="160px" /></div>}
      </div>
      <div className="field-wide">
        <label className="field">Add gallery images<input name="gallery_images" type="file" multiple accept={imageTypes} /></label>
        {Boolean(initial?.gallery.length) && <fieldset className="admin-gallery"><legend>Existing gallery</legend>{initial?.gallery.map(({ id, url }, index) => <label key={id}>
          {url && <div className="admin-image"><EditorialImage src={url} alt={"Gallery image " + (index + 1)} sizes="160px" /></div>}
          <span className="admin-checkbox"><input type="checkbox" name="remove_gallery_ids" value={id} />Remove image {index + 1}</span>
        </label>)}</fieldset>}
      </div>
    </div>
  </ContentForm>;
}

