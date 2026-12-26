import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "cdn-images-1.medium.com" },
      { protocol: "https", hostname: "miro.medium.com" },
    ],
  },
  async headers() {
    // 3D models change rarely and are large; public/ files are otherwise revalidated every visit.
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];
    return [
      { source: "/next-shift/robots.json", headers: cache },
      { source: "/next-shift/people/:file*", headers: cache },
      { source: "/next-shift/voice/:file*", headers: cache },
    ];
  },
};

export default nextConfig;
