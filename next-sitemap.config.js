/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://open-metadata.org',
  generateRobotsTxt: false,
  generateIndexSitemap: false,
  // Webinar recordings sit behind registration; these pages are also noindexed in pageMetadata.ts.
  exclude: ['/resources/webinar/*/ty-video'],
  additionalPaths: async (config) => [
    {
      loc: '/api/product-updates/rss.xml',
      changefreq: 'weekly',
      priority: 0.8,
    },
  ],
};
