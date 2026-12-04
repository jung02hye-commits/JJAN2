/** @type {import('next').NextConfig} */
const backend = process.env.BACKEND_URL || "http://localhost:8000";

module.exports = {
  reactStrictMode: true,
  // 브라우저는 /api/* 로 부르고, Next 서버가 FastAPI로 넘겨준다 (CORS 불필요)
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
};
