import type { MarkdownHeading } from 'astro'

export function getPaperHeadings(headings: MarkdownHeading[]) {
  const counters: { depth: number; count: number }[] = []
  return headings
    .filter(({ depth, slug }) => depth > 1 && slug !== 'footnote-label')
    .map((heading) => {
      if (/^(参考资料|references|bibliography)$/i.test(heading.slug)) return { ...heading, number: '' }

      while (counters.length && counters[counters.length - 1].depth > heading.depth) counters.pop()
      const last = counters[counters.length - 1]
      if (last?.depth === heading.depth) last.count++
      else counters.push({ depth: heading.depth, count: 1 })

      return { ...heading, number: counters.map(({ count }) => count).join('.') }
    })
}
