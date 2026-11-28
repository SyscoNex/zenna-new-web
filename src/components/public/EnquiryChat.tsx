"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { flow, newEnquiryId, submitEnquiry, topics, type Topic } from "@/lib/enquiries";

export default function EnquiryChat() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<Topic>();
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const id = useRef<string | undefined>(undefined);
  const question = topic ? flow[topic][step] : undefined;

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function advance(answer: string) {
    if (!question || !answer.trim()) return;
    setDetails({ ...details, [question.key]: answer.trim() });
    setStep(step + 1);
  }

  function reset() {
    setTopic(undefined);
    setStep(0);
    setDetails({});
    setResult(undefined);
    id.current = undefined;
    heading.current?.focus();
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic || busy) return;
    const form = new FormData(event.currentTarget);
    id.current ??= newEnquiryId();
    setBusy(true);
    setResult(undefined);
    setResult(await submitEnquiry({
      id: id.current, source: "chat", topic, details, name: String(form.get("name") || ""),
      email: String(form.get("email") || ""), company: String(form.get("company") || ""), honeypot: String(form.get("website") || ""),
    }));
    setBusy(false);
  }

  useEffect(() => {
    if (topic) prompt.current?.focus();
  }, [topic, step, result?.ok]);

  return <div className="chat-widget" onKeyDown={(event) => { if (event.key === "Escape" && open) close(); }}>
    {open && <section id="trade-chat" className="chat-panel" role="dialog" aria-labelledby="trade-chat-title">
      <header className="chat-heading">
        <div><h2 id="trade-chat-title" ref={heading} tabIndex={-1}><strong>Zenna trade desk</strong></h2><small>Guided enquiry</small></div>
        <button className="chat-close" type="button" onClick={close} aria-label="Close enquiry chat"><X size={20} /></button>
      </header>
      <div className="chat-body">
        {result?.ok ? <>
          <h3 tabIndex={-1} ref={prompt}>Enquiry received</h3><p role="status" className="form-status">{result.message}</p>
          <div className="chat-controls"><button className="button button-outline" onClick={reset}>Start another enquiry</button></div>
        </> : !topic ? <>
          <h3>What can we help you with?</h3>
          <div className="chat-options">{topics.map((option) => <button className="button button-outline" key={option} onClick={() => setTopic(option)}>{option}</button>)}</div>
        </> : question ? <>
          <p className="card-meta">{topic} · {step + 1} of {flow[topic].length}</p>
          <h3 tabIndex={-1} ref={prompt}>{question.label}</h3>
          {question.options ? <div className="chat-options">{question.options.map((option) => <button className="button button-outline" key={option} onClick={() => advance(option)}>{option}</button>)}</div>
            : <form key={question.key} onSubmit={(event) => { event.preventDefault(); advance(String(new FormData(event.currentTarget).get("answer") || "")); }}>
              <label className="field">Your answer{question.multiline ? <textarea name="answer" defaultValue={details[question.key]} required maxLength={1600} /> : <input name="answer" required defaultValue={details[question.key]} maxLength={220} />}</label>
              <div className="chat-controls"><button className="button button-green">Continue</button></div>
            </form>}
          <div className="chat-controls"><button className="button button-outline" onClick={() => step ? setStep(step - 1) : reset()}>Back</button></div>
        </> : <>
          <h3 tabIndex={-1} ref={prompt}>Where should we reply?</h3>
          <details className="chat-summary"><summary>Review your answers</summary>
            <dl>{flow[topic].map((item) => <div key={item.key}><dt>{item.label}</dt><dd>{details[item.key]}</dd></div>)}</dl>
          </details>
          <form onSubmit={send}>
            <label className="field">Name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
            <label className="field">Business email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label className="field">Company (optional)<input name="company" autoComplete="organization" maxLength={140} /></label>
            <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <div className="chat-controls"><button className="button button-green" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}</button><button type="button" className="button button-outline" disabled={busy} onClick={() => setStep(step - 1)}>Back</button></div>
            {result && <p className="form-status is-error" role="alert">{result.message}</p>}
          </form>
        </>}
      </div>
    </section>}
    <button type="button" className="button chat-launch" ref={trigger} onClick={() => open ? close() : setOpen(true)} aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? "trade-chat" : undefined}>
      <MessageCircle size={19} aria-hidden="true" /> Enquire
    </button>
  </div>;
}

