import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{
      protocol: "https",
      hostname: "res.cloudinary.com",
      pathname: "/*/image/upload/**",
      search: "",
    }],
  },
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
};

export default nextConfig;
