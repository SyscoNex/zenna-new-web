import "@/app/globals.css";
import AdminShell from "@/components/admin/AdminShell";
import { ensureAdminOrRedirect } from "../actions/admin";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureAdminOrRedirect();
  return <AdminShell>{children}</AdminShell>;
}
