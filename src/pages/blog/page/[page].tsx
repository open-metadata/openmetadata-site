import { GetStaticPaths, GetStaticProps } from "next";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogListing from "@/components/blog/BlogListing";
import BlogMeta from "@/components/blog/BlogMeta";
import { BLOG_SITE_HOST, BLOG_TITLE } from "@/constants/blog.constants";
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
} from "@/lib/hashnode";

interface Props {
  currentPage: number;
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
  featuredPosts: FeaturedItem[];
  boundaryCursor: string | null;
  skipCount: number;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
  link: string;
  host: string;
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<Props> = async (context) => {
  const pageNumber = parseInt(String(context.params?.page), 10);
  if (Number.isNaN(pageNumber) || pageNumber < 2) {
    return { notFound: true };
  }

  const host = BLOG_SITE_HOST;
  try {
    const [{ featuredPosts, boundaryCursor, skipCount }, filters] = await Promise.all([
      getFeaturedBlogPosts(),
      getBlogFilters(),
    ]);
    // Render the page's posts here (ISR-cached) rather than fetching them in the
    // browser after load, which took two more sequential round trips.
    const { posts, totalDocuments } = await getPostsPage(pageNumber, boundaryCursor);
    if (posts.length === 0) return { notFound: true, revalidate: 60 };

    return {
      props: {
        currentPage: pageNumber,
        initialPosts: posts,
        initialTotalPosts: Math.max(totalDocuments - skipCount, 0),
        featuredPosts,
        boundaryCursor,
        skipCount,
        ...filters,
        link: `/blog/page/${pageNumber}`,
        host,
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error("Error fetching blog page data:", error);
    // Short revalidate so a Hashnode outage doesn't leave a cached 404 until the next deploy.
    return { notFound: true, revalidate: 10 };
  }
};

const BlogPage = (props: Props) => {
  const search = useBlogSearch();
  const pagination = usePagination(
    "posts",
    {},
    props.currentPage,
    null,
    props.initialPosts,
    props.initialTotalPosts,
    {
      globalBoundaryCursor: props.boundaryCursor,
      skipCount: props.skipCount,
    }
  );

  const title = `Page ${pagination.currentPage} of OpenMetadata Blog`;

  return (
    <div className="mt-16 md:mt-20">
      <BlogMeta
        link={props.link}
        host={props.host}
        metaData={{
          title: `${title} | ${BLOG_TITLE}`,
          description: "News, releases, and ideas from the OpenMetadata community.",
        }}
      />
      <BlogListing
        featuredPosts={props.featuredPosts}
        series={props.initialSeries}
        tags={props.blogTags}
        selectedSeries={null}
        search={search}
        pagination={pagination}
        title={search.isActive ? `Search results for “${search.query}”` : title}
      />
      <FooterDev />
    </div>
  );
};

export default BlogPage;
