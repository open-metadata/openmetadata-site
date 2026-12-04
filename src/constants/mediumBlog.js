// The blog used to be on Medium at blog.open-metadata.org, where a post's URL is its
// slug plus a hex id: /announcing-openmetadata-1-8-948eb14d41c7. The same posts are now
// at /blog/<Hashnode slug>, which is the Medium slug without the id, except for these.
// CommonJS so next.config.js can load it too.
const MEDIUM_SLUG_ALIASES = {
  "the-enterprise-ai-moat-isnt-the-model":
    "the-enterprise-ai-moat-isn-t-the-model-context-has-to-outlive-it",
  "openmetadata-at-enterprise-scale-supporting-millions-of-data-assets-relations":
    "openmetadata-enterprise-benchmarks-scaling-for-millions-of-data-assets-relations",
  "end-the-2-am-pipeline-fixes-openmetadatas-collaborative-actionable-data-contracts-stop-breaks":
    "end-the-2-am-pipeline-fixes-openmetadata-s-collaborative-actionable-data-contracts-stop-breaks",
  "mcp-sample-uses-in-collate": "mcp-sample-uses-in-openmetadata",
  "openmetadata-0-13-0-release": "openmetadata-0-13-0-release-openmetadata-0-12-0-release-data",
  "why-are-we-building-a-data-quality-standard": "why-an-open-standard-for-data-quality-is-important",
};

const MEDIUM_HOST = "blog.open-metadata.org";

// Medium post ids are 10-12 hex characters (some 11).
const MEDIUM_POST_PATH = /^\/([a-z0-9-]+)-[0-9a-f]{10,12}\/?$/;

// The /blog path for a Medium URL's path: its post, or the blog home for anything else
// (the publication home, /followers, /tagged/..., /about).
const mediumPathToBlogPath = (pathname) => {
  const slug = pathname.match(MEDIUM_POST_PATH)?.[1];
  return slug ? `/blog/${MEDIUM_SLUG_ALIASES[slug] ?? slug}` : "/blog";
};

module.exports = { MEDIUM_HOST, MEDIUM_SLUG_ALIASES, mediumPathToBlogPath };
