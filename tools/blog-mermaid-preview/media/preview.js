(function () {
  const vscode = acquireVsCodeApi()

  const LIGHT = {
    card: '#ffffff',
    fg: '#0a0a0b',
    primary: '#527e94',
    border: '#e0e0e6',
    nodeFill: '#eff3f5',
    nodeBorder: '#7f9dae',
    line: '#88a6b5',
    cluster: '#f8f8f9',
    secondary: '#f9f9fa',
    tertiary: '#fafafa',
    note: '#f5f7f9',
    destructive: '#d93b47',
    error: '#fae4e5',
    palette: [
      '#527e94',
      '#5f8ba0',
      '#466f84',
      '#6d97ab',
      '#3b6276',
      '#7aa3b6',
      '#597f93',
      '#4f7488'
    ]
  }

  const DARK = {
    card: '#0a0a10',
    fg: '#fafafa',
    primary: '#b4c6fd',
    border: '#2f2f38',
    nodeFill: '#242830',
    nodeBorder: '#8995be',
    line: '#737fa3',
    cluster: '#16161b',
    secondary: '#1a1a1f',
    tertiary: '#17171c',
    note: '#212431',
    destructive: '#9c3d4a',
    error: '#2a1518',
    palette: [
      '#b4c6fd',
      '#9fb3e8',
      '#c9d6ff',
      '#8aa0d6',
      '#dce5ff',
      '#7f95c9',
      '#aabcf2',
      '#93a9df'
    ]
  }

  let mermaidReady = false
  let currentTheme = null
  let editing = false
  let generation = 0
  let pendingHtml = null
  let pendingThemeRender = false

  function isDark() {
    return (
      document.body.classList.contains('vscode-dark') ||
      document.body.classList.contains('vscode-high-contrast')
    )
  }

  function themeConfig() {
    const dark = isDark()
    const t = dark ? DARK : LIGHT
    const fontFamily =
      "'Satoshi', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif"

    const pie = {}
    t.palette.forEach((color, index) => {
      pie[`pie${index + 1}`] = color
    })
    const git = {}
    t.palette.forEach((color, index) => {
      git[`git${index}`] = color
    })
    const journey = {}
    t.palette.forEach((color, index) => {
      journey[`cScale${index}`] = color
    })

    return {
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'base',
      darkMode: dark,
      fontFamily,
      themeVariables: {
        darkMode: dark,
        background: t.card,
        fontFamily,
        fontSize: '14px',
        primaryColor: t.nodeFill,
        primaryTextColor: t.fg,
        primaryBorderColor: t.nodeBorder,
        secondaryColor: t.secondary,
        secondaryTextColor: t.fg,
        secondaryBorderColor: t.border,
        tertiaryColor: t.tertiary,
        tertiaryTextColor: t.fg,
        tertiaryBorderColor: t.border,
        mainBkg: t.nodeFill,
        nodeBorder: t.nodeBorder,
        nodeTextColor: t.fg,
        clusterBkg: t.cluster,
        clusterBorder: t.border,
        lineColor: t.line,
        defaultLinkColor: t.line,
        textColor: t.fg,
        edgeLabelBackground: t.card,
        titleColor: t.fg,
        actorBkg: t.nodeFill,
        actorBorder: t.nodeBorder,
        actorTextColor: t.fg,
        actorLineColor: t.line,
        signalColor: t.line,
        signalTextColor: t.fg,
        labelBoxBkgColor: t.secondary,
        labelBoxBorderColor: t.border,
        labelTextColor: t.fg,
        loopTextColor: t.fg,
        noteBkgColor: t.note,
        noteBorderColor: t.border,
        noteTextColor: t.fg,
        activationBkgColor: t.note,
        activationBorderColor: t.nodeBorder,
        sequenceNumberColor: t.fg,
        classText: t.fg,
        stateBkg: t.nodeFill,
        stateLabelColor: t.fg,
        compositeBackground: t.cluster,
        compositeBorder: t.border,
        compositeTitleBackground: t.secondary,
        altBackground: t.secondary,
        transitionColor: t.line,
        transitionLabelColor: t.fg,
        labelBackgroundColor: t.card,
        attributeBackgroundColorOdd: t.nodeFill,
        attributeBackgroundColorEven: t.card,
        relationColor: t.line,
        relationLabelBackground: t.card,
        relationLabelColor: t.fg,
        requirementBackground: t.nodeFill,
        requirementBorderColor: t.nodeBorder,
        requirementTextColor: t.fg,
        sectionBkgColor: t.cluster,
        altSectionBkgColor: t.card,
        sectionBkgColor2: t.cluster,
        taskBkgColor: t.nodeFill,
        taskBorderColor: t.nodeBorder,
        taskTextColor: t.fg,
        taskTextOutsideColor: t.fg,
        taskTextLightColor: t.fg,
        activeTaskBkgColor: t.note,
        activeTaskBorderColor: t.nodeBorder,
        gridColor: t.border,
        doneTaskBkgColor: t.secondary,
        doneTaskBorderColor: t.border,
        critBkgColor: t.error,
        critBorderColor: t.destructive,
        todayLineColor: t.destructive,
        pieTitleTextColor: t.fg,
        pieSectionTextColor: dark ? '#0b0b10' : '#ffffff',
        pieLegendTextColor: t.fg,
        pieStrokeColor: t.card,
        pieOuterStrokeColor: t.border,
        errorBkgColor: t.error,
        errorTextColor: t.fg,
        ...pie,
        ...git,
        ...journey
      },
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
        padding: 12,
        nodeSpacing: 40,
        rankSpacing: 55,
        useMaxWidth: true
      },
      sequence: {
        useMaxWidth: true,
        wrap: true,
        mirrorActors: false,
        showSequenceNumbers: false
      },
      gantt: {
        useMaxWidth: true,
        barHeight: 20,
        barGap: 4,
        topPadding: 50,
        leftPadding: 75,
        fontSize: 12,
        sectionFontSize: 13
      },
      pie: { useMaxWidth: true, textPosition: 0.75 },
      gitGraph: { useMaxWidth: true, showBranches: true, showCommitLabel: true },
      class: { useMaxWidth: true },
      state: { useMaxWidth: true },
      er: { useMaxWidth: true, entityPadding: 15 },
      mindmap: { useMaxWidth: true, padding: 10 },
      timeline: { useMaxWidth: true },
      journey: { useMaxWidth: true }
    }
  }

  function initMermaid() {
    if (!window.mermaid) return false
    currentTheme = isDark() ? 'dark' : 'light'
    window.mermaid.initialize(themeConfig())
    mermaidReady = true
    return true
  }

  function ensureMermaid() {
    if (!window.mermaid) return false
    if (!mermaidReady || currentTheme !== (isDark() ? 'dark' : 'light')) {
      return initMermaid()
    }
    return true
  }

  function renderAll() {
    if (!ensureMermaid()) {
      return
    }

    const gen = ++generation
    const codes = Array.from(document.querySelectorAll('#content pre > code')).filter((code) =>
      /(^|\s)language-mermaid(\s|$)/.test(code.className)
    )

    codes.forEach((code, index) => {
      const pre = code.parentElement
      if (!pre || pre.tagName !== 'PRE') return
      const source = code.textContent || ''
      const container = document.createElement('div')
      container.className = 'blog-mermaid'
      container.dataset.index = String(index)
      container.dataset.source = source
      container.innerHTML = `
        <div class="blog-mermaid-head">
          <span class="blog-mermaid-label">Mermaid</span>
          <button type="button" class="blog-mermaid-edit">Edit</button>
        </div>
        <div class="blog-mermaid-canvas" tabindex="0"></div>
      `
      pre.replaceWith(container)
      void renderDiagram(container, source, index, gen)
    })
  }

  function rerenderDiagrams() {
    if (!ensureMermaid()) return
    const gen = ++generation
    document.querySelectorAll('.blog-mermaid').forEach((container) => {
      const source = container.dataset.source || ''
      const index = Number(container.dataset.index || 0)
      if (source.trim()) void renderDiagram(container, source, index, gen)
    })
  }

  async function renderDiagram(container, source, index, gen) {
    if (!ensureMermaid()) return
    const canvas = container.querySelector('.blog-mermaid-canvas')
    if (!canvas) return
    canvas.innerHTML = '<div class="blog-mermaid-loading">Rendering…</div>'
    container.classList.remove('is-error')

    try {
      const id = `blog-mermaid-${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`
      const result = await window.mermaid.render(id, source)
      if (gen !== generation || !container.isConnected) return
      canvas.innerHTML = result.svg
      container.classList.add('is-rendered')
      canvas.ondblclick = () => openEditor(container, source, index)
    } catch (error) {
      if (gen !== generation || !container.isConnected) return
      container.classList.add('is-error')
      canvas.innerHTML = `<pre class="blog-mermaid-error">${escapeHtml(
        source
      )}</pre><p class="blog-mermaid-error-text">${escapeHtml(
        error && error.message ? error.message : String(error)
      )}</p>`
      canvas.ondblclick = () => openEditor(container, source, index)
    }
  }

  function openEditor(container, source, index) {
    if (editing) return
    editing = true
    vscode.postMessage({ type: 'editing', value: true })

    container.classList.add('is-editing')
    const canvas = container.querySelector('.blog-mermaid-canvas')
    const editButton = container.querySelector('.blog-mermaid-edit')
    if (canvas) canvas.style.display = 'none'
    if (editButton) editButton.style.display = 'none'

    const editor = document.createElement('div')
    editor.className = 'blog-mermaid-editor'
    editor.innerHTML = `
      <textarea spellcheck="false"></textarea>
      <div class="blog-mermaid-actions">
        <button type="button" class="blog-mermaid-save">Save</button>
        <button type="button" class="blog-mermaid-cancel">Cancel</button>
        <span class="blog-mermaid-hint">Cmd/Ctrl+Enter 保存 · Esc 取消</span>
      </div>
    `
    container.appendChild(editor)

    const textarea = editor.querySelector('textarea')
    const save = editor.querySelector('.blog-mermaid-save')
    const cancel = editor.querySelector('.blog-mermaid-cancel')
    textarea.value = source
    textarea.focus()
    textarea.setSelectionRange(source.length, source.length)

    save.addEventListener('click', () => submitEditor(container, textarea, index))
    cancel.addEventListener('click', () => closeEditor(container, index))
    textarea.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault()
        submitEditor(container, textarea, index)
      } else if (event.key === 'Escape') {
        event.preventDefault()
        closeEditor(container, index)
      }
    })
  }

  function submitEditor(container, textarea, index) {
    const source = textarea.value.replace(/\r\n?/g, '\n')
    container.dataset.pendingSource = source
    const save = container.querySelector('.blog-mermaid-save')
    const cancel = container.querySelector('.blog-mermaid-cancel')
    if (save) {
      save.disabled = true
      save.textContent = 'Saving…'
    }
    if (cancel) cancel.disabled = true
    vscode.postMessage({ type: 'updateMermaid', index, source })
  }

  function closeEditor(container, index) {
    const editor = container.querySelector('.blog-mermaid-editor')
    const canvas = container.querySelector('.blog-mermaid-canvas')
    const editButton = container.querySelector('.blog-mermaid-edit')
    const hadPendingContent = pendingHtml !== null
    if (editor) editor.remove()
    if (canvas) canvas.style.display = ''
    if (editButton) editButton.style.display = ''
    container.classList.remove('is-editing')
    editing = false
    pendingHtml = null
    vscode.postMessage({ type: 'editing', value: false })
    if (hadPendingContent) vscode.postMessage({ type: 'refresh' })
    if (pendingThemeRender) {
      pendingThemeRender = false
      initMermaid()
      rerenderDiagrams()
    }
    void index
  }

  function applyContent(html) {
    const content = document.getElementById('content')
    if (!content) return
    content.innerHTML = html
    renderAll()
  }

  function escapeHtml(value) {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  window.addEventListener('message', (event) => {
    const message = event.data
    if (!message || typeof message.type !== 'string') return

    if (message.type === 'content') {
      if (editing) {
        pendingHtml = message.html
      } else {
        applyContent(message.html)
      }
      return
    }

    if (message.type === 'mermaidSaved') {
      const container = document.querySelector(
        `.blog-mermaid[data-index="${message.index}"]`
      )
      if (!container) return
      if (message.ok) {
        container.dataset.source = message.source
        closeEditor(container, message.index)
        const gen = generation
        void renderDiagram(container, message.source, message.index, gen)
      } else {
        const save = container.querySelector('.blog-mermaid-save')
        const cancel = container.querySelector('.blog-mermaid-cancel')
        if (save) {
          save.disabled = false
          save.textContent = 'Save'
        }
        if (cancel) cancel.disabled = false
        const editor = container.querySelector('.blog-mermaid-editor')
        if (editor) {
          const error = document.createElement('p')
          error.className = 'blog-mermaid-error-text'
          error.textContent = message.error || '保存失败'
          editor.appendChild(error)
        }
      }
      return
    }
  })

  // Re-render when VS Code switches between light and dark themes.
  let lastDark = isDark()
  new MutationObserver(() => {
    const dark = isDark()
    if (dark === lastDark) return
    lastDark = dark
    if (editing) {
      pendingThemeRender = true
      return
    }
    initMermaid()
    rerenderDiagrams()
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] })

  function boot() {
    if (!ensureMermaid()) {
      const content = document.getElementById('content')
      if (content) {
        const note = document.createElement('p')
        note.className = 'blog-mermaid-error-text'
        note.textContent = 'Mermaid 加载失败，请检查扩展的 media/mermaid.min.js。'
        content.prepend(note)
      }
      return
    }
    renderAll()
    vscode.postMessage({ type: 'ready' })
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true })
  } else {
    boot()
  }
})()
