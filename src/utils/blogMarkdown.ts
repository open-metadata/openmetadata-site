import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { SKIP, visit } from "unist-util-visit";

// Ported from the Collate site's utils/markdown.js + renderMarkdownToHtml.js.

export const generateSlug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/(^-+)|(-+$)/g, "")
    .trim();

const youTubeIframe = (id: string) =>
  `<div style="position:relative;width:100%;padding-bottom:56.25%;margin:20px 0"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" frameborder="0" allowfullscreen></iframe></div>`;

export const preprocessMarkdown = (markdown: string): string => {
  let out = markdown.replace(/!\[([^\]]*)\]\(data:image\/[^;]+;base64,[^)]+\)/g, "");
  // Hashnode image format: ![](url align="center") -> ![](url)
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\s+align="[^"]*"\)/g, "![$1]($2)");
  // Hashnode %[url] embeds: YouTube becomes a player; any other provider (X, CodePen,
  // Loom, ...) becomes a plain link rather than leaking the literal %[...] text.
  out = out.replace(/%\[(https?:\/\/[^\]\s]+)\]/g, (_m, url: string) => {
    const id = youTubeId(url);
    return id ? youTubeIframe(id) : `<${url}>`;
  });
  return out;
};

// watch?v=, youtu.be/, embed/, shorts/ and live/ URLs (IDs are 11 characters).
const youTubeId = (url: string): string | null =>
  url.match(
    /^https?:\/\/(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
  )?.[1] ?? null;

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
  const seen = new Map<string, number>();
  const uniqueId = (base: string) => {
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n === 0 ? base : `${base}-${n}`;
  };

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
      .use(remarkHtml, { sanitize: false })
      .processSync(preprocessMarkdown(markdown))
  );
  return { html, toc };
};
