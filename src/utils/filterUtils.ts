import { CATEGORY_LIST } from '@/constants/learningCenter.constant'
import { textToSlug } from './slugUtils'

export interface LearningCenterItem {
    id: number
    title: string
    image: string
    slug?: string
    link?: string
    cluster: string
    resourceType: string
}

export const buildLearningCenterPath = (topic: string, resource: string, page = 1): string => {
    let path = '/learning-center'
    if (topic && topic !== 'All') path += `/topic/${textToSlug(topic)}`
    if (resource && resource !== 'All') path += `/resource/${textToSlug(resource)}`
    if (page > 1) path += `/page/${page}`
    return path
}

export interface LearningCenterFilters {
    topic: string
    resource: string
    page: number
}

const TOPICS = CATEGORY_LIST.find((c) => c.header === 'Topics')?.items ?? []
const RESOURCE_TYPES = CATEGORY_LIST.find((c) => c.header === 'Resource Types')?.items ?? []

// The reverse of buildLearningCenterPath: reads the segments after /learning-center
// (topic/<slug>/resource/<slug>/page/<n>, each optional, in that order).
// Returns null for anything else, e.g. unknown values, repeated parts or "topic/x.md.md".
export const parseLearningCenterPath = (segments: string[]): LearningCenterFilters | null => {
    const filters: LearningCenterFilters = { topic: 'All', resource: 'All', page: 1 }
    const rest = [...segments]
    const take = (key: string, read: (value: string) => string | number | null) => {
        if (rest[0] !== key) return true
        const value = read(rest[1] ?? '')
        rest.splice(0, 2)
        if (value === null) return false
        Object.assign(filters, { [key]: value })
        return true
    }
    const ok =
        take('topic', (slug) => TOPICS.find((t) => textToSlug(t) === slug) ?? null) &&
        take('resource', (slug) => RESOURCE_TYPES.find((r) => textToSlug(r) === slug) ?? null) &&
        take('page', (n) => (/^[1-9]\d*$/.test(n) ? Number(n) : null))
    return ok && rest.length === 0 ? filters : null
}

export const getFilteredData = (
    data: LearningCenterItem[],
    selectedTopic: string,
    selectedResourceType: string,
    searchText: string
): LearningCenterItem[] => {
    let filtered = data

    if (searchText.trim()) {
        const lowercaseSearch = searchText.toLowerCase()
        filtered = filtered.filter(
            (item) =>
                item.title.toLowerCase().includes(lowercaseSearch) ||
                item.cluster.toLowerCase().includes(lowercaseSearch) ||
                item.resourceType.toLowerCase().includes(lowercaseSearch)
        )
    }

    if (selectedTopic && selectedTopic !== 'All') {
        filtered = filtered.filter((item) => {
            const clusters = item.cluster.split(' & ').map((c) => c.trim())
            return clusters.includes(selectedTopic)
        })
    }

    if (selectedResourceType && selectedResourceType !== 'All') {
        filtered = filtered.filter((item) => item.resourceType === selectedResourceType)
    }

    return filtered
}
