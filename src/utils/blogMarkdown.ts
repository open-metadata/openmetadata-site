import { defaultSchema } from "hast-util-sanitize";
import type { Schema } from "hast-util-sanitize";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { SKIP, visit } from "unist-util-visit";
import { MEDIUM_HOST, mediumPathToBlogPath } from "@/constants/mediumBlog";

// Ported from the Collate site's utils/markdown.js + renderMarkdownToHtml.js.

export const generateSlug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/(^-+)|(-+$)/g, "")
    .trim();

// Where the code is (fenced, indented and inline), as the markdown parser itself
// sees it, so the text rewrites below never touch a code sample.
const codeRanges = (markdown: string): [number, number][] => {
  const ranges: [number, number][] = [];
  visit(remark().use(remarkGfm).parse(markdown), (node: any) => {
    if (node.type !== "code" && node.type !== "inlineCode") return;
    const { start, end } = node.position ?? {};
    if (start?.offset != null && end?.offset != null) ranges.push([start.offset, end.offset]);
    return SKIP;
  });
  return ranges.sort((a, b) => a[0] - b[0]);
};

// Applies `fn` to the prose only, so code samples (e.g. ones documenting Hashnode's
// own syntax) render exactly as written.
const outsideCode = (markdown: string, fn: (prose: string) => string) => {
  let out = "";
  let last = 0;
  codeRanges(markdown).forEach(([start, end]) => {
    out += fn(markdown.slice(last, start)) + markdown.slice(start, end);
    last = end;
  });
  return out + fn(markdown.slice(last));
};

// Marks links that came from Hashnode %[url] embeds (see the link visitor below).
const EMBED_TITLE = "hashnode-embed";

// Hashnode syntax that isn't markdown has to be rewritten as text, before parsing.
// Everything else is done on the parsed tree.
const preprocessMarkdown = (markdown: string): string =>
  outsideCode(markdown, (prose) =>
    prose
      // ![](url align="center") -> ![](url)
      .replace(/!\[([^\]]*)\]\(([^)]+)\s+align="[^"]*"\)/g, "![$1]($2)")
      // %[url] -> a link tagged as an embed
      .replace(/%\[(https?:\/\/[^\]\s<>]+)\]/g, `[$1](<$1> "${EMBED_TITLE}")`)
  );

// watch?v=, youtu.be/, embed/, shorts/ and live/ URLs (IDs are 11 characters).
const youTubeId = (url: string): string | null =>
  url.match(
    /^https?:\/\/(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
  )?.[1] ?? null;

// 16:9 player. A span (styled as a block) so it is valid inside a paragraph.
const youTubeEmbed = (id: string) => ({
  type: "youtubeEmbed",
  data: {
    hName: "span",
    hProperties: { className: ["block", "relative", "w-full", "pb-[56.25%]", "my-5"] },
  },
  children: [
    {
      type: "youtubeFrame",
      data: {
        hName: "iframe",
        hProperties: {
          src: `https://www.youtube.com/embed/${id}`,
          title: "YouTube video",
          allowFullScreen: true,
          className: ["absolute", "inset-0", "w-full", "h-full", "border-0"],
        },
      },
      children: [],
    },
  ],
});

// Post bodies are inserted into the page as HTML on the main site, so anything a
// Hashnode author writes must not be able to run script there. GitHub's sanitize
// schema, plus: our Tailwind classes on any element (the default only allows a few
// fixed class names on ul/ol/li/code), unprefixed ids (TOC links target heading
// ids), lazy images, and YouTube embed iframes only. Raw HTML in a post is dropped.
const SANITIZE_SCHEMA: Schema = {
  ...defaultSchema,
  clobber: [],
  tagNames: [...(defaultSchema.tagNames ?? []), "iframe"],
  attributes: {
    ...Object.fromEntries(
      Object.entries(defaultSchema.attributes ?? {}).map(([tag, defs]) => [
        tag,
        [...defs.filter((d) => !(Array.isArray(d) && d[0] === "className")), "className"],
      ])
    ),
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "className"],
    img: [...(defaultSchema.attributes?.img ?? []), "loading"],
    iframe: [
      ["src", /^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/],
      "title",
      "allowFullScreen",
      "className",
    ],
  },
};

export interface TocItem {
  title: string;
  id: string;
}

const text = (node: any): string =>
  !node
    ? ""
    : node.type === "text" || node.type === "inlineCode"
      ? node.value
      : node.children
        ? node.children.map(text).join("")
        : "";

// Styles are attached to the markdown tree as data.hProperties, which
// remark-html copies onto the generated HTML elements.
const setProps = (node: any, props: Record<string, unknown>) => {
  node.data = node.data || {};
  node.data.hProperties = { ...node.data.hProperties, ...props };
};

const addClass = (node: any, cls: string) => setProps(node, { className: cls.split(" ") });

// Posts imported from Medium link to each other at blog.open-metadata.org (still the
// Medium site, with Medium's tracking query); point those links at the posts here.
const localBlogUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    return parsed.hostname === MEDIUM_HOST
      ? mediumPathToBlogPath(parsed.pathname) + parsed.hash
      : url;
  } catch {
    return url;
  }
};

// GFM task lists already carry their own classes; leave those alone.
const isTaskItem = (node: any) => typeof node.checked === "boolean";

const STYLES: Record<string, string> = {
  // scroll-mt clears the fixed banner + navbar; the banner wraps to more lines on small screens.
  h2: "text-2xl font-bold mt-8 mb-4 scroll-mt-40 md:scroll-mt-32 text-black",
  h3: "text-xl font-semibold mt-6 mb-3 scroll-mt-40 md:scroll-mt-32 text-black",
  p: "text-lg leading-8 my-4 text-black",
  a: "text-[#7147E8] underline",
  ul: "list-disc pl-6 my-4 space-y-2 text-lg",
  ol: "list-decimal pl-6 my-4 space-y-2 text-lg",
  li: "pl-1",
  th: "border-2 p-3",
  td: "border-2 p-3",
  table: "w-full",
  img: "max-h-[500px] w-auto h-auto block mx-auto rounded-lg my-4",
};

// Collects the h2s into `toc` from the same walk that assigns heading ids, so TOC
// links always match (headings inside code fences are code nodes, never seen here).
const applyStyles = (toc: TocItem[]) => () => (tree: any) => {
  // Every id handed out is reserved, including generated "-N" ones, so "Setup",
  // "Setup", "Setup 1" get setup, setup-1, setup-1-1 (never two of the same).
  const used = new Set<string>();
  const uniqueId = (base: string) => {
    let id = base;
    for (let n = 1; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  };

  // Inline base64 images bloat the page and aren't served by Hashnode's CDN.
  visit(tree, "image", (node: any, index: number | undefined, parent: any) => {
    if (!parent || typeof index !== "number" || !String(node.url).startsWith("data:")) return;
    parent.children.splice(index, 1);
    return index;
  });

  // %[url] embeds: YouTube becomes a player; any other provider (X, CodePen, Loom,
  // ...) stays a plain link.
  visit(tree, "link", (node: any, index: number | undefined, parent: any) => {
    if (node.title !== EMBED_TITLE) return;
    node.title = null;
    const id = youTubeId(node.url);
    if (!id || !parent || typeof index !== "number") return;
    parent.children[index] = youTubeEmbed(id);
    return [SKIP, index + 1];
  });

  visit(tree, (node: any) => {
    switch (node.type) {
      case "heading":
        if (node.depth === 2 || node.depth === 3) {
          const title = text(node).trim();
          const base = generateSlug(title);
          if (base) {
            const id = uniqueId(base);
            setProps(node, { id });
            if (node.depth === 2) toc.push({ title, id });
          }
          addClass(node, STYLES[`h${node.depth}`]);
        }
        break;
      case "paragraph":
        addClass(node, STYLES.p);
        break;
      case "link":
        node.url = localBlogUrl(node.url);
        addClass(node, STYLES.a);
        break;
      case "list":
        if (!node.children.some(isTaskItem)) addClass(node, STYLES[node.ordered ? "ol" : "ul"]);
        break;
      case "listItem":
        if (!isTaskItem(node)) addClass(node, STYLES.li);
        break;
      case "tableCell":
        // th and td share the same classes.
        addClass(node, STYLES.td);
        break;
      case "image":
        addClass(node, STYLES.img);
        setProps(node, { loading: "lazy" });
        break;
    }
  });

  visit(tree, "table", (node: any, index: number | undefined, parent: any) => {
    addClass(node, STYLES.table);
    if (!parent || typeof index !== "number") return;
    // Unknown nodes with data.hName render as that element around their children.
    parent.children[index] = {
      type: "tableWrapper",
      data: { hName: "div", hProperties: { className: ["overflow-x-scroll", "min-w-[320px]"] } },
      children: [node],
    };
    return [SKIP, index + 1];
  });
};

export const renderBlogPost = (markdown: string): { html: string; toc: TocItem[] } => {
  const toc: TocItem[] = [];
  const html = String(
    remark()
      .use(remarkGfm)
      .use(applyStyles(toc))
      .use(remarkHtml, { sanitize: SANITIZE_SCHEMA })
      .processSync(preprocessMarkdown(markdown))
  );
  return { html, toc };
};
