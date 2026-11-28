import BlogForm from "@/components/admin/BlogForm";
import { saveBlogAction } from "../../../actions/blogs";
import { ensureAdminOrRedirect } from "../../../actions/admin";

export default async function NewArticle() {
  await ensureAdminOrRedirect();
  return <div><h1 className="section-title admin-title">New journal article</h1><BlogForm action={saveBlogAction} /></div>;
}

