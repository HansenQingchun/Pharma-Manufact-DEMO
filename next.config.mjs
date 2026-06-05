/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for Azure Storage Static Website hosting.
  // Generates ./out with pure HTML/CSS/JS — no Node server required.
  output: "export",
  images: { unoptimized: true },
  // Storage static site serves '$web/<path>/index.html', so add trailing slash for routes.
  trailingSlash: true,
};

export default nextConfig;
