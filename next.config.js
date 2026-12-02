/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // next/image serves resized WebP copies sized to each image's `sizes`/width, instead of the
  // original file. On Netlify these are generated and cached by Netlify Image CDN.
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    dangerouslyAllowSVG: true,
    // Recommended with dangerouslyAllowSVG: stops scripts inside an SVG from running.
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      // Blog cover images and author photos from Hashnode.
      { protocol: "https", hostname: "cdn.hashnode.com" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/cve-list",
        destination:
          "https://github.com/open-metadata/OpenMetadata/security/advisories",
        permanent: true,
      },
      // Retired addresses that still get visits.
      {
        // Earlier, misspelled name of /cve-list.
        source: "/cev-list",
        destination:
          "https://github.com/open-metadata/OpenMetadata/security/advisories",
        permanent: true,
      },
      // Pages of the old static site (were in its sitemap).
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/community.html", destination: "/community", permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/index.md",
        destination: "/api/md",
      },
      {
        source: "/:slug.md",
        destination: "/api/md/:slug",
      },
      {
        source: "/:a/:slug.md",
        destination: "/api/md/:a/:slug",
      },
    ];
  },
};

module.exports = nextConfig;
