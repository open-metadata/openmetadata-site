// Query params a link carries over from the current URL (UTM tags etc.), so
// attribution survives navigation. `q` (the blog search term) is not carried:
// it would follow the reader onto every link once they search. Blog links that
// should keep the search add `q` to their own href.
const carriedParams = (currentSearch: string) => {
  const params = new URLSearchParams(currentSearch);
  params.delete("q");
  return params;
};

// Params already in `href` win, so an href with its own query never gets a second "?".
export const mergeParams = (href: string, currentSearch: string) => {
  if (!currentSearch) return href;
  const hashAt = href.indexOf("#");
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  const [path, query = ""] = (hashAt === -1 ? href : href.slice(0, hashAt)).split("?");
  const params = carriedParams(currentSearch);
  new URLSearchParams(query).forEach((value, key) => params.set(key, value));
  const merged = params.toString();
  return `${path}${merged ? `?${merged}` : ""}${hash}`;
};

// For router.push targets, which ParamLink doesn't cover. Browser only.
export const withCurrentParams = (href: string) =>
  typeof window === "undefined" ? href : mergeParams(href, window.location.search);
