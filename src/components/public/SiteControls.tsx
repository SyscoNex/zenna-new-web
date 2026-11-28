"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Shield, X } from "lucide-react";
import { site } from "@/lib/site";

const privacyKey = "zenna-privacy-notice-v1";
const privacyEvent = "zenna:privacy-notice";
let acknowledgedInSession = false;

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(privacyEvent, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(privacyEvent, update);
  };
}

function acknowledged() {
  try { return acknowledgedInSession || localStorage.getItem(privacyKey) === "accepted"; }
  catch { return acknowledgedInSession; }
}

function accept() {
  acknowledgedInSession = true;
  try { localStorage.setItem(privacyKey, "accepted"); } catch {}
  window.dispatchEvent(new Event(privacyEvent));
}

export function PrivacyNotice() {
  const accepted = useSyncExternalStore(subscribe, acknowledged, () => true);
  const [dismissed, setDismissed] = useState(false);
  if (accepted || dismissed) return null;
  return <aside className="privacy-notice" aria-labelledby="privacy-notice-heading">
    <Shield size={20} aria-hidden="true" />
    <div>
      <h2 id="privacy-notice-heading">Your privacy</h2>
      <p>We save your preference on this device and use the details you submit to reply to your enquiry. <Link href="/privacy-policy">Read the privacy policy</Link>.</p>
    </div>
    <button type="button" className="button button-green" onClick={accept}>Accept</button>
    <button type="button" className="notice-dismiss" aria-label="Dismiss privacy notice" onClick={() => setDismissed(true)}><X size={18} /></button>
  </aside>;
}

export function SiteControls() {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const update = () => setShowTop(window.scrollY > 420);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return <div className="side-controls" aria-label="Quick actions">
    <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="side-whatsapp">
      <svg viewBox="0 0 32 32" width="23" height="23" fill="currentColor" aria-hidden="true"><path d="M16.04 3C8.9 3 3.11 8.78 3.11 15.91c0 2.28.6 4.49 1.74 6.44L3 29l6.81-1.79a12.98 12.98 0 0 0 6.22 1.59h.01c7.13 0 12.93-5.79 12.93-12.92 0-3.45-1.35-6.69-3.79-9.13A12.85 12.85 0 0 0 16.04 3Zm0 23.62a10.77 10.77 0 0 1-5.48-1.5l-.39-.23-4.04 1.06 1.08-3.94-.25-.4a10.72 10.72 0 0 1-1.65-5.7c0-5.92 4.82-10.73 10.74-10.73a10.68 10.68 0 0 1 7.59 3.15 10.65 10.65 0 0 1 3.15 7.6c0 5.9-4.82 10.71-10.75 10.71Zm5.89-8.01c-.32-.16-1.91-.94-2.21-1.05-.29-.1-.5-.16-.72.16-.21.32-.83 1.05-1.01 1.26-.19.22-.38.24-.7.08-.32-.16-1.36-.5-2.58-1.59a9.6 9.6 0 0 1-1.79-2.23c-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.56.08-.86.4-.29.32-1.13 1.1-1.13 2.69 0 1.58 1.15 3.11 1.31 3.33.16.21 2.26 3.45 5.48 4.84.77.33 1.37.53 1.83.68.77.24 1.47.21 2.02.12.62-.09 1.9-.77 2.17-1.51.27-.75.27-1.39.19-1.52-.08-.14-.3-.22-.62-.38Z" /></svg>
    </a>
    {showTop && <a className="side-top" href="#top" aria-label="Back to top"><ArrowUp size={20} /></a>}
  </div>;
}

export function ScrollMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: "0px 0px -55px" });
    for (const element of document.querySelectorAll("[data-reveal]:not(.revealed)")) observer.observe(element);
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}

