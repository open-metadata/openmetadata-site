import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { GetStaticProps, GetStaticPaths } from 'next'
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote'
import { serialize } from 'next-mdx-remote/serialize'
import Image from 'next/image'
import FooterDev from '@/components/FooterDev/FooterDev'
import ParamLink from '@/components/ParamLink'
import DetailsPageRightPanel from '@/components/learning-center/DetailsPageRightPanel'
import CollateCta from '@/components/learning-center/CollateCta'
import { mdxComponents } from '@/components/MDXComponents'
import { cleanMarkdownContent } from '@/utils/markdownUtils'
import remarkArticleImages from '@/utils/remarkArticleImages'
import remarkGfm from 'remark-gfm'
import { extractFaq } from '@/utils/faqSchema'

const CONTENT_DIR = path.join(process.cwd(), 'content', 'learning-center')

interface Article {
    slug: string
    title: string
    description: string | null
    date: string | null
    author: string | null
    cluster: string
    collateCta: string | null
}

interface Props {
    article: Article
    mdxSource: MDXRemoteSerializeResult
    isRightPanelVisible: boolean
    link: string
}

export const getStaticPaths: GetStaticPaths = async () => {
    try {
        const files = fs.readdirSync(CONTENT_DIR)
        const paths = files
            .filter((f) => f.endsWith('.md') || f.endsWith('.mdx'))
            .map((f) => ({ params: { slug: f.replace(/\.mdx?$/, '') } }))
        return { paths, fallback: 'blocking' }
    } catch {
        return { paths: [], fallback: 'blocking' }
    }
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
    const slug = params?.slug as string
    // Open only a file that is in the content folder (.mdx first), so the path comes
    // from the folder listing and never from the URL.
    const files = fs.readdirSync(CONTENT_DIR)
    const fileName =
        files.find((f) => f === `${slug}.mdx`) ?? files.find((f) => f === `${slug}.md`)

    if (!fileName) {
        return { notFound: true }
    }

    const raw = fs.readFileSync(path.join(CONTENT_DIR, fileName), 'utf8')
    const { data: frontmatter, content } = matter(raw)
    const cleaned = cleanMarkdownContent(content)

    const mdxSource = await serialize(cleaned, {
        // remark-gfm renders markdown tables (without it they show as raw pipes).
        // singleTilde off so "~20%" never becomes strikethrough.
        mdxOptions: { remarkPlugins: [[remarkGfm, { singleTilde: false }], remarkArticleImages], rehypePlugins: [] },
    })

    const title =
        frontmatter.title ||
        slug.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())

    // YAML reads an unquoted date as a Date object, which getStaticProps can't serialize.
    const date: string | null =
        frontmatter.date instanceof Date
            ? frontmatter.date.toISOString().slice(0, 10)
            : frontmatter.date || null

    // Opt-in only: articles without `faqSchema: true` get no FAQPage.
    const faq = frontmatter.faqSchema === true ? extractFaq(cleaned) : []
    if (frontmatter.faqSchema === true && faq.length === 0) {
        console.warn(`learning-center/${slug}: faqSchema is on but no "## ...?" question has a paragraph under it`)
    }

    return {
        props: {
            article: {
                slug,
                title,
                description: frontmatter.description || null,
                date,
                author: frontmatter.author || null,
                cluster: frontmatter.cluster || '',
                collateCta: frontmatter.collateCta || null,
            },
            mdxSource,
            isRightPanelVisible: frontmatter.isRightPanelVisible ?? true,
            link: `/learning-center/${slug}`,
            meta: {
                title: `${title} | OpenMetadata Learning Center`,
                breadcrumb: title,
                schemaType: 'Article',
                ...(frontmatter.description && { description: frontmatter.description }),
                ...(frontmatter.image && { image: frontmatter.image }),
                ...(date && { datePublished: date }),
                ...(faq.length > 0 && { faq }),
            },
        },
        revalidate: 60 * 60,
    }
}

const toId = (children: React.ReactNode): string =>
    String(children ?? '')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '')

const LearningCenterArticle = ({ article, mdxSource, isRightPanelVisible, link }: Props) => {
    const clusterSlug = article.cluster
        ?.split('&')[0]
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')

    return (
        <div>
            <div className="mt-9 md:mt-16 bg-gradient-to-t from-[#f2edfd] to-white min-h-screen">
                <div className="max-w-[1440px] mx-auto py-20 px-5 md:px-10 xl:px-16">
                    <div
                        className={
                            isRightPanelVisible
                                ? 'grid lg:grid-cols-7 gap-8'
                                : ''
                        }
                    >
                        <div className="lg:col-span-5 min-w-0">
                            {/* Breadcrumb */}
                            <div className="flex gap-4 text-gray-500 items-center text-sm mb-6">
                                <ParamLink
                                    href="/learning-center"
                                    className="border border-gray-400 py-1 px-2 rounded-[6px] hover:underline"
                                >
                                    Learning Center
                                </ParamLink>
                                {article.cluster && (
                                    <ParamLink
                                        href={`/learning-center/topic/${clusterSlug}`}
                                        className="py-1 px-2 hover:underline"
                                    >
                                        {article.cluster}
                                    </ParamLink>
                                )}
                            </div>

                            {/* Article content */}
                            <div className="lc-article-body">
                                <MDXRemote
                                    {...mdxSource}
                                    components={{
                                        ...mdxComponents,
                                        h1: ({ children }) => (
                                            <h1 id={toId(children)} className="lc-h1">{children}</h1>
                                        ),
                                        h2: ({ children }) => (
                                            <h2 id={toId(children)} className="lc-h2">{children}</h2>
                                        ),
                                        h3: ({ children }) => (
                                            <h3 id={toId(children)} className="lc-h3">{children}</h3>
                                        ),
                                        h4: ({ children }) => (
                                            <h4 id={toId(children)} className="lc-h4">{children}</h4>
                                        ),
                                        p: ({ children }) => (
                                            <p className="lc-p">{children}</p>
                                        ),
                                        a: ({ href, children }) => (
                                            <a href={href} className="lc-a">{children}</a>
                                        ),
                                        ul: ({ children }) => (
                                            <ul className="lc-ul">{children}</ul>
                                        ),
                                        ol: ({ children }) => (
                                            <ol className="lc-ol">{children}</ol>
                                        ),
                                        li: ({ children }) => (
                                            <li className="lc-li">{children}</li>
                                        ),
                                        table: ({ children }) => (
                                            <div className="lc-table-wrap">
                                                <table className="lc-table">{children}</table>
                                            </div>
                                        ),
                                        strong: ({ children }) => (
                                            <strong className="lc-strong">{children}</strong>
                                        ),
                                        // Raw <img> tags in the article (see remarkArticleImages),
                                        // kept at the width and height the content gives them.
                                        ArticleImage: ({ src, alt, width, height }: { src: string; alt?: string; width: string; height: string }) => (
                                            <Image
                                                src={src}
                                                alt={alt || ''}
                                                width={Number(width)}
                                                height={Number(height)}
                                            />
                                        ),
                                        img: ({ src, alt }) => src ? (
                                            <Image
                                                src={src}
                                                alt={alt || ''}
                                                width={800}
                                                height={450}
                                                className="rounded-lg my-6 w-full h-auto"
                                            />
                                        ) : null,
                                    }}
                                />
                            </div>
                            {article.collateCta && (
                                <CollateCta feature={article.collateCta} slug={article.slug} />
                            )}
                        </div>

                        {isRightPanelVisible && (
                            <div className="lg:col-span-2 mb-4 mt-10 lg:mt-36">
                                <DetailsPageRightPanel article={article} link={link} />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <FooterDev />
        </div>
    )
}

export default LearningCenterArticle
