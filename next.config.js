const { MEDIUM_HOST, MEDIUM_SLUG_ALIASES } = require("./src/constants/mediumBlog");

// Once blog.open-metadata.org points at this site (it is still Medium), send each old
// Medium URL to the same post under /blog. Matched in order: renamed posts, then any
// post (slug + Medium id), then everything else to the blog home.
const onMediumHost = [{ type: "host", value: MEDIUM_HOST }];
const mediumRedirects = [
  ...Object.entries(MEDIUM_SLUG_ALIASES).map(([from, to]) => ({
    source: `/${from}-:id([0-9a-f]{10,12})`,
    has: onMediumHost,
    destination: `https://open-metadata.org/blog/${to}`,
    permanent: true,
  })),
  {
    source: "/:slug([a-z0-9-]+)-:id([0-9a-f]{10,12})",
    has: onMediumHost,
    destination: "https://open-metadata.org/blog/:slug",
    permanent: true,
  },
  {
    source: "/:path*",
    has: onMediumHost,
    destination: "https://open-metadata.org/blog",
    permanent: true,
  },
];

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
      // Pages of the old static site (were in its sitemap).
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/community.html", destination: "/community", permanent: true },
      ...mediumRedirects,
    ];
  },
  async rewrites() {
    return [
      {
        source: "/index.md",
        destination: "/api/md",
      },
      // Any depth: /community.md, /blog/tag/<tag>/page/2.md, ...
      {
        source: "/:path*/:slug.md",
        destination: "/api/md/:path*/:slug",
      },
    ];
  },
};

module.exports = nextConfig;
