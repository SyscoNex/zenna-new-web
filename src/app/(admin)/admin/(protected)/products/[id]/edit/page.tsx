import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getGallery, getProduct } from "@/lib/catalogue";
import { imageUrl } from "@/lib/site";
import { ensureAdminOrRedirect } from "../../../../actions/admin";
import { saveProductAction } from "../../../../actions/products";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await ensureAdminOrRedirect();
  const product = await getProduct((await params).id, true);
  if (!product) notFound();
  const gallery = (await getGallery(product.id)).map((item) => ({ id: item.id, path: item.image_path, url: imageUrl(item.image_path) || "", sort_order: item.sort_order }));
  return <div><h1 className="section-title admin-title">Edit product</h1>
    <ProductForm initial={{ ...product, featured_image_url: imageUrl(product.featured_image_path), gallery }} action={saveProductAction} />
  </div>;
}

