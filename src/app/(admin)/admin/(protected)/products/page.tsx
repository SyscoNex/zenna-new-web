import Link from "next/link";
import AdminTable, { RowActions } from "@/components/admin/AdminTable";
import type { Product } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { ensureAdminOrRedirect } from "../../actions/admin";
import { deleteProductFormAction } from "../../actions/products";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await ensureAdminOrRedirect();
  const { error } = await searchParams;
  const rows = await db()`SELECT id, name, slug, status, is_active, sort_order FROM products ORDER BY sort_order, created_at DESC` as Product[];
  return <>
    <div className="section-heading"><h1 className="section-title">Products</h1><Link className="button button-green" href="/admin/products/new">Add product</Link></div>
    {error === "delete" && <p role="alert" className="form-status is-error">The product could not be deleted.</p>}
    <AdminTable rows={rows} empty="No products yet." columns={[
      { heading: "Product", render: (row) => <strong>{row.name}</strong> },
      { heading: "Status", render: (row) => row.is_active ? row.status : "Inactive" },
      { heading: "Sort order", render: (row) => row.sort_order },
      { heading: "Actions", render: (row) => <RowActions editHref={"/admin/products/" + row.id + "/edit"} id={row.id} remove={deleteProductFormAction} /> },
    ]} />
  </>;
}

