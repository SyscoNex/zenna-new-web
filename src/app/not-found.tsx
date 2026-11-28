import Link from "next/link";

export default function NotFound() {
  return <main className="section"><div className="wrap">
    <p className="eyebrow">404</p><h1 className="display">Page unavailable</h1>
    <p className="description mt-5">The page may have moved or the link may have expired.</p>
    <div className="actions"><Link className="button button-green" href="/">Return home</Link><Link className="button button-outline" href="/products">Browse products</Link></div>
  </div></main>;
}

