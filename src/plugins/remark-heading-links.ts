import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

// An explicit {#id} preserves a published anchor when a heading is rewritten.
export default function remarkHeadingLinks() {
  return (tree: Root) => {
    visit(tree, 'heading', (node) => {
      const last = node.children[node.children.length - 1]
      if (last?.type !== 'text') return

      const match = last.value.match(/\s+\{#([\p{L}\p{N}_-]+)\}$/u)
      if (!match) return

      last.value = last.value.slice(0, match.index)
      node.data ??= {}
      node.data.hProperties = { ...node.data.hProperties, id: match[1] }
    })
  }
}
