import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";

function cloudinary() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret || !/^[a-z0-9_-]+$/i.test(cloud)) throw new Error("Cloudinary is not configured.");
  return { cloud, key, secret };
}

async function signedRequest(action: "upload" | "destroy", values: Record<string, string>, file?: Blob) {
  const { cloud, key, secret } = cloudinary();
  const params = { ...values, timestamp: String(Math.floor(Date.now() / 1000)) };
  const toSign = Object.entries(params).sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => name + "=" + value).join("&");
  const form = new FormData();
  for (const [name, value] of Object.entries(params)) form.set(name, value);
  form.set("api_key", key);
  form.set("signature", createHash("sha256").update(toSign + secret).digest("hex"));
  if (file) form.set("file", file, "image.webp");
  const response = await fetch("https://api.cloudinary.com/v1_1/" + cloud + "/image/" + action, {
    method: "POST", body: form, signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error("Cloudinary could not " + action + " the image.");
  return response.json();
}

export async function uploadImage(file: File, section: "products" | "blogs") {
  if (file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, WebP or AVIF image up to 8 MB.");
  }
  const id = "zenna/" + section + "/" + randomUUID();
  const source = Buffer.from(await file.arrayBuffer());
  let image: Buffer;
  try {
    image = await sharp(source, { limitInputPixels: 40_000_000 }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 87 }).toBuffer();
  } catch {
    throw new Error("The selected file could not be read as an image.");
  }
  try {
    const result = await signedRequest("upload", { public_id: id, overwrite: "false" }, new Blob([new Uint8Array(image)], { type: "image/webp" }));
    if (typeof result.secure_url !== "string" || !result.secure_url.startsWith("https://res.cloudinary.com/")) throw new Error("Cloudinary returned an invalid image URL.");
    return result.secure_url as string;
  } catch (error) {
    await signedRequest("destroy", { public_id: id, invalidate: "true" }).catch(() => {});
    throw error;
  }
}

export async function removeImages(paths: (string | null | undefined)[]) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) return;
  const prefix = "https://res.cloudinary.com/" + cloud + "/image/upload/";
  await Promise.all([...new Set(paths)].map(async (path) => {
    if (!path?.startsWith(prefix)) return;
    const id = path.slice(prefix.length).replace(/^v\d+\//, "").replace(/\.webp$/, "");
    if (!/^zenna\/(products|blogs)\/[a-f0-9-]{36}$/.test(id)) return;
    await signedRequest("destroy", { public_id: id, invalidate: "true" }).catch(() => console.error("Cloudinary image cleanup failed."));
  }));
}

