/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` writes a plain site to ./out (perfect for Cloudflare Pages)
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
};

export default nextConfig;
