// @ts-check

import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import sitemap from '@astrojs/sitemap'
import AstroPureIntegration from 'astro-pure'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import { remarkAlert } from 'remark-github-blockquote-alert'
import remarkMath from 'remark-math'

import rehypeAutolinkHeadings from './src/plugins/rehype-auto-link-headings.ts'
import rehypePaper from './src/plugins/rehype-paper.ts'
import remarkAnimeQuote from './src/plugins/remark-anime-quote.ts'
import remarkHeadingLinks from './src/plugins/remark-heading-links.ts'
import remarkMermaid from './src/plugins/remark-mermaid.ts'
import {
  addCollapsible,
  addCopyButton,
  addLanguage,
  addLineNumbers,
  addTitle,
  transformerNotationDiff,
  transformerNotationHighlight,
  updateStyle
} from './src/plugins/shiki-transformers.ts'
import config from './src/site.config.ts'

// https://astro.build/config
export default defineConfig({
  site: 'https://muxincg2004.github.io',
  trailingSlash: 'never',

  image: {
    responsiveStyles: true,
    service: {
      entrypoint: 'astro/assets/services/sharp'
    }
  },

  integrations: [
    AstroPureIntegration(config),
    sitemap({
      filter: (page) => !page.includes('/og/'),
      changefreq: 'weekly',
      priority: 0.7
    })
  ],

  prefetch: true,
  server: {
    host: true
  },
  markdown: {
    remarkPlugins: [remarkMath, remarkAlert, remarkHeadingLinks, remarkAnimeQuote, remarkMermaid],
    rehypePlugins: [
      [rehypeKatex, { strict: false }],
      rehypeHeadingIds,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: { className: ['anchor'] },
          content: { type: 'text', value: '' }
        }
      ],
      rehypePaper
    ],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      transformers: [
        transformerNotationDiff(),
        transformerNotationHighlight(),
        updateStyle(),
        addTitle(),
        addLanguage(),
        addCopyButton(2000),
        addLineNumbers(),
        addCollapsible(15)
      ]
    }
  },
  experimental: {
    contentIntellisense: true
  }
})
