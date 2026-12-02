import type { AstroIntegration } from 'astro'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Normalize theme-generated links to the directory URLs actually served by Pages.
export default function pageLinks(): AstroIntegration {
  let origin: string
  return {
    name: 'page-links',
    hooks: {
      'astro:config:done': ({ config }) => { origin = new URL(config.site!).origin },
      'astro:build:done': async ({ dir, logger }) => {
        const output = fileURLToPath(dir)
        async function htmlFiles(directory: string): Promise<string[]> {
          const entries = await readdir(directory, { withFileTypes: true })
          const nested = await Promise.all(entries.map((entry) => {
            const path = join(directory, entry.name)
            return entry.isDirectory() ? htmlFiles(path) : Promise.resolve(entry.name.endsWith('.html') ? [path] : [])
          }))
          return nested.flat()
        }
        const files = await htmlFiles(output)
        const routes = new Set(files.filter((file) => file.endsWith(`${sep}index.html`)).map((file) =>
          new URL('/' + relative(output, file).split(sep).join('/').replace(/index\.html$/, ''), origin).pathname
        ))
        let count = 0
        await Promise.all(files.map(async (file) => {
          const html = await readFile(file, 'utf8')
          const normalized = html.replace(/\bhref=(['"])([^'"<>]*)\1/g, (match, quote, href: string) => {
            if (!href.startsWith('/') && !href.startsWith(origin + '/')) return match
            const url = new URL(href, origin)
            if (url.origin !== origin || url.pathname.endsWith('/') || !routes.has(url.pathname + '/')) return match
            count++
            const value = href.replace(/^([^?#]*)(.*)$/, '$1/$2')
            return `href=${quote}${value}${quote}`
          })
          if (normalized !== html) await writeFile(file, normalized)
        }))
        logger.info(`Normalized ${count} page links for GitHub Pages`)
      }
    }
  }
}
