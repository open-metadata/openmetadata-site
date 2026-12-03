import { GetStaticPaths, GetStaticProps } from "next";
import { useRouter } from "next/router";
import FooterDev from "@/components/FooterDev/FooterDev";
import BlogFilters from "@/components/blog/BlogFilters";
import BlogMeta from "@/components/blog/BlogMeta";
import BlogPostList from "@/components/blog/BlogPostList";
import { BLOG_LIST_TOP_ID, BLOG_SITE_HOST } from "@/constants/blog.constants";
import { usePagination } from "@/hooks/usePagination";
import { useBlogSearch } from "@/hooks/useBlogSearch";
import {
  BlogTag,
  HashnodePostNode,
  SeriesNode,
  getBlogFilters,
  getTagPostsPage,
  parsePageParam,
  rethrowUnlessBuilding,
  tagSlugToLabel,
} from "@/lib/hashnode";

interface Props {
  link: string;
  host: string;
  currentPage: number;
  slug: string;
  initialPosts: HashnodePostNode[];
  initialTotalPosts: number;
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
  const pageNumber = parsePageParam(params?.page);
  if (Number.isNaN(pageNumber) || pageNumber < 2 || !/^[\w-]+$/.test(slug)) {
    return { notFound: true, revalidate: 3600 };
  }

  try {
    const [{ posts, total }, filters] = await Promise.all([
      getTagPostsPage(slug, pageNumber),
      getBlogFilters(),
    ]);
    // Empty past the last page; the tag check is as on tag/[slug].tsx.
    if (!posts[0]?.tags?.some((tag) => tag.slug === slug)) return { notFound: true, revalidate: 60 };

    return {
      props: {
        link: `/blog/tag/${slug}/page/${pageNumber}`,
        host: BLOG_SITE_HOST,
        currentPage: pageNumber,
        slug,
        initialPosts: posts,
        initialTotalPosts: total,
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
  const pagination = usePagination(props.currentPage, props.initialPosts, props.initialTotalPosts);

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
