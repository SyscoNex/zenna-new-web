import { neon } from "@neondatabase/serverless";

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing.");
  return neon<false, false>(url, { fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(15_000) } });
}

export async function rateLimit(key: string, max: number, windowMinutes: number) {
  const [row] = await db()`
    INSERT INTO request_limits (key) VALUES (${key})
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE WHEN request_limits.starts_at <= now() - make_interval(mins => ${windowMinutes}) THEN 1 ELSE request_limits.hits + 1 END,
      starts_at = CASE WHEN request_limits.starts_at <= now() - make_interval(mins => ${windowMinutes}) THEN now() ELSE request_limits.starts_at END
    RETURNING hits
  `;
  return Number(row.hits) <= max;
}

