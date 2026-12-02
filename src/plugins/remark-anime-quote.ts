import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Turn anime fences into a brief epigraph with the original line, translation
 * and credit. Authoring format (keyed lines are optional, unkeyed lines fall
 * back to jp / zh / credit in order):
 *
 * ```anime
 * jp: 『回転』は無限の力だ！それを信じろッ
 * zh: 「旋转」是无限的力量！相信它吧。
 * by: 杰洛·齐贝林 · 《JOJO 的奇妙冒险》第七部
 * tag: W1 · D2 — RoPE
 * ```
 */
export default function remarkAnimeQuote() {
  return (tree: Root) => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'anime' || !parent || index == null) return

      const fields: Record<string, string> = {}
      const loose: string[] = []

      for (const raw of node.value.split('\n')) {
        const line = raw.trim()
        if (!line) continue
        const match = line.match(/^([a-zA-Z]{2,8})\s*[:：]\s*(.+)$/)
        if (match) fields[match[1].toLowerCase()] = match[2].trim()
        else loose.push(line)
      }

      const jp = fields.jp ?? loose.shift() ?? ''
      if (!jp) return

      const zh = fields.zh ?? fields.cn ?? loose.shift() ?? ''
      const credit =
        fields.by ?? fields.credit ?? fields.from ?? loose.shift() ?? ''
      const tag = fields.tag ?? fields.side ?? ''
      const caption = [credit, tag].filter(Boolean).map(escapeHtml).join(' · ')
      const translation = zh ? `<p lang="zh-CN">${escapeHtml(zh)}</p>` : ''

      parent.children[index] = {
        type: 'html',
        value: `<figure class="epigraph"><blockquote><p lang="ja">${escapeHtml(jp)}</p>${translation}</blockquote>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`
      }
    })
  }
}
