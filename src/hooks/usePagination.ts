import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  BLOG_LIST_TOP_ID,
  BLOG_POSTS_GRID_ID,
  POST_COUNT_PER_PAGE,
} from "@/constants/blog.constants";
import { HashnodePostNode } from "@/lib/hashnode";
import { withCurrentParams } from "@/utils/queryParams";

// Module-level because a page change can swap the page component (/blog ->
// /blog/page/2), so a ref would reset mid-navigation.
let navToken = 0;

// Every listing page (/blog, tag and series pages, and their /page/N) is rendered
// on the server with its own posts, so `currentPage`, `posts` and `totalPosts` come
// straight from page props and a page change is a route change. This hook covers the
// wait in between: the clicked page number and a loader show at once, and the list
// scrolls into view.
export const usePagination = (
  currentPage: number,
  posts: HashnodePostNode[],
  totalPosts: number
) => {
  const router = useRouter();
  // Page the user just clicked, shown (title, pagination) before the route change
  // finishes, which can take seconds on a page's first visit.
  const [requestedPage, setRequestedPage] = useState<number | null>(null);
  // Keeps the grid's height while its loader shows, so the page doesn't jump.
  const [gridMinHeight, setGridMinHeight] = useState<number | null>(null);

  const endPageChange = () => {
    setRequestedPage(null);
    setGridMinHeight(null);
  };

  // New page props have arrived.
  useEffect(endPageChange, [currentPage, posts]);

  const basePath = () => {
    const { slug, series } = router.query;
    if (router.pathname.startsWith("/blog/tag/") && slug) return `/blog/tag/${slug}`;
    if (router.pathname.startsWith("/blog/series/") && series) return `/blog/series/${series}`;
    return "/blog";
  };

  // `searchQuery`: what's in the search box. Pagination only shows while it's below
  // the search minimum, but it's kept in the URL so the box isn't cleared.
  const handlePageChange = (newPage: number, searchQuery = "") => {
    // Already there (or already on the way): nothing would clear the loader.
    if (newPage === (requestedPage ?? currentPage)) return;

    const path = newPage === 1 ? basePath() : `${basePath()}/page/${newPage}`;
    const href = withCurrentParams(
      searchQuery ? `${path}?q=${encodeURIComponent(searchQuery)}` : path
    );

    // Only the latest click may finish, cancel or re-align: a newer push supersedes
    // this one (resolving it with false) and must keep its loader/requested page.
    const token = ++navToken;
    const isLatest = () => token === navToken;

    setRequestedPage(newPage);
    setGridMinHeight(document.getElementById(BLOG_POSTS_GRID_ID)?.offsetHeight || 0);

    // The heading's scroll-mt clears the fixed navbar.
    const listTop = () =>
      document.getElementById(BLOG_LIST_TOP_ID) ?? document.getElementById(BLOG_POSTS_GRID_ID);

    // Scroll right away (the new route can take seconds on its first visit) so the
    // click gets immediate feedback.
    listTop()?.scrollIntoView({ behavior: "smooth", block: "start" });

    router
      .push(href, undefined, { scroll: false })
      .then((didNavigate) => {
        if (!isLatest()) return;
        // Also covers a route change that reused the same props, where the effect
        // above wouldn't fire. (A no-op if the page component was swapped out.)
        endPageChange();
        if (!didNavigate) return;
        // /blog -> /blog/page/2 swaps the page component and drops the featured
        // section, so the heading can move. Re-align only if it is out of place.
        const el = listTop();
        if (!el) return;
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (Math.abs(el.getBoundingClientRect().top - margin) > 4) {
          el.scrollIntoView({ behavior: "instant", block: "start" });
        }
      })
      .catch(() => {
        if (isLatest()) endPageChange();
      });
  };

  return {
    posts,
    isFetching: gridMinHeight !== null,
    gridMinHeight,
    totalPosts,
    currentPage: requestedPage ?? currentPage,
    totalPages: Math.ceil(totalPosts / POST_COUNT_PER_PAGE),
    handlePageChange,
  };
};
