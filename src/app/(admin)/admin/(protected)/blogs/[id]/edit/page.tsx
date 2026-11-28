import { notFound } from "next/navigation";
import BlogForm from "@/components/admin/BlogForm";
import { getBlog } from "@/lib/catalogue";
import { imageUrl } from "@/lib/site";
import { ensureAdminOrRedirect } from "../../../../actions/admin";
import { saveBlogAction } from "../../../../actions/blogs";

export default async function EditBlog({ params }: { params: Promise<{ id: string }> }) {
  await ensureAdminOrRedirect();
  const blog = await getBlog((await params).id, true);
  if (!blog) notFound();
  return <div><h1 className="section-title admin-title">Edit journal article</h1>
    <BlogForm initial={{ ...blog, featured_image_url: imageUrl(blog.featured_image_path) }} action={saveBlogAction} />
  </div>;
}

