export function initPaperReader(article: HTMLElement, signal: AbortSignal) {
  const links = Array.from(article.querySelectorAll<HTMLAnchorElement>('[data-paper-toc-link]'))
  const ids = new Set(links.map((link) => link.dataset.paperTocLink))
  const headings = Array.from(article.querySelectorAll<HTMLElement>('[id]')).filter((node) => ids.has(node.id))
  const mobileToc = article.querySelector<HTMLDetailsElement>('.paper-toc-mobile')
  const progress = article.querySelector<HTMLElement>('#reading-progress')
  const status = article.querySelector<HTMLElement>('[data-paper-status]')
  let frame = 0

  function update() {
    const viewport = document.documentElement
    const distance = viewport.scrollHeight - viewport.clientHeight
    if (progress) progress.style.width = `${distance > 0 ? Math.min(window.scrollY / distance, 1) * 100 : 0}%`

    let current = headings[0]
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > 145) break
      current = heading
    }
    if (distance > 0 && window.scrollY >= distance - 2) {
      const target = headings.find((heading) => location.hash === `#${encodeURIComponent(heading.id)}`)
      current = target ?? headings.at(-1)!
    }
    for (const link of links) {
      if (link.dataset.paperTocLink === current?.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }

  function scheduleUpdate() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      update()
    })
  }

  function highlightCodeLines() {
    article.querySelectorAll('.line-link-highlight').forEach((line) => line.classList.remove('line-link-highlight'))
    const match = location.hash.match(/^#(code-[a-z0-9]+)-L(\d+)(?:-L(\d+))?$/)
    if (!match) return

    const [, id, start, end = start] = match
    const block = document.getElementById(id)
    if (!block) return

    const lines = Array.from(block.querySelectorAll<HTMLElement>('.line[data-line]'))
      .filter((line) => Number(line.dataset.line) >= Number(start) && Number(line.dataset.line) <= Number(end))
    if (!lines.length) return
    block.removeAttribute('data-collapsed')
    lines.forEach((line) => line.classList.add('line-link-highlight'))
    lines[0].scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  }

  article.addEventListener('click', async (event) => {
    if (!(event.target instanceof Element)) return
    if (event.target.closest('.paper-toc-mobile [data-paper-toc-link]') && mobileToc) mobileToc.open = false

    const anchor = event.target.closest<HTMLAnchorElement>('[data-copy-section]')
    if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !navigator.clipboard) return

    event.preventDefault()
    const number = anchor.dataset.copySection
    try {
      await navigator.clipboard.writeText(number ? `§${number} ${anchor.href}` : anchor.href)
      anchor.dataset.copied = ''
      if (status) status.textContent = number ? `已复制 §${number} 的链接` : '已复制章节链接'
      window.setTimeout(() => delete anchor.dataset.copied, 1600)
    } catch {
      location.hash = new URL(anchor.href).hash
    }
  }, { signal })

  window.addEventListener('scroll', scheduleUpdate, { passive: true, signal })
  window.addEventListener('resize', scheduleUpdate, { signal })
  window.addEventListener('hashchange', () => {
    highlightCodeLines()
    scheduleUpdate()
  }, { signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true })
  highlightCodeLines()
  update()
}
