// Articles write images as raw <img> tags. MDX only swaps markdown syntax (![]()) for
// components, never literal JSX tags, so this plugin renames each <img> to <ArticleImage>,
// which the article page maps to next/image. Content can keep using plain <img>.

interface MdxNode {
    type: string
    name?: string | null
    children?: MdxNode[]
}

const rename = (node: MdxNode) => {
    if (
        (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
        node.name === 'img'
    ) {
        node.name = 'ArticleImage'
    }
    node.children?.forEach(rename)
}

const remarkArticleImages = () => rename

export default remarkArticleImages
