import { GetStaticProps } from "next";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogListing from "@/components/blog/BlogListing";
import { BLOG_DESCRIPTION, BLOG_TITLE } from "@/constants/blog.constants";
import { PageMetadata } from "@/constants/pageMetadata";
import { usePagination } from "@/hooks/usePagination";
import { useBlogSearch } from "@/hooks/useBlogSearch";
import {
  BlogTag,
  FeaturedItem,
  HashnodePostNode,
  SeriesNode,
  getBlogFilters,
  getFeaturedBlogPosts,
  getPostsPage,
  rethrowUnlessBuilding,
} from "@/lib/hashnode";

interface Props {
  featuredPosts: FeaturedItem[];
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
  link: string;
  meta: PageMetadata;
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const base = {
    featuredPosts: [] as FeaturedItem[],
    initialPosts: [] as HashnodePostNode[],
    initialTotalPosts: 0,
    initialSeries: [] as SeriesNode[],
    blogTags: [] as BlogTag[],
    link: "/blog",
    meta: {
      title: `${BLOG_TITLE} | OpenMetadata`,
      breadcrumb: "Blog",
      description: BLOG_DESCRIPTION,
    },
  };

  try {
    // Independent Hashnode calls — run together; only the posts query needs the featured ids.
    const [filters, { featuredPosts, featuredIds }] = await Promise.all([
      getBlogFilters(),
      getFeaturedBlogPosts(),
    ]);
    const { posts, total } = await getPostsPage(1, featuredIds);

    return {
      props: {
        ...base,
        ...filters,
        featuredPosts,
        initialPosts: posts,
        initialTotalPosts: total,
      },
      revalidate: 60,
    };
  } catch (e) {
    console.error("blog index: Hashnode fetch failed", e);
    rethrowUnlessBuilding(e);
    return { props: base, revalidate: 10 };
  }
};

const BlogIndex = (props: Props) => {
  const search = useBlogSearch();
  const pagination = usePagination(1, props.initialPosts, props.initialTotalPosts);

  return (
    <div className="mt-16 md:mt-20">
      <BlogListing
        featuredPosts={props.featuredPosts}
        series={props.initialSeries}
        tags={props.blogTags}
        selectedSeries={null}
        search={search}
        pagination={pagination}
        title={
          search.isActive
            ? `Search results for “${search.query}”`
            : pagination.currentPage === 1
              ? "Latest posts"
              : `Page ${pagination.currentPage} of OpenMetadata Blog`
        }
      />
      <FooterDev />
    </div>
  );
};

export default BlogIndex;
