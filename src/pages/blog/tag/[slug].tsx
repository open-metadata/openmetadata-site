import { GetStaticPaths, GetStaticProps } from "next";
import { useRouter } from "next/router";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogFilters from "@/components/blog/BlogFilters";
import BlogMeta from "@/components/blog/BlogMeta";
import BlogPostList from "@/components/blog/BlogPostList";
import {
  BLOG_LIST_TOP_ID,
  BLOG_SITE_HOST,
  HASHNODE_POST_BY_TAG_QUERY,
  POST_COUNT_PER_PAGE,
} from "@/constants/blog.constants";
import { usePagination } from "@/hooks/usePagination";
import { useBlogSearch } from "@/hooks/useBlogSearch";
import {
  BlogTag,
  HashnodePostNode,
  SeriesNode,
  getBlogFilters,
  getPosts,
  postsConnection,
  rethrowUnlessBuilding,
  tagSlugToLabel,
} from "@/lib/hashnode";

interface Props {
  link: string;
  host: string;
  slug: string;
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
}

// ISR like the other blog pages: cached and revalidated in the background, instead
// of several live Hashnode calls on every request.
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.slug || "");
  if (!/^[\w-]+$/.test(slug)) return { notFound: true, revalidate: 3600 };

  try {
    const [postsResponse, filters] = await Promise.all([
      getPosts(HASHNODE_POST_BY_TAG_QUERY(), {
        tagSlugs: [slug],
        first: POST_COUNT_PER_PAGE,
        after: null,
      }),
      getBlogFilters(),
    ]);

    const postsData = postsConnection(postsResponse);
    const isTagged = postsData.edges?.[0]?.node?.tags?.some((tag: { slug: string }) => tag.slug === slug);
    if (!isTagged) return { notFound: true, revalidate: 60 };

    return {
      props: {
        link: `/blog/tag/${slug}`,
        host: BLOG_SITE_HOST,
        slug,
        initialPosts: postsData.edges.map((edge: { node: HashnodePostNode }) => edge.node),
        initialTotalPosts: postsData.totalDocuments,
        ...filters,
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error("Error fetching tag posts:", error);
    rethrowUnlessBuilding(error);
    return { notFound: true, revalidate: 10 };
  }
};

const BlogTagIndexPage = (props: Props) => {
  const router = useRouter();
  const slug = props.slug || String(router.query.slug || "");
  const label = tagSlugToLabel(slug);

  const search = useBlogSearch({ tagSlug: slug });
  const pagination = usePagination(
    "postsByTag",
    { tagSlugs: [slug] },
    1,
    null,
    props.initialPosts,
    props.initialTotalPosts
  );

  return (
    <div className="mt-16 md:mt-20 max-w-[1440px] mx-auto">
      <BlogMeta
        link={props.link}
        host={props.host}
        metaData={{
          title: `${label} | OpenMetadata Blog`,
          description: `Blog posts tagged with ${label}`,
          keywords: slug || "",
        }}
      />
      <div className="py-10 px-5 md:px-10 xl:px-16">
        <BlogFilters
          series={props.initialSeries}
          tags={props.blogTags}
          selectedSeries={null}
          selectedTag={slug}
          search={search}
        />
        <div
          id={BLOG_LIST_TOP_ID}
          className="text-lg text-gray-600 font-medium scroll-mt-40 md:scroll-mt-32"
        >
          Tags
        </div>
        <h1 className="text-4xl md:text-[52px] md:leading-[56px] text-black font-normal">
          {label}
        </h1>
        <BlogPostList search={search} pagination={pagination} />
      </div>
      <FooterDev />
    </div>
  );
};

export default BlogTagIndexPage;
