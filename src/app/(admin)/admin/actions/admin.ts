"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSignedIn, authenticateAdmin, clearAdminSession } from "@/lib/admin-auth";
import { rateLimit } from "@/lib/db";

export async function ensureAdminOrRedirect() {
  if (!(await adminSignedIn())) redirect("/admin/login");
}

export async function signInAdmin(_state: string, form: FormData) {
  const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
  const password = String(form.get("password") || "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim();
  try {
    const key = "admin:" + createHash("sha256").update(ip || "local").digest("hex");
    if (!(await rateLimit(key, 10, 15))) return "Too many attempts. Try again in 15 minutes.";
    if (!(await authenticateAdmin(email, password))) return "Check your email and password.";
  } catch {
    return "Sign-in is temporarily unavailable.";
  }
  redirect("/admin");
}

export async function signOutAdmin() {
  await clearAdminSession();
  redirect("/admin/login");
}

