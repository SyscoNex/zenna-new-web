"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Inbox, LayoutDashboard, LogOut, Package } from "lucide-react";
import { signOutAdmin } from "@/app/(admin)/admin/actions/admin";

const links = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Journal", href: "/admin/blogs", icon: FileText },
  { name: "Enquiries", href: "/admin/inquiries", icon: Inbox },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div className="admin-shell">
    <header className="admin-top">
      <Link href="/admin" className="brand"><Image src="/logo.png" alt="" width={38} height={38} /><span><strong>ZENNA</strong><small>TRADE DESK</small></span></Link>
      <div className="admin-top-actions"><Link href="/">View website</Link><form action={signOutAdmin}><button className="button button-outline"><LogOut size={16} /> Sign out</button></form></div>
    </header>
    <div className="admin-layout">
      <nav className="admin-nav" aria-label="Admin navigation">{links.map(({ name, href, icon: Icon }) => {
        const selected = path === href || (href !== "/admin" && path.startsWith(href + "/"));
        return <Link key={href} href={href} aria-current={selected ? "page" : undefined}><Icon size={18} />{name}</Link>;
      })}</nav>
      <main className="admin-main">{children}</main>
    </div>
  </div>;
}

