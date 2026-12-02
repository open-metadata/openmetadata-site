import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { GetStaticPaths, GetStaticProps } from 'next'
import Image from 'next/image'
import FooterDev from '@/components/FooterDev/FooterDev'
import ParamLink from '@/components/ParamLink'
import Filters from '@/components/learning-center/Filters'
import { LEARNING_CENTER_DATA } from '@/constants/learningCenter.constant'
import {
    LearningCenterFilters,
    buildLearningCenterPath,
    getFilteredData,
    parseLearningCenterPath,
} from '@/utils/filterUtils'
import { getPageNumbers } from '@/utils/paginationUtils'

// One page serves /learning-center and every filter URL under it
// (/topic/<slug>, /resource/<slug>, /page/<n>). The URL is the only source of the filters,
// so links, Back/Forward and reloads all show the same results.

const PAGE_SIZE = 9

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: [{ params: { params: [] } }],
    fallback: 'blocking',
})

export const getStaticProps: GetStaticProps<LearningCenterFilters> = async ({ params }) => {
    const segments = (params?.params as string[] | undefined) ?? []
    if (segments.length === 0) return { props: { topic: 'All', resource: 'All', page: 1 } }

    const filters = parseLearningCenterPath(segments)
    if (!filters) return { notFound: true }

    const { topic, resource, page } = filters
    const matches = getFilteredData(LEARNING_CENTER_DATA, topic, resource, '').length
    if (page > Math.ceil(matches / PAGE_SIZE)) return { notFound: true }

    // Only "/page/1": that's the base page.
    if (topic === 'All' && resource === 'All' && page === 1) {
        return { redirect: { destination: '/learning-center', permanent: true } }
    }

    return { props: filters }
}

const LearningCenter = (props: LearningCenterFilters) => {
    const router = useRouter()
    // Filter changes use shallow routing (no server round trip), so read them from the URL.
    const segments = router.query.params
    const { topic, resource, page } =
        parseLearningCenterPath(Array.isArray(segments) ? segments : []) ?? props

    const [inputValue, setInputValue] = useState('')

    // Prefill the search from ?q= (the 404 page's search box submits here).
    useEffect(() => {
        if (!router.isReady) return
        const q = router.query.q
        if (typeof q === 'string' && q.trim()) setInputValue(q)
    }, [router.isReady, router.query.q])

    const filteredData = useMemo(
        () => getFilteredData(LEARNING_CENTER_DATA, topic, resource, inputValue),
        [topic, resource, inputValue]
    )
    const totalPages = Math.ceil(filteredData.length / PAGE_SIZE)
    const visiblePages = useMemo(() => getPageNumbers(page, totalPages), [page, totalPages])
    const paginatedData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    const goTo = (newTopic: string, newResource: string, newPage = 1, replace = false) => {
        const path = buildLearningCenterPath(newTopic, newResource, newPage)
        if (replace) router.replace(path, undefined, { shallow: true })
        else router.push(path, undefined, { shallow: true })
    }

    const handleCategoryFilter = (category: string, categoryType: string) => {
        if (categoryType === 'topic') goTo(category, resource)
        else if (categoryType === 'resourceType') goTo(topic, category)
        else if (category === 'All') goTo('All', 'All')
    }

    const handleInputChange = (input: string) => {
        setInputValue(input)
        // A new search starts from the first page of its results.
        if (page > 1) goTo(topic, resource, 1, true)
    }

    const goToPage = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
            goTo(topic, resource, newPage)
        }
        window.scrollTo({ top: 240, behavior: 'smooth' })
    }

    return (
        <div>
            <div className="bg-gradient-to-t from-[#f2edfd] to-white mt-9 md:mt-16">
                {/* Hero */}
                <div className="py-24 px-6 md:px-10 xl:px-24 text-black max-w-[1440px] mx-auto">
                    <h1 className="text-[52px] leading-[56px] tracking-[-0.01em]">Learning Center</h1>
                    <div className="text-lg mt-2 lg:max-w-[48%]">
                        Discover guides, tutorials, and best practices to accelerate your
                        data journey. Whether you&apos;re building data pipelines,
                        establishing governance frameworks, or transforming data culture,
                        find resources to do more with your data across your organization.
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-[1440px] mx-auto px-6 md:px-10 xl:px-16 relative sm:top-[-60px]">
                    <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
                        <Filters
                            selectedTopic={topic}
                            selectedResourceType={resource}
                            handleCategoryFilter={handleCategoryFilter}
                            handleInputChange={handleInputChange}
                            inputValue={inputValue}
                        />

                        <div className="w-full">
                            {paginatedData.length > 0 ? (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                        {paginatedData.map((item) => (
                                            <ParamLink
                                                href={
                                                    item.slug
                                                        ? `/learning-center/${item.slug}`
                                                        : item.link ?? '#'
                                                }
                                                key={item.id}
                                                className="learning-center-card border border-white bg-white p-6 md:p-8 rounded-[10px] flex flex-col h-full"
                                            >
                                                <div className="relative w-full">
                                                    <div className="w-full aspect-[40/22]">
                                                        <Image
                                                            src={item.image}
                                                            alt={item.title}
                                                            fill
                                                            sizes="(min-width: 1280px) 360px, (min-width: 768px) 45vw, 100vw"
                                                            className="object-cover rounded-[6px]"
                                                            loading="eager"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="px-2 pt-6 flex flex-col flex-grow">
                                                    <div className="mb-3 text-[#484357] text-sm">
                                                        {item.cluster}
                                                    </div>
                                                    <div className="text-lg pb-8 md:text-xl lg:text-2xl font-medium tracking-[-0.01em] leading-[1.2] flex-grow text-black">
                                                        {item.title}
                                                    </div>
                                                    <div className="mt-auto pt-4">
                                                        <span className="inline-block border-2 border-[#7147E8] text-[#7147E8] font-semibold text-base px-6 py-2 rounded-[3px]">
                                                            {item.resourceType === 'Demos'
                                                                ? 'Watch Now'
                                                                : 'Read More'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </ParamLink>
                                        ))}
                                    </div>
                                    <div className="sr-only" aria-hidden="true">
                                        {filteredData.map((item) => (
                                            <a
                                                key={`seo-${item.id}`}
                                                href={
                                                    item.slug
                                                        ? `/learning-center/${item.slug}`
                                                        : item.link
                                                }
                                            >
                                                {item.title}
                                            </a>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center text-3xl font-medium text-black">
                                    No data found
                                </div>
                            )}

                            {filteredData.length > PAGE_SIZE && (
                                <div className="flex justify-end mt-16">
                                    <div className="inline-flex items-center bg-white border border-gray-300 rounded-[6px]">
                                        <button
                                            className="w-10 h-10 flex items-center justify-center disabled:opacity-40"
                                            onClick={() => goToPage(page - 1)}
                                            disabled={page === 1}
                                        >
                                            <Image
                                                src="/assets/icons/previous-arrow.svg"
                                                alt="arrow-left"
                                                width={16}
                                                height={16}
                                            />
                                        </button>
                                        <div className="w-px h-6 bg-gray-300" />
                                        {visiblePages.map((visiblePage, index) =>
                                            typeof visiblePage === 'number' ? (
                                                <button
                                                    key={visiblePage}
                                                    onClick={() => goToPage(visiblePage)}
                                                    className={`w-10 h-10 flex items-center justify-center text-base font-medium ${
                                                        page === visiblePage
                                                            ? 'bg-gray-100 text-[#7147E8]'
                                                            : 'bg-white text-gray-500 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    {visiblePage}
                                                </button>
                                            ) : (
                                                <span
                                                    key={`ellipsis-${index}`}
                                                    className="w-10 h-10 flex items-center justify-center bg-white text-sm text-gray-500"
                                                >
                                                    {visiblePage}
                                                </span>
                                            )
                                        )}
                                        <div className="w-px h-6 bg-gray-300" />
                                        <button
                                            className="w-10 h-10 flex items-center justify-center bg-white rounded-lg disabled:opacity-40"
                                            onClick={() => goToPage(page + 1)}
                                            disabled={page === totalPages}
                                        >
                                            <Image
                                                src="/assets/icons/next-arrow.svg"
                                                alt="arrow-right"
                                                width={16}
                                                height={16}
                                            />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <FooterDev />
        </div>
    )
}

export default LearningCenter
