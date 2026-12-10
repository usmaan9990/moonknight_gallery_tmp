/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // fully static site, no server code
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,                      // don't let `next dev` write its own blocks into AGENTS.md
  experimental: { agentUpgrade: false },
};
export default nextConfig;
