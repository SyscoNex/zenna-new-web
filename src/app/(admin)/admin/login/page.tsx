"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { signInAdmin } from "../actions/admin";

export default function AdminLogin() {
  const [error, action, pending] = useActionState(signInAdmin, "");
  return <main className="admin-login">
    <div className="admin-login-art" aria-hidden="true"><Image src="/images/editorial/grove.webp" alt="" fill sizes="50vw" /></div>
    <section className="admin-login-content">
      <Link href="/" className="brand"><Image src="/logo.png" alt="" width={42} height={42} /><span><strong>ZENNA</strong><small>GLOBAL TRADE</small></span></Link>
      <h1 className="section-title">Admin sign-in</h1>
      <form action={action}>
        <label className="field">Email<input type="email" name="email" required autoComplete="username" /></label>
        <label className="field">Password<input type="password" name="password" required maxLength={256} autoComplete="current-password" /></label>
        <button className="button button-green" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
        {error && <p role="alert" className="form-status is-error">{error}</p>}
      </form>
    </section>
  </main>;
}

