import type { LearningCenterItem } from '../utils/filterUtils'

const IMAGE_PATH = '/assets/learning-center/banner'

export interface CategoryItem {
    header: string
    items?: string[]
}

export const LEARNING_CENTER_DATA: LearningCenterItem[] = [
    {
        id: 0,
        title: 'Metadata Management in 2026: Processes, Use Cases & Technologies',
        image: `${IMAGE_PATH}/metadata-management.webp`,
        slug: 'metadata-management',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 1,
        title: 'Metadata Search: How It Works, Types & Best Practices',
        image: `${IMAGE_PATH}/metadata-search.webp`,
        slug: 'metadata-search',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 2,
        title: 'Metadata Automation: Process, Use Cases & Best Practices',
        image: `${IMAGE_PATH}/metadata-automation.webp`,
        slug: 'metadata-automation',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 3,
        title: 'Metadata Services: 7 Key Capabilities and 6 Notable Solutions',
        image: `${IMAGE_PATH}/metadata-services.webp`,
        slug: 'metadata-services',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 4,
        title: 'Metadata Solutions: Capabilities, Architecture & Use Cases',
        image: `${IMAGE_PATH}/metadata-solutions.webp`,
        slug: 'metadata-solutions',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 5,
        title: "Metadata Management Tools: Buyer's Guide and 6 Solutions to Watch",
        image: `${IMAGE_PATH}/metadata-management-tools.webp`,
        slug: 'metadata-management-tools',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 6,
        title: 'Metadata Platforms: Use Cases, Components, and 7 Notable Solutions',
        image: `${IMAGE_PATH}/metadata-platform.webp`,
        slug: 'metadata-platform',
        cluster: 'Metadata Management',
        resourceType: 'Articles',
    },
    {
        id: 7,
        title: 'OpenMetadata vs DataHub: When Is OpenMetadata a Better Fit?',
        image: `${IMAGE_PATH}/openmetadata-vs-datahub.webp`,
        slug: 'openmetadata-vs-datahub',
        cluster: 'Data Catalog',
        resourceType: 'Articles',
    },
    {
        id: 8,
        title: 'Building an Enterprise Ontology: 16 Questions Data Teams Ask',
        image: `${IMAGE_PATH}/enterprise-ontology-faq.webp`,
        slug: 'enterprise-ontology-faq',
        cluster: 'Ontology and Semantics',
        resourceType: 'Articles',
    },
    {
        id: 9,
        title: 'Semantic Layer FAQ: 14 Questions on Catalogs, BI and AI',
        image: `${IMAGE_PATH}/semantic-layer-faq.webp`,
        slug: 'semantic-layer-faq',
        cluster: 'Ontology and Semantics',
        resourceType: 'Articles',
    },
]

export const CATEGORY_LIST: CategoryItem[] = [
    {
        header: 'All',
    },
    {
        header: 'Topics',
        items: ['Metadata Management', 'Data Catalog', 'Ontology and Semantics'],
    },
    {
        header: 'Resource Types',
        items: ['Articles'],
    },
]
