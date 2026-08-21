import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server output for container platforms (Dockerfile).
  // Ignored by Vercel/Netlify-style serverless deployments.
  output: "standalone",
};

export default nextConfig;
