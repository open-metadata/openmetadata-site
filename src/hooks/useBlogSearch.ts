import { useEffect, useRef, useState } from "react";
import Router, { useRouter } from "next/router";
import { BLOG_SEARCH_MIN_LENGTH, HASHNODE_MAX_PAGE_SIZE } from "@/constants/blog.constants";
import { HashnodePostNode } from "@/lib/hashnode";

const DEBOUNCE_MS = 300;

const relevance = (post: HashnodePostNode, term: string) => {
  if (post.title.toLowerCase().includes(term)) return 0;
  if (post.brief?.toLowerCase().includes(term)) return 1;
  return 2;
};

const MAX_SEARCH_PAGES = 10;

const fetchAllMatches = async (query: string): Promise<HashnodePostNode[]> => {
  const matches: HashnodePostNode[] = [];
  let after: string | null = null;

  for (let page = 0; page < MAX_SEARCH_PAGES; page++) {
    const response: Response = await fetch("/api/blog/searchPosts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variables: { query, first: HASHNODE_MAX_PAGE_SIZE, after },
      }),
    });
    // Before parsing: an error body may not be JSON (e.g. a platform 504 page).
    if (!response.ok) throw new Error(`Search request failed: ${response.status}`);
    const json: {
      data?: {
        searchPostsOfPublication?: {
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          edges: { node: HashnodePostNode }[];
        };
      };
    } = await response.json();
    const connection = json.data?.searchPostsOfPublication;
    if (!connection) throw new Error("Invalid search response");

    matches.push(...connection.edges.map((edge) => edge.node));
    if (!connection.pageInfo.hasNextPage) break;
    after = connection.pageInfo.endCursor;
  }

  return matches;
};

const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_CACHE_MAX_ENTRIES = 20;
const searchCache = new Map<string, { promise: Promise<HashnodePostNode[]>; expiresAt: number }>();

const getCachedSearch = (query: string) => {
  const hit = searchCache.get(query.toLowerCase());
  return hit && hit.expiresAt > Date.now() ? hit : null;
};

const getMatches = (query: string) => {
  const cached = getCachedSearch(query);
  if (cached) return cached.promise;

  const key = query.toLowerCase();
  const promise = fetchAllMatches(query).catch((err) => {
    searchCache.delete(key);
    throw err;
  });
  searchCache.set(key, {
    promise,
    expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
  });
  if (searchCache.size > SEARCH_CACHE_MAX_ENTRIES) {
    searchCache.delete(searchCache.keys().next().value!);
  }
  return promise;
};

export const useBlogSearch = ({
  seriesSlug = null,
  tagSlug = null,
}: { seriesSlug?: string | null; tagSlug?: string | null } = {}) => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<HashnodePostNode[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const query = searchTerm.trim();
  const isActive = query.length >= BLOG_SEARCH_MIN_LENGTH;

  // The URL's q is the source of truth after any navigation, including ones that
  // reuse this component (tag A -> tag B, back/forward). Typing doesn't trigger
  // this (it changes `query`, not the URL), and the URL sync below writes the same
  // value back, so the two never fight.
  const urlQuery = typeof router.query.q === "string" ? router.query.q : "";
  const path = router.asPath.split(/[?#]/)[0];
  // Every q the URL sync below has written whose URL update hasn't landed yet. When
  // one lands the reader may already have typed more (and a newer write may be on
  // its way); it's our own echo, so it must not reset the box. Writes that never
  // land are removed when their replace() resolves without navigating.
  const pendingWrites = useRef(new Set<string>());
  // Box contents when the current (non-shallow) navigation started. If the reader
  // typed while it loaded, the box is newer than the q frozen into the link they
  // clicked: keep it (the URL sync writes it once the page lands).
  const queryRef = useRef(query);
  queryRef.current = query;
  const queryAtNavStart = useRef<string | null>(null);
  useEffect(() => {
    if (!router.isReady) return;
    if (pendingWrites.current.delete(urlQuery)) return;
    const editedDuringNav = queryAtNavStart.current !== null && queryAtNavStart.current !== query;
    queryAtNavStart.current = null;
    if (editedDuringNav) return;
    if (urlQuery.trim() !== query) setSearchTerm(urlQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, urlQuery, path]);

  const isNavigating = useRef(false);

  useEffect(() => {
    const handleStart = (_url: string, { shallow }: { shallow: boolean }) => {
      if (shallow) return;
      isNavigating.current = true;
      queryAtNavStart.current = queryRef.current;
    };
    const handleDone = () => {
      isNavigating.current = false;
    };
    const handleError = () => {
      isNavigating.current = false;
      queryAtNavStart.current = null;
    };

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleDone);
    router.events.on("routeChangeError", handleError);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleDone);
      router.events.off("routeChangeError", handleError);
    };
  }, [router.events]);

  useEffect(() => {
    if (!router.isReady || (router.query.q || "") === query) return;

    const timer = setTimeout(() => {
      if (isNavigating.current) return;

      // Read the route when the timer fires, not from the render that scheduled it:
      // a navigation that finished in between would otherwise be undone by
      // replacing the URL with the old route's params.
      const { q: current, ...rest } = Router.query;
      if ((current || "") === query) return;
      const written = query;
      pendingWrites.current.add(written);
      const forget = () => pendingWrites.current.delete(written);
      Router.replace(
        {
          pathname: Router.pathname,
          query: written ? { ...rest, q: written } : rest,
        },
        undefined,
        { shallow: true, scroll: false }
      )
        // false/rejected: superseded or failed, so this echo will never arrive.
        .then((navigated) => {
          if (!navigated) forget();
        })
        .catch(forget);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // `path`: after a navigation lands, write text typed while it was loading
    // (skipped then because of isNavigating).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, router.isReady, path]);

  useEffect(() => {
    if (!isActive) {
      setResults([]);
      setIsSearching(false);
      setError(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    setError(false);
    // A retry re-runs this effect (failed searches aren't cached; see getMatches).

    const timer = setTimeout(
      async () => {
        try {
          const matches = await getMatches(query);
          if (cancelled) return;

          // Posts without a cover are included: cards show a placeholder for them.
          const posts = matches
            .filter((post) => !seriesSlug || post.series?.slug === seriesSlug)
            .filter((post) => !tagSlug || post.tags?.some((tag) => tag.slug === tagSlug));
          const term = query.toLowerCase();
          posts.sort((a, b) => relevance(a, term) - relevance(b, term));

          if (!cancelled) setResults(posts);
        } catch (err) {
          console.error("Error searching posts:", err);
          // Shown as "search unavailable", not as zero matches.
          if (!cancelled) {
            setResults([]);
            setError(true);
          }
        } finally {
          if (!cancelled) setIsSearching(false);
        }
      },
      getCachedSearch(query) ? 0 : DEBOUNCE_MS
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isActive, seriesSlug, tagSlug, attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return { searchTerm, setSearchTerm, query, isActive, isSearching, error, retry, results };
};
