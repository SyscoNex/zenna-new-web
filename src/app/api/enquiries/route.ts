import { createHash } from "node:crypto";
import { db, rateLimit } from "@/lib/db";
import { contactDetails, flow, topics, type Topic } from "@/lib/enquiries";
import { sendEnquiryEmail } from "@/lib/mail";

const reply = (message: string, status = 200) => Response.json({ message }, { status });
const success = "Thank you. The trade desk has received your enquiry.";
const value = (input: unknown, max: number) => typeof input === "string" ? input.trim().slice(0, max) : "";
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site" || !request.headers.get("content-type")?.startsWith("application/json")) {
    return reply("Invalid request.", 403);
  }
  const reader = request.body?.getReader();
  if (!reader) return reply("Invalid enquiry.", 400);
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 12_000) {
        await reader.cancel();
        return reply("The enquiry is too long.", 413);
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return reply("Invalid enquiry.", 400);
  }
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(body);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
  } catch {
    return reply("Invalid enquiry.", 400);
  }

  if (value(input.honeypot, 200)) return reply(success);
  const { source } = input;
  const id = value(input.id, 36);
  const topic = value(input.topic, 80) as Topic;
  const name = value(input.name, 100);
  const email = value(input.email, 254).toLowerCase();
  const company = value(input.company, 140);
  if (!uuid.test(id) || !topics.includes(topic) || (source !== "chat" && source !== "contact") || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply("Check your name, email and enquiry type.", 422);
  }
  const details = input.details as Record<string, unknown> | null;
  if (!details || typeof details !== "object" || Array.isArray(details)) return reply("Add your enquiry details.", 422);
  const entries: [string, string][] = [];
  if (source === "chat") {
    for (const question of flow[topic]) {
      const answer = value(details[question.key], question.multiline ? 1600 : 220);
      if (!answer || (question.options && !question.options.includes(answer))) return reply("Please complete each guided question.", 422);
      entries.push([question.label, answer]);
    }
  } else {
    if (!value(details.message, 1600)) return reply("Please enter a message.", 422);
    for (const [key, label] of Object.entries(contactDetails)) {
      const field = value(details[key], key === "message" ? 1600 : 220);
      if (field) entries.push([label, field]);
    }
  }
  const rowKey = (kind: string, field: string) => "enquiry:" + kind + ":" + createHash("sha256").update(field).digest("hex");
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  const sql = db;
  try {
    const [previous] = await sql()`SELECT status FROM inquiries WHERE id = ${id} AND email = ${email}`;
    if (previous?.status === "queued") return reply(success);
    const limits = await Promise.all([
      rateLimit(rowKey("email", email), 6, 30),
      ip ? rateLimit(rowKey("ip", ip), 25, 15) : true,
      rateLimit("enquiry:global", 90, 15),
    ]);
    if (limits.includes(false)) return reply("Too many enquiries. Please try again later.", 429);
    const [claimed] = await sql()`
      INSERT INTO inquiries (id, source, topic, name, email, company, details, status, sending_at)
      VALUES (${id}, ${source}, ${topic}, ${name}, ${email}, ${company || null}, ${JSON.stringify(entries)}::jsonb, 'sending', now())
      ON CONFLICT (id) DO UPDATE SET status = 'sending', sending_at = now(),
        source = EXCLUDED.source, topic = EXCLUDED.topic, name = EXCLUDED.name,
        company = EXCLUDED.company, details = EXCLUDED.details
      WHERE inquiries.email = EXCLUDED.email AND (inquiries.status = 'pending' OR (inquiries.status = 'sending' AND inquiries.sending_at < now() - interval '2 minutes'))
      RETURNING id
    `;
    if (!claimed) return reply("This enquiry is already being processed. Please wait before trying again.", 409);

    let mailId: string | null;
    try {
      mailId = await sendEnquiryEmail({ id, source, topic, name, email, company, entries });
    } catch (error) {
      await sql()`UPDATE inquiries SET status = 'pending', sending_at = NULL WHERE id = ${id}`;
      console.error("Enquiry email failed.", error instanceof Error ? error.message : "");
      return reply("Your enquiry was saved. Email notification is temporarily unavailable.", 202);
    }
    await sql()`UPDATE inquiries SET status = 'queued', mail_id = ${mailId} WHERE id = ${id}`;
    return reply(success);
  } catch {
    console.error("Enquiry could not be processed.");
    return reply("The trade desk is temporarily unavailable. Please try again.", 503);
  }
}

