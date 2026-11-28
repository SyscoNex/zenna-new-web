"use server";

import { redirect } from "next/navigation";
import { ensureAdminOrRedirect } from "./admin";
import { db } from "@/lib/db";
import { sendEnquiryEmail } from "@/lib/mail";

export async function retryEnquiryAction(form: FormData) {
  await ensureAdminOrRedirect();
  const id = String(form.get("id") || "");
  let queued = false;
  try {
    const [row] = await db()`
      UPDATE inquiries SET status = 'sending', sending_at = now()
      WHERE id::text = ${id} AND (status = 'pending' OR (status = 'sending' AND sending_at < now() - interval '2 minutes'))
      RETURNING id, source, topic, name, email, company, details
    `;
    if (row) {
      let mailId: string | null;
      try {
        mailId = await sendEnquiryEmail({ id: row.id, source: row.source, topic: row.topic, name: row.name, email: row.email, company: row.company || "", entries: row.details });
        queued = true;
      } catch {
        await db()`UPDATE inquiries SET status = 'pending', sending_at = NULL WHERE id = ${id}`;
        throw new Error("Could not notify trade desk.");
      }
      await db()`UPDATE inquiries SET status = 'queued', mail_id = ${mailId} WHERE id = ${id}`;
    }
  } catch {
    console.error("Enquiry notification retry failed.");
  }
  redirect("/admin/inquiries?notification=" + (queued ? "queued" : "failed"));
}

