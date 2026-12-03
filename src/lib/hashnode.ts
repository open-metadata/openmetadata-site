import { PHASE_PRODUCTION_BUILD } from "next/constants";
import {
  BLOG_FEATURED_SLUGS,
  BLOG_TAG_LABEL_OVERRIDES,
  HASHNODE_API_URL,
  HASHNODE_FEATURED_POSTS_QUERY,
  HASHNODE_MAX_PAGE_SIZE,
  HASHNODE_POST_CURSOR_QUERY,
  HASHNODE_POST_QUERY,
  HASHNODE_POST_TAGS_QUERY,
  POST_COUNT_PER_PAGE,
  HASHNODE_POST_BY_TAG_QUERY,
  HASHNODE_POST_DETAILS_QUERY,
  HASHNODE_SERIES_LIST,
  HASHNODE_SERIES_POSTS_QUERY,
  HASHNODE_SERIES_QUERY,
} from "@/constants/blog.constants";

export interface HashnodeCover {
  url: string;
}

export interface HashnodeSeries {
  id?: string;
  name: string;
  slug?: string;
}

export interface HashnodeTag {
  name?: string;
  slug: string;
}

export interface HashnodePostNode {
  id: string;
  title: string;
  brief?: string;
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
  url?: string;
  coverImage?: HashnodeCover | null;
  series?: HashnodeSeries | null;
  tags?: HashnodeTag[];
  reactionCount?: number;
  replyCount?: number;
}

export interface FeaturedItem {
  id: string;
  href: string;
  image: string;
  title: string;
  tag: string | null;
  cta: string;
}

export interface BlogTag {
  slug: string;
  name: string;
  count: number;
}

export interface SeriesNode {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPostDetails {
  id: string;
  title: string;
  slug: string;
  publishedAt: string;
  readTimeInMinutes: number | null;
  coverImage: string | null;
  brief: string | null;
  markdown: string;
  contentHtml?: string;
  author: { name: string; profilePicture: string | null } | null;
  tags: { name: string; slug: string }[];
  seo: { title: string | null; description: string | null } | null;
  series: { name: string; slug: string } | null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const fetchWithRetry = async (url: string, options: RequestInit, retries = 3): Promise<any> => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    let retryable = true;
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        // A 4xx is a bad query or input (Hashnode answers invalid GraphQL with 400):
        // retrying can't fix it. 429 and 5xx (incl. Cloudflare 52x) can be transient.
        retryable = response.status >= 500 || response.status === 429;
        throw new Error(`Hashnode API error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      if (!retryable || attempt === retries) throw error;
      await sleep(300 * attempt);
    }
  }
};

// A 200 from Hashnode can still carry GraphQL `errors` and no data. Treat that as a
// failure (throw) so callers don't mistake it for "not found" or "no posts".
export const publicationOf = (res: any) => {
  const publication = res?.data?.publication;
  if (!publication || res?.errors?.length) {
    throw new Error(`Hashnode returned an error: ${JSON.stringify(res?.errors ?? res)}`);
  }
  return publication;
};

// For getStaticProps catch blocks. At runtime, throwing makes Next keep serving the
// last good cached page (and retry on a later request) instead of replacing it with a
// 404 during a Hashnode outage. At build time there is no cached page to keep, so the
// caller falls back to a short-lived 404 rather than failing the whole deploy.
export const rethrowUnlessBuilding = (error: unknown) => {
  if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
};

const defaultHeaders = {
  "Content-Type": "application/json",
  Accept: "application/json",
  "User-Agent": "openmetadata-site-blog/1.0",
};

export const getPosts = async (query: string, variables: Record<string, unknown> = {}) =>
  fetchWithRetry(HASHNODE_API_URL, {
    method: "POST",
    cache: "no-store",
    headers: defaultHeaders,
    body: JSON.stringify({ query, variables }),
  });

export const getPostDetails = async (query: string, variables: Record<string, unknown> = {}) => {
  const url = `${HASHNODE_API_URL}?_t=${Date.now()}`;
  return fetchWithRetry(url, {
    method: "POST",
    cache: "no-store",
    headers: defaultHeaders,
    body: JSON.stringify({ query, variables }),
  });
};

export const getSeriesList = async (query: string, variables: Record<string, unknown> = {}) =>
  fetchWithRetry(HASHNODE_API_URL, {
    method: "POST",
    cache: "no-store",
    headers: defaultHeaders,
    body: JSON.stringify({ query, variables }),
  });

export const getSeriesPosts = async (query: string, variables: Record<string, unknown> = {}) =>
  fetchWithRetry(HASHNODE_API_URL, {
    method: "POST",
    cache: "no-store",
    headers: defaultHeaders,
    body: JSON.stringify({ query, variables }),
  });

export const tagSlugToLabel = (slug: string): string => {
  if (!slug) return "";
  if (BLOG_TAG_LABEL_OVERRIDES[slug]) return BLOG_TAG_LABEL_OVERRIDES[slug];
  return slug
    .split("-")
    .map(
      (word) =>
        BLOG_TAG_LABEL_OVERRIDES[word] || word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(" ");
};

const toFeaturedItem = (post: {
  id: string;
  slug: string;
  title: string;
  coverImage: { url: string };
  series?: { name?: string } | null;
}): FeaturedItem => ({
  id: post.id,
  href: `/blog/${post.slug}`,
  image: post.coverImage.url,
  title: post.title,
  tag: post.series?.name || null,
  cta: "Read more",
});

// Pinned posts first, then the newest post with a cover that isn't pinned. The main
// grid leaves out `featuredIds` wherever they fall, so nothing shows twice and no
// other post is skipped.
export const getFeaturedBlogPosts = async () => {
  const publication = publicationOf(await getPosts(HASHNODE_FEATURED_POSTS_QUERY(), {}));

  const pinned = BLOG_FEATURED_SLUGS.map((_, i) => publication[`pinned${i}`])
    .filter(Boolean)
    .filter((post: any) => post.coverImage?.url);
  const pinnedIds = new Set(pinned.map((post: any) => post.id));

  const latest = (publication.posts?.edges || [])
    .map((edge: any) => edge.node)
    .find((node: any) => !pinnedIds.has(node.id) && node.coverImage?.url);

  const posts = latest ? [...pinned, latest] : pinned;

  return {
    featuredPosts: posts.map(toFeaturedItem),
    featuredIds: posts.map((post: any) => post.id as string),
  };
};

export const postsConnection = (res: any) => {
  const conn = publicationOf(res).posts;
  if (!conn) throw new Error("Hashnode returned no posts connection");
  return conn;
};

// One page of the main grid (all posts minus `excludeIds`, the featured ones).
// Hashnode has no offset: earlier pages are walked with an id-only query, and full
// post data is fetched only for the stretch that holds the requested page (pages
// 1–6 need a single request). `total` is the grid's post count.
export const getPostsPage = async (page: number, excludeIds: string[]) => {
  const excluded = new Set(excludeIds);
  let toSkip = (page - 1) * POST_COUNT_PER_PAGE;
  let after: string | null = null;
  let totalDocuments = 0;
  const posts: HashnodePostNode[] = [];

  for (;;) {
    // Enough for the rest of the skip, the page, and any featured posts in between.
    const need = toSkip + POST_COUNT_PER_PAGE + excluded.size;
    const full = need <= HASHNODE_MAX_PAGE_SIZE;
    const conn = postsConnection(
      await getPosts(full ? HASHNODE_POST_QUERY() : HASHNODE_POST_CURSOR_QUERY(), {
        first: Math.min(need, HASHNODE_MAX_PAGE_SIZE),
        after,
      })
    );
    totalDocuments = conn.totalDocuments ?? 0;

    const edges: { cursor: string; node: HashnodePostNode }[] = conn.edges || [];
    let i = 0;
    for (; i < edges.length && posts.length < POST_COUNT_PER_PAGE; i++) {
      // Id-only batch: stop where the page starts and fetch it in full from there.
      if (!full && toSkip === 0) break;
      after = edges[i].cursor;
      if (excluded.has(edges[i].node.id)) continue;
      if (toSkip > 0) toSkip--;
      else posts.push(edges[i].node);
    }

    const exhausted = i === edges.length && !conn.pageInfo?.hasNextPage;
    if (posts.length === POST_COUNT_PER_PAGE || exhausted || edges.length === 0) break;
  }

  return { posts, total: Math.max(totalDocuments - excluded.size, 0) };
};

const TAG_CACHE_TTL_MS = 5 * 60 * 1000;
let tagCache: { tags: BlogTag[]; expiresAt: number } | null = null;

export const getBlogTags = async (): Promise<BlogTag[]> => {
  if (tagCache && tagCache.expiresAt > Date.now()) return tagCache.tags;

  const counts: Record<string, number> = {};
  let after: string | null = null;

  do {
    const res = await getPosts(HASHNODE_POST_TAGS_QUERY(), {
      first: HASHNODE_MAX_PAGE_SIZE,
      after,
    });
    const posts = postsConnection(res);

    posts.edges.forEach((edge: any) =>
      edge.node.tags?.forEach(({ slug }: { slug: string }) => {
        counts[slug] = (counts[slug] || 0) + 1;
      })
    );
    after = posts.pageInfo.hasNextPage ? posts.pageInfo.endCursor : null;
  } while (after);

  const tags = Object.entries(counts)
    .map(([slug, count]) => ({ slug, name: tagSlugToLabel(slug), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  tagCache = { tags, expiresAt: Date.now() + TAG_CACHE_TTL_MS };
  return tags;
};

// Page number from a /page/[page] route: digits only, no leading zero. parseInt
// alone accepts "2abc" or "02", which would be cached as duplicates of page 2.
// NaN for anything else (callers return a 404).
export const parsePageParam = (value: unknown): number =>
  typeof value === "string" && /^[1-9]\d*$/.test(value) ? Number(value) : NaN;

type PostsConnection = {
  totalDocuments?: number;
  pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
  edges?: { node: HashnodePostNode }[];
};

// One page of a tag's or series' posts, for server rendering page N. Earlier pages
// are skipped up to `maxPageSize` posts per request.
const getConnectionPage = async (
  fetchConnection: (first: number, after: string | null) => Promise<PostsConnection>,
  page: number,
  maxPageSize = HASHNODE_MAX_PAGE_SIZE
) => {
  let after: string | null = null;
  let skip = (page - 1) * POST_COUNT_PER_PAGE;

  // `skip > 0` guarantees progress (first >= 1) even if a page were larger than
  // maxPageSize; the final request is clamped for the same case.
  while (skip > 0 && skip + POST_COUNT_PER_PAGE > maxPageSize) {
    const first = Math.min(skip, maxPageSize);
    const conn = await fetchConnection(first, after);
    if (!conn.pageInfo?.hasNextPage) return { posts: [], total: conn.totalDocuments ?? 0 };
    after = conn.pageInfo.endCursor ?? null;
    skip -= first;
  }

  const conn = await fetchConnection(Math.min(skip + POST_COUNT_PER_PAGE, maxPageSize), after);
  return {
    posts: (conn.edges || []).slice(skip).map((edge) => edge.node),
    total: conn.totalDocuments ?? 0,
  };
};

export const getTagPostsPage = (tagSlug: string, page: number) =>
  getConnectionPage(
    async (first, after) =>
      postsConnection(
        await getPosts(HASHNODE_POST_BY_TAG_QUERY(), { tagSlugs: [tagSlug], first, after })
      ),
    page
  );

// Empty when the series doesn't exist (callers check that with getSeriesBySlug).
// Batches of 20, as for seriesList: a precaution, since the publication has no series
// yet to confirm the limit against (posts and search were checked and accept 50).
export const getSeriesPostsPage = (seriesSlug: string, page: number) =>
  getConnectionPage(
    async (first, after) =>
      publicationOf(
        await getSeriesPosts(HASHNODE_SERIES_POSTS_QUERY(), { seriesSlug, first, after })
      ).series?.posts ?? {},
    page,
    SERIES_PAGE_SIZE
  );

// Hashnode caps seriesList at 20 per request; page through so none are dropped.
const SERIES_PAGE_SIZE = 20;

const getAllSeries = async (): Promise<SeriesNode[]> => {
  const series: SeriesNode[] = [];
  let after: string | null = null;
  do {
    const res = await getSeriesList(HASHNODE_SERIES_LIST(), { first: SERIES_PAGE_SIZE, after });
    const conn = publicationOf(res).seriesList;
    series.push(...(conn?.edges || []).map((edge: any) => edge.node as SeriesNode));
    after = conn?.pageInfo?.hasNextPage ? conn.pageInfo.endCursor : null;
  } while (after);
  return series;
};

// null only when Hashnode says the series doesn't exist; errors throw.
export const getSeriesBySlug = async (slug: string): Promise<SeriesNode | null> => {
  const res = await getSeriesList(HASHNODE_SERIES_QUERY(), { slug });
  return publicationOf(res).series ?? null;
};

export const getBlogFilters = async () => {
  const [initialSeries, blogTags] = await Promise.all([
    getAllSeries()
      .catch((error) => {
        console.error("Error fetching blog series:", error);
        return [] as SeriesNode[];
      }),
    getBlogTags().catch((error) => {
      console.error("Error fetching blog tags:", error);
      return [] as BlogTag[];
    }),
  ]);
  return { initialSeries, blogTags };
};

// Hashnode accounts that publish posts on the team's behalf (usernames), not writers.
const PUBLISHING_ACCOUNTS = new Set(["ercule-team"]);

// null only when Hashnode says the post doesn't exist; errors throw.
export const getPostBySlug = async (slug: string): Promise<BlogPostDetails | null> => {
  // The slug comes from the URL, so it goes in as a variable, never into the query text.
  const res = await getPostDetails(HASHNODE_POST_DETAILS_QUERY(), { slug });
  const post = publicationOf(res).post;
  if (!post) return null;
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    publishedAt: post.publishedAt,
    readTimeInMinutes: post.readTimeInMinutes ?? null,
    coverImage: post.coverImage?.url ?? null,
    brief: post.brief ?? null,
    markdown: post.content?.markdown ?? "",
    // The publishing account isn't a person: credit those posts to OpenMetadata (author null).
    author:
      post.author && !PUBLISHING_ACCOUNTS.has(post.author.username)
        ? { name: post.author.name, profilePicture: post.author.profilePicture ?? null }
        : null,
    tags: post.tags || [],
    seo: post.seo ? { title: post.seo.title ?? null, description: post.seo.description ?? null } : null,
    series: post.series ? { name: post.series.name, slug: post.series.slug } : null,
  };
};
