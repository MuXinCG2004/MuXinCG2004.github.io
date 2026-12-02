import type { Config, IntegrationUserConfig, ThemeUserConfig } from 'astro-pure/types'

export const theme: ThemeUserConfig = {
  // === Basic configuration ===
  /** Title for your website. Will be used in metadata and as browser tab title. */
  title: 'MuXinCG 计算机科学研究笔记',
  /** Will be used in index page & copyright declaration */
  author: 'Ziheng Zhang',
  /** Description metadata for your website. Can be used in page metadata. */
  description: 'Ziheng Zhang 的机器学习、语言模型与计算机系统笔记。',
  /** The default favicon for your site which should be a path to an image in the `public/` directory. */
  favicon: '/favicon/favicon.ico',
  /** Specify the default language for this site. */
  locale: {
    // Post bodies are Chinese; this drives <html lang>, which Pagefind uses to
    // pick its tokenizer. With 'en' the CJK text was left unsegmented and
    // effectively unsearchable.
    lang: 'zh',
    attrs: 'zh_CN',
    dateLocale: 'en-US',
    dateOptions: {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }
  },
  /** Set a logo image to show in the homepage. */
  logo: {
    src: 'src/assets/avatar.jpg',
    alt: 'Avatar'
  },

  // === Global configuration ===
  titleDelimiter: '•',
  prerender: true,
  npmCDN: 'https://cdn.jsdelivr.net/npm',

  head: [],
  customCss: [],

  /** Configure the header of your site. */
  header: {
    menu: [
      { title: '文章', link: '/blog' },
      { title: '系列', link: '/series' },
      { title: '搜索', link: '/search' },
      { title: '标签', link: '/tags' },
      { title: '归档', link: '/archives' },
      { title: '路线', link: '/roadmap' },
      { title: '关于', link: '/about' }
    ]
  },

  /** Configure the footer of your site. */
  footer: {
    year: `© ${new Date().getFullYear()}`,
    links: [],
    credits: false,
    social: {
      github: 'https://github.com/MuXinCG2004',
      email: 'mailto:202322130196@mail.sdu.edu.cn'
    }
  },

  content: {
    /** External links configuration */
    externalLinks: {
      content: ' ↗',
      /** Properties for the external links element */
      properties: {
        className: 'external-link-mark',
        style: 'user-select:none'
      }
    },
    /** Blog page size for pagination (optional) */
    blogPageSize: 8,
    // Currently support weibo, x, bluesky
    share: ['x', 'bluesky']
  }
}

export const integ: IntegrationUserConfig = {
  pagefind: true,
  quote: {
    server: '',
    target: `(data) => ''`
  },
  typography: {
    class: 'prose text-base text-muted-foreground',
    blockquoteStyle: 'italic',
    inlineCodeBlockStyle: 'modern'
  },
  mediumZoom: {
    enable: true,
    selector: '.prose .zoomable',
    options: {
      className: 'zoomable'
    }
  },
  waline: {
    enable: false,
    server: ''
  }
}

/**
 * Drop-in analytics snippet. Only emitted in production.
 *
 * Defaults to Umami Cloud — sign up at https://cloud.umami.is, add a website,
 * paste the website-id below, and flip `enabled` to true.
 *
 * Self-hosted Umami: change `src` to your instance URL.
 *
 * To swap providers, just change `src` + `attrs`. Tested shapes:
 *   - Umami:    src='.../script.js'  attrs={'data-website-id': '...'}
 *   - Plausible: src='https://plausible.io/js/script.js' attrs={'data-domain': '...'}
 *   - GoatCounter: src='//gc.zgo.at/count.js' attrs={'data-goatcounter': '...'}
 *   - Cloudflare Web Analytics: src='https://static.cloudflareinsights.com/beacon.min.js'
 *                               attrs={'data-cf-beacon': '{"token":"..."}'}
 */
export interface AnalyticsConfig {
  enabled: boolean
  requireConsent: boolean
  src: string
  attrs: Record<string, string>
}

export const analytics: AnalyticsConfig = {
  enabled: true,
  requireConsent: true,
  src: 'https://cloud.umami.is/script.js',
  attrs: {
    'data-website-id': 'f459e826-5123-4810-b769-01656f9045b0'
  }
}

const config = { ...theme, integ } as Config
export default config
