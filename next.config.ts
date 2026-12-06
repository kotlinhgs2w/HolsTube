import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Next.js hosted: Firebase-backed server routes and future video
  // processing endpoints require a server runtime. Capacitor can load the
  // deployed app URL or a dedicated local web bundle in a later release.
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] }
};

export default nextConfig;
