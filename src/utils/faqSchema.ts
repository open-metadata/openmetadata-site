import { remark } from 'remark'
import remarkGfm from 'remark-gfm'

// FAQPage structured data for learning center articles that opt in with `faqSchema: true`
// in their frontmatter. The questions and answers come from the article itself, so they
// always match what the page shows:
//   - a question is every `## ` heading that ends in "?"
//   - its answer is the first paragraph right under that heading, as plain text
//     (markdown and HTML tags dropped, link text kept)
// A question whose heading isn't followed directly by a paragraph (e.g. a list or table
// comes first) is left out, since there is no single paragraph to use as its answer.

export interface FaqItem {
    question: string
    answer: string
}

interface MdNode {
    type: string
    depth?: number
    value?: string
    children?: MdNode[]
}

// Plain text of a node: text and inline code are kept; raw HTML (e.g. the <a> tags
// articles use for links) is dropped, so a link keeps only its text.
const plainText = (node: MdNode): string => {
    if (node.type === 'text' || node.type === 'inlineCode') return node.value ?? ''
    if (node.type === 'html') return ''
    if (node.type === 'break') return ' '
    return (node.children ?? []).map(plainText).join('')
}

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()

export const extractFaq = (markdown: string): FaqItem[] => {
    const tree = remark().use(remarkGfm).parse(markdown) as MdNode
    // Comments aren't page content; skip them. Plain remark reads raw HTML as `html` nodes and
    // an MDX comment ({/* ... */}) as a paragraph of its own.
    const isMdxComment = (n: MdNode) =>
        n.type === 'paragraph' && /^\{\/\*[\s\S]*\*\/\}$/.test(plainText(n).trim())
    const blocks = (tree.children ?? []).filter((n) => n.type !== 'html' && !isMdxComment(n))

    const items: FaqItem[] = []
    blocks.forEach((node, i) => {
        if (node.type !== 'heading' || node.depth !== 2) return
        const question = tidy(plainText(node))
        if (!question.endsWith('?')) return
        const next = blocks[i + 1]
        if (!next || next.type !== 'paragraph') return
        const answer = tidy(plainText(next))
        if (answer) items.push({ question, answer })
    })
    return items
}
