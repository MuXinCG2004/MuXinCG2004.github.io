import type { MarkdownHeading } from 'astro'
import type { Root } from 'hast'
import { visit } from 'unist-util-visit'
import type { VFile } from 'vfile'

import { getPaperHeadings } from '../utils/paper-headings'

export default function rehypePaper() {
  return (tree: Root, file: VFile) => {
    const headings = (file.data.astro as { headings?: MarkdownHeading[] } | undefined)?.headings
    const sections = new Map(getPaperHeadings(headings ?? []).map((heading) => [heading.slug, heading]))

    visit(tree, 'element', (node) => {
      if (node.tagName === 'a' && Object.hasOwn(node.properties, 'dataFootnoteRef')) {
        const number = node.children[0]
        if (number?.type === 'text') number.value = `[${number.value}]`
      }
      if (!/^h[2-6]$/.test(node.tagName)) return

      const section = sections.get(String(node.properties.id))
      if (!section) return
      if (section.number) node.properties.dataSectionNumber = section.number

      const anchor = node.children.find((child) =>
        child.type === 'element' && child.tagName === 'a' &&
        Array.isArray(child.properties.className) && child.properties.className.includes('anchor')
      )
      if (anchor?.type !== 'element') return
      anchor.properties.dataCopySection = section.number
      anchor.properties.ariaLabel = `复制${section.number ? ` §${section.number}` : `「${section.text}」`}的链接`
    })
  }
}
