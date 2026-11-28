import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const cookieName = "zenna_admin";
const lifetime = 8 * 60 * 60;
const derive = promisify(scrypt);

function settings() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const secret = process.env.ADMIN_SESSION_SECRET;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!email || !secret || secret.length < 32 || !hash || !/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(hash)) return null;
  return { email, secret, hash };
}

function signature(expiry: string, config: NonNullable<ReturnType<typeof settings>>) {
  return createHmac("sha256", config.secret).update(expiry + "\n" + config.email + "\n" + config.hash).digest();
}

export async function authenticateAdmin(email: string, password: string) {
  const config = settings();
  if (!config || !password || password.length > 256) return false;
  const [salt, hash] = config.hash.split(":");
  const actual = await derive(password, Buffer.from(salt, "hex"), 64) as Buffer;
  if (!timingSafeEqual(actual, Buffer.from(hash, "hex")) || email !== config.email) return false;

  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  const storage = await cookies();
  storage.set(cookieName, expiry + "." + signature(expiry, config).toString("hex"), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: lifetime,
  });
  return true;
}

export async function adminSignedIn() {
  const config = settings();
  const raw = (await cookies()).get(cookieName)?.value;
  if (!raw || !config || !/^\d{10,12}\.[a-f0-9]{64}$/.test(raw)) return false;
  const [expiry, proof] = raw.split(".");
  return Number(expiry) > Date.now() / 1000 && timingSafeEqual(signature(expiry, config), Buffer.from(proof, "hex"));
}

export async function clearAdminSession() {
  (await cookies()).set(cookieName, "", {
    path: "/admin", maxAge: 0, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
  });
}

