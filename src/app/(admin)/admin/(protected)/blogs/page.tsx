import Link from "next/link";
import AdminTable, { RowActions } from "@/components/admin/AdminTable";
import type { Blog } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { ensureAdminOrRedirect } from "../../actions/admin";
import { deleteBlogFormAction } from "../../actions/blogs";

export default async function AdminBlogs({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await ensureAdminOrRedirect();
  const { error } = await searchParams;
  const rows = await db()`SELECT id, title, category, status, is_active, published_at FROM blogs ORDER BY published_at DESC NULLS FIRST, created_at DESC` as Blog[];
  return <>
    <div className="section-heading"><h1 className="section-title">Journal articles</h1><Link className="button button-green" href="/admin/blogs/new">Add article</Link></div>
    {error === "delete" && <p role="alert" className="form-status is-error">The article could not be deleted.</p>}
    <AdminTable rows={rows} empty="No journal articles yet." columns={[
      { heading: "Article", render: (row) => <strong>{row.title}</strong> },
      { heading: "Category", render: (row) => row.category },
      { heading: "Status", render: (row) => row.is_active ? row.status : "Inactive" },
      { heading: "Actions", render: (row) => <RowActions editHref={"/admin/blogs/" + row.id + "/edit"} id={row.id} remove={deleteBlogFormAction} /> },
    ]} />
  </>;
}

