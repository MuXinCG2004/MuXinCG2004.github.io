import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Turn ```mermaid fenced blocks into a plain figure that sits in the prose:
 * no card, no label chrome, just the diagram and an optional caption.
 *
 * ```mermaid title="词表到特征向量"
 * flowchart LR
 *   A --> B
 * ```
 */
export default function remarkMermaid() {
  return (tree: Root) => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid' || !parent || index == null) return

      const escaped = node.value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
      const caption = readCaption(node.meta)
      const figcaption = caption
        ? `<figcaption class="mf-caption">${escapeHtml(caption)}</figcaption>`
        : ''

      parent.children[index] = {
        type: 'html',
        value: `<figure class="mermaid-figure not-prose"><pre class="mermaid">${escaped}</pre>${figcaption}</figure>`
      } as never
    })
  }
}

function readCaption(meta?: string | null): string {
  if (!meta) return ''
  const match = meta.match(/(?:title|caption|tag)\s*=\s*(?:"([^"]+)"|'([^']+)')/)
  return match?.[1] ?? match?.[2] ?? ''
}
