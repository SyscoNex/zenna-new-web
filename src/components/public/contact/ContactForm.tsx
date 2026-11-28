"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { newEnquiryId, submitEnquiry, topics } from "@/lib/enquiries";

export default function ContactForm({ product = "", service = "", compact = false, title }: { product?: string; service?: string; compact?: boolean; title?: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const id = useRef<string | undefined>(undefined);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (name: string) => String(data.get(name) || "");
    id.current ??= newEnquiryId();
    setBusy(true);
    setResult(undefined);
    const response = await submitEnquiry({
      id: id.current, source: "contact", topic: get("topic"), name: get("name"), email: get("email"),
      company: get("company"), honeypot: get("website"),
      details: { service, phone: get("phone"), product: get("product"), destination: get("destination"), volume: get("volume"), message: get("message") },
    });
    setResult(response);
    if (response.ok) {
      id.current = undefined;
      form.reset();
    }
    setBusy(false);
  }

  return <form id="enquiry" className="enquiry-form" aria-labelledby="enquiry-title" onSubmit={handleSubmit}>
    <h2 className="section-title" id="enquiry-title">{title || (compact ? "Request a quote" : "Send an enquiry")}</h2>
    {service && <p className="enquiry-service">Enquiring about <strong>{service}</strong></p>}
    <div className="form-grid">
      <label className="field">Name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label className="field">Business email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      {!compact && <label className="field">Company (optional)<input name="company" autoComplete="organization" maxLength={140} /></label>}
      {!compact && <label className="field">Phone or WhatsApp (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={45} /></label>}
      <label className="field">Enquiry type<select name="topic" defaultValue={service ? "Other enquiry" : "Product quote"}>{topics.map((topic) => <option key={topic}>{topic}</option>)}</select></label>
      <label className="field">Product (optional)<input name="product" defaultValue={product} maxLength={120} /></label>
      {!compact && <label className="field">Destination (optional)<input name="destination" maxLength={120} /></label>}
      {!compact && <label className="field">Estimated quantity (optional)<input name="volume" maxLength={120} /></label>}
      <label className="field field-wide">Message<textarea name="message" required maxLength={1600} placeholder={compact ? "Tell us your product, volume and destination." : undefined} /></label>
      <label className="honeypot" aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
    </div>
    <div className="enquiry-submit"><button className="button button-green" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}</button><Link href="/privacy-policy">Privacy policy</Link></div>
    {result && <p className={"form-status" + (result.ok ? "" : " is-error")} role={result.ok ? "status" : "alert"}>{result.message}</p>}
  </form>;
}
