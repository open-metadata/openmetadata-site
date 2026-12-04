import { GetStaticPaths, GetStaticProps } from "next";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogListing from "@/components/blog/BlogListing";
import { BLOG_TITLE } from "@/constants/blog.constants";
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
  getSeriesBySlug,
  getSeriesPostsPage,
  parsePageParam,
  rethrowUnlessBuilding,
} from "@/lib/hashnode";

interface Props {
  currentPage: number;
  featuredPosts: FeaturedItem[];
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
  selectedSeriesData: SeriesNode;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
  link: string;
  meta: PageMetadata;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const seriesSlug = String(params?.series || "");
  const pageNumber = parsePageParam(params?.page);
  if (Number.isNaN(pageNumber) || pageNumber < 2 || !/^[\w-]+$/.test(seriesSlug)) {
    return { notFound: true };
  }

  try {
    const [{ featuredPosts }, filters, { posts, total }, selectedSeriesData] = await Promise.all([
      getFeaturedBlogPosts(),
      getBlogFilters(),
      getSeriesPostsPage(seriesSlug, pageNumber),
      getSeriesBySlug(seriesSlug),
    ]);
    // No posts: past the last page (or no such series).
    if (!selectedSeriesData || posts.length === 0) return { notFound: true, revalidate: 60 };

    return {
      props: {
        currentPage: pageNumber,
        featuredPosts,
        initialPosts: posts,
        initialTotalPosts: total,
        selectedSeriesData,
        ...filters,
        link: `/blog/series/${seriesSlug}/page/${pageNumber}`,
        meta: {
          title: `${selectedSeriesData.name} — Page ${pageNumber} | ${BLOG_TITLE}`,
          description: `Posts in the ${selectedSeriesData.name} series`,
        },
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error("Error fetching series page data:", error);
    rethrowUnlessBuilding(error);
    return { notFound: true, revalidate: 10 };
  }
};

const BlogSeriesPaginatedPage = (props: Props) => {
  const { selectedSeriesData } = props;
  const search = useBlogSearch({ seriesSlug: selectedSeriesData.slug });
  const pagination = usePagination(props.currentPage, props.initialPosts, props.initialTotalPosts);

  return (
    <div className="mt-16 md:mt-20">
      <BlogListing
        featuredPosts={props.featuredPosts}
        series={props.initialSeries}
        tags={props.blogTags}
        selectedSeries={selectedSeriesData}
        search={search}
        pagination={pagination}
        title={
          search.isActive
            ? `Search results for “${search.query}” in ${selectedSeriesData.name}`
            : `${selectedSeriesData.name} Series - Page ${pagination.currentPage}`
        }
      />
      <FooterDev />
    </div>
  );
};

export default BlogSeriesPaginatedPage;
