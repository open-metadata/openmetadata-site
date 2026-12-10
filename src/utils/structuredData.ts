import type { PageMetadata } from "@/constants/pageMetadata";

// Builds the schema.org JSON-LD @graph that _app.tsx renders on every indexed page.
// Each page's data comes from its PageMetadata, the same entry that sets its title and description.

export const SITE_URL = "https://open-metadata.org";
export const DEFAULT_IMAGE = "/assets/favicon.png";

export const absoluteUrl = (pathOrUrl: string) =>
  pathOrUrl.startsWith("http") ? pathOrUrl : `${SITE_URL}${pathOrUrl}`;

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "OpenMetadata",
  url: SITE_URL,
  logo: absoluteUrl(DEFAULT_IMAGE),
  sameAs: [
    "https://github.com/open-metadata/OpenMetadata",
    "https://www.linkedin.com/company/openmetadata/",
    "https://twitter.com/open_metadata",
    "https://www.youtube.com/@OpenMetadataChannel",
    "https://www.meetup.com/openmetadata-meetup-group/",
  ],
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "OpenMetadata",
  url: SITE_URL,
  publisher: { "@id": ORGANIZATION_ID },
};

const softwareApplication = (description: string) => ({
  "@type": "SoftwareApplication",
  name: "OpenMetadata",
  description,
  url: SITE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Linux, macOS, Windows (Docker, Kubernetes)",
  license: "https://www.apache.org/licenses/LICENSE-2.0",
  downloadUrl: "https://github.com/open-metadata/OpenMetadata/releases",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": ORGANIZATION_ID },
});

// Section crumbs between Home and the page itself. Paths not matched sit directly under Home.
const SECTIONS = [
  { prefix: "/case-study/", name: "Case Studies", path: "/case-studies" },
  { prefix: "/learning-center/", name: "Learning Center", path: "/learning-center" },
  { prefix: "/blog/", name: "Blog", path: "/blog" },
];

// "Metadata Search: ... | OpenMetadata Learning Center" -> "Metadata Search: ..."
const stripSuffix = (title: string) => title.replace(/\s+\|\s+[^|]*$/, "");

const breadcrumbList = (path: string, name: string) => {
  const crumbs = [{ name: "Home", path: "/" }];
  const section = SECTIONS.find((s) => path.startsWith(s.prefix));
  if (section) crumbs.push(section);
  // Learning center filter pages share the section's name; end the trail at the section.
  if (!section || section.name !== name) crumbs.push({ name, path });
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
};

const article = (path: string, title: string, meta: PageMetadata) => ({
  "@type": "Article",
  mainEntityOfPage: absoluteUrl(path),
  headline: stripSuffix(title),
  ...(meta.description && { description: meta.description }),
  ...(meta.image && { image: absoluteUrl(meta.image) }),
  ...(meta.datePublished && { datePublished: meta.datePublished }),
  author: { "@id": ORGANIZATION_ID },
  publisher: { "@id": ORGANIZATION_ID },
  isPartOf: { "@id": WEBSITE_ID },
});

const faqPage = (path: string, faq: NonNullable<PageMetadata["faq"]>) => ({
  "@type": "FAQPage",
  "@id": `${absoluteUrl(path)}#faq`,
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

export const buildStructuredData = ({
  path,
  title,
  description,
  meta,
}: {
  path: string;
  title: string;
  description: string;
  meta?: PageMetadata;
}) => {
  if (meta?.noindex) return null;
  const isHome = !path || path === "/";
  const graph: object[] = [organization, website];
  if (isHome) {
    graph.push(softwareApplication(description));
  } else {
    graph.push(breadcrumbList(path, meta?.breadcrumb ?? stripSuffix(title)));
    if (meta?.schemaType === "Article") graph.push(article(path, title, meta));
    if (meta?.faq?.length) graph.push(faqPage(path, meta.faq));
  }
  return { "@context": "https://schema.org", "@graph": graph };
};
