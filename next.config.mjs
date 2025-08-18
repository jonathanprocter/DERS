import path from "path";
const isExport = process.env.STATIC_EXPORT === "1";
const isGH = process.env.GITHUB_PAGES === "1";
const repo = process.env.REPO_NAME || "";
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isExport ? 'export' : undefined,
  images: { unoptimized: true },
  // For GitHub Pages, assets live under /<repo>/
  basePath: isExport && isGH && repo ? `/${repo}` : undefined,
  assetPrefix: isExport && isGH && repo ? `/${repo}/` : undefined,
  trailingSlash: isExport ? true : undefined,
  webpack(config) {
    config.resolve.alias = { ...(config.resolve.alias || {}), "@": path.resolve(process.cwd(), "src") };
    return config;
  },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};
export default nextConfig;
