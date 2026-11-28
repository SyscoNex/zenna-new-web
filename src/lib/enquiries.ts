export const topics = ["Product quote", "Samples", "Shipping & documentation", "Other enquiry"] as const;
export type Topic = typeof topics[number];
export type Question = { key: string; label: string; options?: string[]; multiline?: boolean };

const product: Question = { key: "product", label: "Which product are you interested in?", options: ["King coconut", "Pineapple", "Tapioca (cassava)", "Papaya", "Mature coconut", "Ceylon cinnamon", "Black pepper", "Another product"] };
const destination: Question = { key: "destination", label: "What country or port are you shipping to?" };
export const flow: Record<Topic, Question[]> = {
  "Product quote": [product, destination, { key: "volume", label: "What quantity are you looking for?" }],
  "Samples": [product, destination, { key: "sample", label: "What would you like to evaluate in the sample?", multiline: true }],
  "Shipping & documentation": [destination, { key: "shipping", label: "Do you need help with freight, paperwork, or both?", options: ["Freight options", "Export documents", "Freight and documents"] }, { key: "details", label: "What would you like us to know?", multiline: true }],
  "Other enquiry": [{ key: "details", label: "How can our trade desk help?", multiline: true }],
};
export const contactDetails: Record<string, string> = { service: "Service", phone: "Phone / WhatsApp", product: "Product", destination: "Destination", volume: "Estimated quantity", message: "Message" };

export function newEnquiryId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export async function submitEnquiry(payload: {
  id: string; source: "contact" | "chat"; topic: string; name: string; email: string;
  company?: string; honeypot?: string; details: Record<string, string>;
}): Promise<{ ok: boolean; message: string }> {
  try {
    const response = await fetch("/api/enquiries", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    const result = await response.json();
    return { ok: response.ok, message: result.message };
  } catch {
    return { ok: false, message: "The trade desk could not be reached. Please try again." };
  }
}

