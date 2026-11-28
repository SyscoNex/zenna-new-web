import { db } from "@/lib/db";
import { ensureAdminOrRedirect } from "../../actions/admin";
import { retryEnquiryAction } from "../../actions/inquiries";

type Enquiry = {
  id: string; source: string; topic: string; name: string; email: string; company: string | null;
  details: [string, string][]; status: string; created_at: string;
};

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ notification?: string }> }) {
  await ensureAdminOrRedirect();
  const { notification } = await searchParams;
  const rows = await db()`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 100` as Enquiry[];
  return <div>
    <h1 className="section-title">Enquiries</h1>
    {notification === "queued" && <p className="form-status" role="status">Notification queued.</p>}
    {notification === "failed" && <p className="form-status is-error" role="alert">Email is still unavailable. Check the MailerSend settings and try again.</p>}
    {rows.length === 0 && <p className="description mt-5">Enquiries from the contact form and guided chat will appear here.</p>}
    <div className="admin-enquiries">{rows.map((row) => <details key={row.id}>
      <summary><strong>{row.topic}</strong><span>{row.name} · {row.source === "chat" ? "Guided chat" : "Contact form"}</span><span>{row.status === "queued" ? "Email queued" : row.status === "sending" ? "Sending" : "Email pending"}</span></summary>
      <div>
        <p><time dateTime={new Date(row.created_at).toISOString()}>{new Date(row.created_at).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</time></p>
        <p><a href={"mailto:" + row.email}>{row.email}</a>{row.company && " · " + row.company}</p>
        <dl className="specs">{row.details.map(([label, answer]) => <div key={label}><dt>{label}</dt><dd>{answer}</dd></div>)}</dl>
        {row.status !== "queued" && <form action={retryEnquiryAction}><input type="hidden" name="id" value={row.id} /><button className="button button-outline">Retry email notification</button></form>}
      </div>
    </details>)}</div>
  </div>;
}

