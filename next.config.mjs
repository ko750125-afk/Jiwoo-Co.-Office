/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/": ["./hq-data/staff/**/*", "./hq-data/ORG_CHART.md"],
    "/api/staff": ["./hq-data/staff/**/*", "./hq-data/ORG_CHART.md"],
    "/api/staff/[id]": ["./hq-data/staff/**/*", "./hq-data/ORG_CHART.md"],
    "/api/staff/[id]/avatar": ["./hq-data/staff/**/*", "./hq-data/ORG_CHART.md"],
  },
  webpack: (config) => {
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
