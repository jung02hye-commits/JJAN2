// Browser calls go to /api/* on the frontend, which Next.js forwards to FastAPI.
// In Docker the backend is reachable as http://backend:8000 (set at build time).
const backend = process.env.BACKEND_URL || "http://localhost:8000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Prototype: don't fail the Docker build on type or lint warnings.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
};

export default nextConfig;
