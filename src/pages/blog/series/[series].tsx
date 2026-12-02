import { GetStaticPaths, GetStaticProps } from "next";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogListing from "@/components/blog/BlogListing";
import BlogMeta from "@/components/blog/BlogMeta";
import { BLOG_SITE_HOST } from "@/constants/blog.constants";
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
  rethrowUnlessBuilding,
} from "@/lib/hashnode";

interface Props {
  featuredPosts: FeaturedItem[];
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
  selectedSeriesData: SeriesNode;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
  link: string;
  host: string;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const seriesSlug = String(params?.series || "");

  if (!/^[\w-]+$/.test(seriesSlug)) return { notFound: true, revalidate: 3600 };

  try {
    const [{ featuredPosts }, filters, selectedSeriesData] = await Promise.all([
      getFeaturedBlogPosts(),
      getBlogFilters(),
      getSeriesBySlug(seriesSlug),
    ]);
    if (!selectedSeriesData) return { notFound: true, revalidate: 60 };

    const { posts, total } = await getSeriesPostsPage(seriesSlug, 1);

    return {
      props: {
        featuredPosts,
        initialPosts: posts,
        initialTotalPosts: total,
        selectedSeriesData,
        ...filters,
        link: `/blog/series/${seriesSlug}`,
        host: BLOG_SITE_HOST,
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error("Error fetching series page data:", error);
    rethrowUnlessBuilding(error);
    return { notFound: true, revalidate: 10 };
  }
};

const BlogSeriesPage = (props: Props) => {
  const { selectedSeriesData } = props;
  const search = useBlogSearch({ seriesSlug: selectedSeriesData.slug });
  const pagination = usePagination(1, props.initialPosts, props.initialTotalPosts);

  return (
    <div className="mt-16 md:mt-20">
      <BlogMeta
        link={props.link}
        host={props.host}
        metaData={{
          title: `${selectedSeriesData.name} | OpenMetadata Blog`,
          description: `Posts in the ${selectedSeriesData.name} series`,
        }}
      />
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

export default BlogSeriesPage;
