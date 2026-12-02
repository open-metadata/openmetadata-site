import { useEffect, useState } from "react";
import ParamLink from "@/components/ParamLink";
import BlogCard from "@/components/blog/BlogCard";
import { HashnodePostNode } from "@/lib/hashnode";

const COUNT = 3;

// One more than shown, so there are still enough once the current post is removed.
const fetchPosts = async (query: "posts" | "seriesPosts", variables: Record<string, unknown>) => {
  const response = await fetch(`/api/blog/${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ variables: { after: null, first: COUNT + 1, ...variables } }),
  });
  if (!response.ok) throw new Error(`Keep reading: ${response.status}`);
  const { data } = await response.json();
  const conn = query === "seriesPosts" ? data?.publication?.series?.posts : data?.publication?.posts;
  return (conn?.edges || []).map((edge: { node: HashnodePostNode }) => edge.node) as HashnodePostNode[];
};

const KeepReading = ({ series, slug }: { series: string | null; slug: string }) => {
  const [data, setData] = useState<HashnodePostNode[]>([]);

  useEffect(() => {
    // Set when the reader moves to another post: a slower response for the previous
    // post must not replace this one's list (it could even include this post).
    let cancelled = false;
    setData([]);

    const load = async () => {
      try {
        const others = (posts: HashnodePostNode[]) => posts.filter((post) => post.slug !== slug);
        // Same series first; topped up with the latest posts when the series is short
        // (a one-post series would otherwise show nothing).
        let picks = series ? others(await fetchPosts("seriesPosts", { seriesSlug: series })) : [];
        if (picks.length < COUNT) {
          const picked = new Set(picks.map((post) => post.id));
          const latest = others(await fetchPosts("posts", {}));
          picks = [...picks, ...latest.filter((post) => !picked.has(post.id))];
        }
        if (!cancelled) setData(picks.slice(0, COUNT));
      } catch (error) {
        console.error("Error fetching keep reading posts:", error);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [series, slug]);

  if (!data.length) return null;

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 xl:px-16 py-16 overflow-hidden">
      <div className="flex justify-between items-center">
        <h2 className="text-black text-4xl tracking-[-0.03em]">Keep Reading</h2>
        <ParamLink href="/blog" className="text-[#7147E8] underline">
          View All
        </ParamLink>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-4">
        {data.map((post) => (
          <BlogCard post={post} key={post.id} />
        ))}
      </div>
    </div>
  );
};

export default KeepReading;
