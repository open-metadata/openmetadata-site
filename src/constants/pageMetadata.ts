export interface PageMetadata {
  title: string;
  description?: string;
  // Keeps the page out of search results (it should also be excluded in next-sitemap.config.js).
  noindex?: boolean;
  // Canonical path when the route serves several URLs that should rank as one page.
  canonical?: string;
  // Social preview image (og:image, twitter:image) and the Article image in structured data.
  image?: string;
  // Short name for this page's breadcrumb; defaults to the title without its " | ..." suffix.
  breadcrumb?: string;
  // Marks the page as an Article in structured data.
  schemaType?: "Article";
  // ISO date (YYYY-MM-DD) the page was first published.
  datePublished?: string;
  // Question and answer pairs for FAQPage structured data (learning center articles
  // that set `faqSchema: true`; see src/utils/faqSchema.ts).
  faq?: { question: string; answer: string }[];
}

// Keyed by router.pathname (the file-based route, e.g. "/case-study/gorgias").
// Pages not listed here fall back to the site-wide default title/description in _app.tsx.
export const PAGE_METADATA: Record<string, PageMetadata> = {
  "/404": {
    title: "Page Not Found | OpenMetadata",
    noindex: true,
  },
  "/community": {
    title: "Meet & Greet on Slack | OpenMetadata",
    description:
      "Join 13,000+ members of the OpenMetadata community on Slack, attend community meetings and meetups, and watch spotlights from teams like FDNY and Wix.",
  },
  "/datacontracts": {
    title: "Build Collaborative Data Contracts in Open-Source with OpenMetadata",
    description:
      "Define, enforce and monitor data contracts in the OpenMetadata UI, covering schema, semantics and data quality tests, so data producers and consumers stay aligned.",
  },
  "/events": {
    title: "OpenMetadata Community Events Calendar",
    description:
      "Find upcoming OpenMetadata meetups, webinars and community events, and watch recordings of past sessions, release previews and feature demos.",
  },
  "/product-updates": {
    title: "Product Updates | OpenMetadata",
    description:
      "Stay updated with the latest features, improvements, and changes in OpenMetadata",
  },
  "/mcp": {
    title: "MCP Server for Your Metadata | OpenMetadata",
    description:
      "OpenMetadata's built-in MCP server lets Claude, Cursor and other MCP clients read and act on your metadata, using the same roles and policies as the OpenMetadata APIs.",
  },
  "/case-studies": {
    title: "Success Stories & Case Studies | OpenMetadata",
    description:
      "See how OpenAI, Yelp, Rakuten, Carrefour and other teams use OpenMetadata for data discovery, governance, data quality and AI-ready context.",
  },
  // Also serves the filter URLs (/topic/..., /resource/..., /page/...), which share this title and H1.
  "/learning-center/[[...params]]": {
    title: "Learning Center | OpenMetadata",
    description:
      "Guides on metadata management, search, automation and platforms, plus comparisons such as OpenMetadata vs DataHub, from the OpenMetadata team.",
    canonical: "/learning-center",
  },
  "/resources/webinar/carrefour-brasil-spotlight": {
    title: "Carrefour Brasil's Data Journey with OpenMetadata | Access",
    description:
      "Watch Carrefour Brasil's data team share how they run data governance, certification and quality tests with OpenMetadata, from the January 2025 community meeting.",
  },
  "/resources/webinar/carrefour-brasil-spotlight/ty-video": {
    title: "Carrefour Brasil's Data Journey with OpenMetadata",
    noindex: true,
  },
  "/resources/webinar/data-culture/ty-video": {
    title: "Data Culture with Uber's Former Chief Architect | Access",
    noindex: true,
  },
  "/resources/webinar/gorgias-spotlight/ty-video": {
    title: "Gorgias Data Management Journey with OpenMetadata | Access",
    noindex: true,
  },
  "/case-study/aspire": {
    title: "Aspire Builds a Trusted Metadata Foundation With OpenMetadata",
    description: "Learn how Aspire unified metadata across its finance platform using OpenMetadata, replacing manual documentation with a trusted system of record, standardizing data quality, and enabling faster, self-serve analytics across 1,700+ tables and 6,100+ quality checks.",
    breadcrumb: "Aspire",
    schemaType: "Article",
    datePublished: "2026-02-03",
  },
  "/case-study/carrefour-brazil": {
    title: "Carrefour Brazil: Data Governance Success with OpenMetadata",
    description:
      "See how Carrefour Brazil, the country's largest retailer, reached 500 active users in a year and standardized 300 glossary terms across 700+ tables with OpenMetadata.",
    breadcrumb: "Carrefour Brazil",
    schemaType: "Article",
    datePublished: "2025-04-03",
  },
  "/case-study/ednon": {
    title: "Ednon Eliminated Data Silos for 80+ Municipalities with OpenMetadata",
    description: "See how Ednon deployed OpenMetadata to help Deputación da Coruña catalog 1,400+ assets, improve documentation 40+ PP, and implement governance for millions of citizens.",
    breadcrumb: "Ednon",
    schemaType: "Article",
    datePublished: "2026-05-13",
  },
  "/case-study/fdny": {
    title: "FDNY: Governing Mission-Critical Data with OpenMetadata",
    description:
      "Learn how the Fire Department of New York used OpenMetadata to convert 30 years of Oracle data into an AI-ready semantic layer, connected to Claude via MCP for natural-language analytics across 15,000+ active fire and EMS personnel records.",
    breadcrumb: "FDNY",
    schemaType: "Article",
    datePublished: "2026-08-04",
  },
  "/case-study/forter": {
    title: "Forter Scaled Metadata for Enterprise Fraud Prevention",
    description: "Discover how Forter built a centralized metadata foundation to manage sensitive, high-volume data while deterring malicious behavior for enterprise merchants.",
    breadcrumb: "Forter",
    schemaType: "Article",
    datePublished: "2026-02-10",
  },
  "/case-study/freenow": {
    title: "FREENOW: OpenMetadata powered Data Announcement Engine",
    description: "Discover how FREENOW built an OpenMetadata-powered system to automate data communications across 17k assets and 300+ downstream dependencies",
    breadcrumb: "FREENOW",
    schemaType: "Article",
    datePublished: "2025-09-05",
  },
  "/case-study/gorgias": {
    title: "Gorgias: Data Discovery Automation with OpenMetadata",
    description:
      "See how Gorgias cataloged 45K+ data assets across 1,400+ dbt models and 5+ PB of daily processing with OpenMetadata, adding Slack-based AI discovery for analysts.",
    breadcrumb: "Gorgias",
    schemaType: "Article",
    datePublished: "2025-04-03",
  },
  "/case-study/indrive": {
    title: "inDrive Scales Global Data Governance with OpenMetadata",
    description: "See how inDrive tracks and governs 100+ AWS-hosted databases for global teams, enabling faster analytics, automated compliance, and trusted data at scale.",
    breadcrumb: "inDrive",
    schemaType: "Article",
    datePublished: "2025-10-03",
  },
  "/case-study/kansai-airports": {
    title: "Kansai Airports Streamlines Aviation Operations with OpenMetadata",
    description: "Discover how Kansai Airports modernized its aviation data operations, breaking down silos across dashboards and systems, reducing metadata management effort by 67%, and enabling faster, trusted insights for 50M+ passengers annually.",
    breadcrumb: "Kansai Airports",
    schemaType: "Article",
    datePublished: "2025-10-29",
  },
  "/case-study/loggi": {
    title: "Loggi’s data delivers 30% faster with OpenMetadata",
    description: "Loggi saves $24K annually with OpenMetadata. Cut dashboards from 18K to 2K with streamlined data governance",
    breadcrumb: "Loggi",
    schemaType: "Article",
    datePublished: "2025-08-23",
  },
  "/case-study/nw": {
    title: "NW: Driving Clean Energy With Data Governance Powered By OpenMetadata",
    description: "See how NW implemented OpenMetadata to centralize governance: automating lineage, enriching metadata, and scaling insights across 90+ connectors.",
    breadcrumb: "NW",
    schemaType: "Article",
    datePublished: "2025-10-14",
  },
  "/case-study/openai": {
    title: "How OpenAI Built a Self-Service AI Data Agent on OpenMetadata",
    description: "See how OpenAI's Data Productivity team built Kepler, an internal AI data agent serving 3,500+ employees, on OpenMetadata as the open context layer. Repeat queries dropped from 22 minutes to under 90 seconds.",
    breadcrumb: "OpenAI",
    schemaType: "Article",
    datePublished: "2026-06-20",
  },
  "/case-study/rakuten": {
    title: "Rakuten Unifies Its Data Catalog and Prepares for AI Agents with OpenMetadata",
    description:
      "See how Rakuten is unifying fractured data catalogs across its 70+ services on OpenMetadata, with dataset discovery projected to drop from 2-3 months to under an hour.",
    breadcrumb: "Rakuten",
    schemaType: "Article",
    datePublished: "2026-08-03",
  },
  "/case-study/solocal": {
    title: "Solocal Delivers Trusted Analytics to 260K+ Local Businesses with OpenMetadata",
    description: "Learn how Solocal, operator of PagesJaunes, uses OpenMetadata to deliver trusted analytics for France’s most-visited local business platform.",
    breadcrumb: "Solocal",
    schemaType: "Article",
    datePublished: "2026-05-13",
  },
  "/case-study/thndr": {
    title: "Thndr: Protects 3M+ Accounts with OpenMetadata Governance",
    description: "See how fintech Thndr's 6-person data team scales governance for 3M+ investor accounts with OpenMetadata's automated PII detection and real-time quality monitoring",
    breadcrumb: "Thndr",
    schemaType: "Article",
    datePublished: "2025-09-19",
  },
  "/case-study/vrt": {
    title: "Enabling real data ownership at VRT with OpenMetadata",
    description: "Discover how Belgian public media broadcaster VRT established true ownership of data quality fixes at scale through their data transformation partners at Dataroots and OpenMetadata!",
    breadcrumb: "VRT",
    schemaType: "Article",
    datePublished: "2026-02-04",
  },
  "/case-study/wix": {
    title: "Wix Builds an AI-Ready Data Foundation with OpenMetadata",
    description: "Discover how Wix leverages OpenMetadata to deliver real-time insights, streamline analyst work, and power AI agents that drive faster product decisions for 200M+ users.",
    breadcrumb: "Wix",
    schemaType: "Article",
    datePublished: "2026-02-18",
  },
  "/case-study/woop": {
    title: "Woop Enables Self-Service Data Discovery with OpenMetadata",
    description: "See how logistics platform Woop's 2-person data team manages 1,600+ assets for 100+ users with OpenMetadata's automated governance and self-service discovery.",
    breadcrumb: "Woop",
    schemaType: "Article",
    datePublished: "2025-09-19",
  },
  "/case-study/yelp": {
    title: "Yelp Builds a Trust-First Discovery Layer on OpenMetadata",
    description: "See how Yelp's Analytics Engineering team scaled OpenMetadata to ~100,000 assets and built a trust-first, persona-aware discovery layer with a custom search algorithm and a token-efficient in-house MCP server, turning OpenMetadata into an open context layer that people and AI agents can trust.",
    breadcrumb: "Yelp",
    schemaType: "Article",
    datePublished: "2026-07-21",
  },
};
