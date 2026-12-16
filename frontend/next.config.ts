import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The admin dashboard calls /api/* in the browser; Next forwards those to
  // the ELi API (backend/). Same-origin keeps the admin login cookie
  // first-party, so browsers that block third-party cookies still work.
  async rewrites() {
    const api = process.env.API_BASE_URL;
    return api ? [{ source: "/api/:path*", destination: `${api}/:path*` }] : [];
  },
};

export default nextConfig;
