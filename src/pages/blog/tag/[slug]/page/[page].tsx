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
  currentPage: number;
  slug: string;
  initialSeries: SeriesNode[];
  blogTags: BlogTag[];
}

// ISR like the other blog pages (see tag/[slug].tsx).
export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: "blocking",
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.slug || "");
  const pageNumber = parseInt(String(params?.page), 10);
  if (Number.isNaN(pageNumber) || pageNumber < 2 || !/^[\w-]+$/.test(slug)) {
    return { notFound: true, revalidate: 3600 };
  }

  try {
    const [postsResponse, filters] = await Promise.all([
      getPosts(HASHNODE_POST_BY_TAG_QUERY(), {
        tagSlugs: [slug],
        first: 1,
        after: null,
      }),
      getBlogFilters(),
    ]);

    const postsData = postsConnection(postsResponse);
    const isTagged = postsData.edges?.[0]?.node?.tags?.some((tag: { slug: string }) => tag.slug === slug);
    const lastPage = Math.ceil((postsData.totalDocuments ?? 0) / POST_COUNT_PER_PAGE);
    if (!isTagged || pageNumber > lastPage) return { notFound: true, revalidate: 60 };

    return {
      props: {
        link: `/blog/tag/${slug}/page/${pageNumber}`,
        host: BLOG_SITE_HOST,
        currentPage: pageNumber,
        slug,
        ...filters,
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error("Error validating tag for pagination:", error);
    rethrowUnlessBuilding(error);
    return { notFound: true, revalidate: 10 };
  }
};

const BlogTagPage = (props: Props) => {
  const router = useRouter();
  const slug = props.slug || String(router.query.slug || "");
  const label = tagSlugToLabel(slug);

  const search = useBlogSearch({ tagSlug: slug });
  const pagination = usePagination("postsByTag", { tagSlugs: [slug] }, props.currentPage);

  return (
    <div className="mt-16 md:mt-20 max-w-[1440px] mx-auto">
      <BlogMeta
        link={props.link}
        host={props.host}
        metaData={{
          title: `${label} | OpenMetadata Blog — Page ${props.currentPage}`,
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

export default BlogTagPage;
