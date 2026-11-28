import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zenna Global Trade",
  description: "Sri Lankan agricultural exports to the Middle East",
  manifest: "/site.webmanifest",
  verification: { google: "m5HsjG6psfzUARUlptPHV8-_Y5MzAv7hXG-Xtk6bSMI" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

