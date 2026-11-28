"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import type { ActionState } from "@/lib/admin-content";

export type SaveContent = (state: ActionState, form: FormData) => Promise<ActionState>;
export const imageTypes = "image/jpeg,image/png,image/webp,image/avif";

export default function ContentForm({ action, back, children }: { action: SaveContent; back: string; children: React.ReactNode }) {
  const router = useRouter();
  const [fileError, setFileError] = useState("");
  const [state, submit, busy] = useActionState(action, { ok: false });

  useEffect(() => {
    if (state.ok) router.push(back);
  }, [state.ok, router, back]);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const files = [...data.values()].filter((value): value is File => value instanceof File);
    if (files.some((file) => file.size > 8 * 1024 * 1024)) {
      setFileError("Choose images no larger than 8 MB each.");
      return;
    }
    if (files.reduce((bytes, file) => bytes + file.size, 0) > 24 * 1024 * 1024) {
      setFileError("Keep the combined size of the selected images under 24 MB.");
      return;
    }
    setFileError("");
    startTransition(() => submit(data));
  }

  return <form className="content-form" onSubmit={save}>
    {children}
    <div className="actions"><button className="button button-green" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button><Link href={back} className="button button-outline">Cancel</Link></div>
    {(fileError || state.error) && <p className="form-status is-error" role="alert">{fileError || state.error}</p>}
  </form>;
}

