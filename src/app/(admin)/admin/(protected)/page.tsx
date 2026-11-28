import Link from "next/link";
import { FileText, Inbox, Package } from "lucide-react";
import { db } from "@/lib/db";
import { ensureAdminOrRedirect } from "../actions/admin";

export default async function AdminHome() {
  await ensureAdminOrRedirect();
  const [counts] = await db()`SELECT (SELECT count(*)::int FROM products) AS products, (SELECT count(*)::int FROM blogs) AS blogs, (SELECT count(*)::int FROM inquiries) AS enquiries`;
  const sections = [
    { label: "Products", count: counts.products, href: "/admin/products", Icon: Package },
    { label: "Journal articles", count: counts.blogs, href: "/admin/blogs", Icon: FileText },
    { label: "Enquiries", count: counts.enquiries, href: "/admin/inquiries", Icon: Inbox },
  ];
  return <div>
    <h1 className="section-title">Trade desk overview</h1>
    <div className="admin-stats">{sections.map(({ label, count, href, Icon }) => <Link key={href} href={href}><Icon size={20} /><strong>{count}</strong><span>{label}</span></Link>)}</div>
    <div className="actions"><Link href="/admin/products/new" className="button button-green">Add product</Link><Link href="/admin/blogs/new" className="button button-outline">Add article</Link></div>
  </div>;
}

