import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The activity page was removed; its contribution graph lives on the home page.
    return [{ source: '/activity', destination: '/', permanent: false }];
  },
};

export default nextConfig;
