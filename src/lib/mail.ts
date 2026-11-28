import { site } from "./site";

export async function sendEnquiryEmail(enquiry: {
  id: string; source: string; topic: string; name: string; email: string; company: string; entries: [string, string][];
}) {
  const { MAILERSEND_API_KEY: token, MAILERSEND_FROM_EMAIL: from, ENQUIRY_TO_EMAIL: to = site.email } = process.env;
  if (!token || !from || !to) throw new Error("MailerSend is not configured.");
  const message = [
    "Reference: " + enquiry.id,
    "Source: " + (enquiry.source === "chat" ? "Guided chat" : "Contact form"),
    "Name: " + enquiry.name,
    "Email: " + enquiry.email,
    ...(enquiry.company ? ["Company: " + enquiry.company] : []),
    ...enquiry.entries.map(([label, value]) => label + "\n" + value),
  ].join("\n\n");
  const response = await fetch("https://api.mailersend.com/v1/email", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: { email: from, name: site.name }, to: [{ email: to }], reply_to: { email: enquiry.email },
      subject: "Zenna enquiry · " + enquiry.topic, text: message,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (response.status !== 202 || response.headers.get("x-send-paused") === "true") throw new Error("MailerSend status " + response.status);
  return response.headers.get("x-message-id");
}

