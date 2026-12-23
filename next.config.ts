import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }] },
  async redirects() {
    return [
      { source: "/comedk-rank", destination: "/tools/comedk-rank-vs-college", permanent: true },
      // Same shapes as the older comedkrankvscollege app, so its links can be
      // pointed here later without breaking.
      { source: "/comedk-rank-vs-college", destination: "/tools/comedk-rank-vs-college", permanent: true },
    ];
  },
};

export default nextConfig;
