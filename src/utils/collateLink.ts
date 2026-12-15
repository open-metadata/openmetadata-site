const COLLATE_UTM = {
  utm_source: "omd",
  utm_medium: "omd-internal",
  utm_campaign: "omd-to-clt",
} as const;

export const COLLATE_WELCOME_URL = "https://www.getcollate.io/welcome";

/**
 * Tag a link to a Collate property so getcollate.io and HubSpot can tell which
 * OpenMetadata placement sent the visit. `placement` becomes utm_content and
 * follows <surface>.<page>.<slot>, e.g. "om.home.banner" or "lc.metadata-search.endnote".
 * Existing query params and hashes on `href` are kept.
 */
export const collateUrl = (href: string, placement: string): string => {
  const url = new URL(href);
  Object.entries(COLLATE_UTM).forEach(([key, value]) =>
    url.searchParams.set(key, value)
  );
  url.searchParams.set("utm_content", placement);
  return url.toString();
};
