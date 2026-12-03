import type { NextApiRequest, NextApiResponse } from "next";
import * as cheerio from "cheerio";
import TurndownService from "turndown";

// Only allow path segments that contain safe URL characters (no protocol), and no
// "." or ".." segments.
const SAFE_SEGMENT = /^[a-zA-Z0-9._~%-]+$/;
const DOT_SEGMENT = /^\.+$/;

// Building a page's markdown fetches and converts the whole HTML page, so Netlify's CDN
// keeps the result: an hour fresh, then served stale for up to a day while it rebuilds
// in the background. Not-found answers are kept briefly, errors not at all. Browsers
// always check with the CDN, and every deploy clears it.
const CDN_CACHE_PAGE = "public, durable, s-maxage=3600, stale-while-revalidate=86400";
const CDN_CACHE_NOT_FOUND = "public, durable, s-maxage=300";

const cacheFor = (res: NextApiResponse, cdnCacheControl: string) =>
  res
    .setHeader("Cache-Control", "public, max-age=0, must-revalidate")
    .setHeader("Netlify-CDN-Cache-Control", cdnCacheControl);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const rawSlug = (req.query.slug as string[] | undefined) ?? [];

  const cleanSlug = rawSlug.map((s) =>
    s.endsWith(".md") ? s.slice(0, -3) : s
  );

  if (cleanSlug.some((s) => !SAFE_SEGMENT.test(s) || DOT_SEGMENT.test(s))) {
    res
      .status(400)
      .setHeader("Content-Type", "text/plain; charset=utf-8")
      .send("Invalid path");
    return;
  }

  const isIndex =
    cleanSlug.length === 1 && cleanSlug[0] === "index";

  // Each segment is encoded, so the request can only supply path segments after the
  // fixed host, never a "/", "?", "#", "@" or anything else that changes the URL's shape.
  const pagePath =
    cleanSlug.length === 0 || isIndex ? "" : cleanSlug.map(encodeURIComponent).join("/");

  const fetchUrl = new URL(`https://open-metadata.org/${pagePath}`);

  try {
    // Don't follow redirects: a redirected page's markdown belongs at its new URL, and a
    // redirect off the site (e.g. /cve-list to GitHub) must not serve that page as ours.
    const response = await fetch(fetchUrl.href, { redirect: "manual" });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      const target = location ? new URL(location, fetchUrl) : null;
      if (target && target.origin === fetchUrl.origin) {
        const targetPath = target.pathname.replace(/\/$/, "");
        cacheFor(res, CDN_CACHE_PAGE);
        res.redirect(301, `${targetPath || "/index"}.md`);
        return;
      }
      cacheFor(res, CDN_CACHE_NOT_FOUND)
        .status(404)
        .setHeader("Content-Type", "text/plain; charset=utf-8")
        .send("Page not found");
      return;
    }

    if (response.status === 404 || response.status === 410) {
      cacheFor(res, CDN_CACHE_NOT_FOUND)
        .status(404)
        .setHeader("Content-Type", "text/plain; charset=utf-8")
        .send("Page not found");
      return;
    }

    // Any other failure of the page itself is passed on uncached, not as "not found".
    if (!response.ok) {
      res
        .status(502)
        .setHeader("Content-Type", "text/plain; charset=utf-8")
        .send("Page unavailable");
      return;
    }

    const html = await response.text();

    if (!html) {
      res
        .status(500)
        .setHeader("Content-Type", "text/plain; charset=utf-8")
        .send("Empty HTML response");
      return;
    }

    const $ = cheerio.load(html);

    // The markdown is a copy of the HTML page, so it points search engines at the same
    // canonical URL and is kept out of the index whenever the page is.
    const canonical = $('link[rel="canonical"]').attr("href");
    const noindex = /noindex/i.test($('meta[name="robots"]').attr("content") ?? "");

    $(
      [
        "nav",
        "footer",
        "aside",
        "script",
        "style",
        "noscript",
        "iframe",
      ].join(",")
    ).remove();

    $(
      [
        ".sidebar",
        ".navbar",
        ".footer",
        ".cookie-modal",
        ".announcement-banner",
        ".table-of-contents",
        ".toc",
        ".summit-bg",
        ".nav-strip",
      ].join(",")
    ).remove();

    // Remove YouTube article elements before selecting content
    // (react-lite-youtube-embed renders <article class="yt-lite"> which would
    //  match $("article") and return only the play button — empty markdown)
    $("article.yt-lite").remove();

    const content = $("body").html();

    if (!content) {
      res
        .status(500)
        .setHeader("Content-Type", "text/plain; charset=utf-8")
        .send("No content found");
      return;
    }

    const turndownService = new TurndownService({
      headingStyle: "atx",
      codeBlockStyle: "fenced",
      bulletListMarker: "-",
    });

    turndownService.addRule("pre", {
      filter: ["pre"],
      replacement: function (content) {
        return `\n\`\`\`\n${content}\n\`\`\`\n`;
      },
    });

    turndownService.addRule("links", {
      filter: "a",
      replacement: function (content, node) {
        const href = (node as HTMLAnchorElement).getAttribute("href");
        if (!href) return content;
        return `[${content}](${href})`;
      },
    });

    const markdown = turndownService.turndown(content);

    cacheFor(res, CDN_CACHE_PAGE)
      .status(200)
      .setHeader("Content-Type", "text/markdown; charset=utf-8")
      .setHeader("X-Robots-Tag", noindex ? "noindex" : "index, follow");
    if (canonical) res.setHeader("Link", `<${canonical}>; rel="canonical"`);
    res.send(markdown);
  } catch (error) {
    console.error("Markdown generation error:", error);
    res
      .status(500)
      .setHeader("Content-Type", "text/plain; charset=utf-8")
      .send("Error generating markdown");
  }
}
