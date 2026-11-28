import ProductForm from "@/components/admin/ProductForm";
import { saveProductAction } from "../../../actions/products";
import { ensureAdminOrRedirect } from "../../../actions/admin";

export default async function NewProduct() {
  await ensureAdminOrRedirect();
  return <div><h1 className="section-title admin-title">New product</h1><ProductForm action={saveProductAction} /></div>;
}

