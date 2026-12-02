import * as vscode from 'vscode'

const VIEW_TYPE = 'blogMermaid.preview'

interface MermaidBlock {
  contentStart: number
  contentEnd: number
}

interface UpdateMermaidMessage {
  type: 'updateMermaid'
  index: number
  source: string
}

type PreviewMessage =
  | { type: 'ready' }
  | { type: 'editing'; value: boolean }
  | { type: 'refresh' }
  | UpdateMermaidMessage

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('blogMermaid.openPreview', () => {
      const editor = vscode.window.activeTextEditor
      if (!editor || editor.document.languageId !== 'markdown') {
        void vscode.window.showWarningMessage('Open a Markdown file first.')
        return
      }
      BlogPreviewPanel.createOrShow(context.extensionUri, editor.document)
    }),
    vscode.commands.registerCommand('blogMermaid.refreshPreview', () => {
      void BlogPreviewPanel.current?.refresh()
    }),
    vscode.window.registerUriHandler({
      handleUri(uri) {
        if (uri.path !== '/open') return
        const file = new URLSearchParams(uri.query).get('file')
        if (!file) return
        const documentUri = vscode.Uri.file(file)
        void vscode.workspace.openTextDocument(documentUri).then(async (document) => {
          await vscode.window.showTextDocument(document)
          BlogPreviewPanel.createOrShow(context.extensionUri, document)
        })
      }
    })
  )
}

export function deactivate() {
  // The panel disposes itself through its own subscriptions.
}

class BlogPreviewPanel {
  static current: BlogPreviewPanel | undefined

  static createOrShow(extensionUri: vscode.Uri, document: vscode.TextDocument) {
    if (BlogPreviewPanel.current) {
      BlogPreviewPanel.current.setDocument(document)
      BlogPreviewPanel.current.panel.reveal(vscode.ViewColumn.Beside)
      return
    }

    const panel = vscode.window.createWebviewPanel(
      VIEW_TYPE,
      `Blog Preview — ${document.fileName}`,
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: localResourceRoots(extensionUri, document)
      }
    )

    BlogPreviewPanel.current = new BlogPreviewPanel(panel, extensionUri, document)
  }

  private readonly panel: vscode.WebviewPanel
  private readonly extensionUri: vscode.Uri
  private readonly disposables: vscode.Disposable[] = []
  private document: vscode.TextDocument
  private ready = false
  private isEditing = false
  private isApplyingEdit = false
  private pendingRefresh = false
  private refreshTimer: ReturnType<typeof setTimeout> | undefined

  private constructor(
    panel: vscode.WebviewPanel,
    extensionUri: vscode.Uri,
    document: vscode.TextDocument
  ) {
    this.panel = panel
    this.extensionUri = extensionUri
    this.document = document

    this.panel.onDidDispose(() => this.dispose(), null, this.disposables)
    this.panel.webview.onDidReceiveMessage(
      (message: PreviewMessage) => void this.onMessage(message),
      null,
      this.disposables
    )

    vscode.workspace.onDidChangeTextDocument(
      (event) => {
        if (event.document.uri.toString() !== this.document.uri.toString()) return
        if (this.isApplyingEdit) return
        this.scheduleRefresh()
      },
      null,
      this.disposables
    )

    vscode.workspace.onDidSaveTextDocument(
      (saved) => {
        if (saved.uri.toString() !== this.document.uri.toString()) return
        this.scheduleRefresh()
      },
      null,
      this.disposables
    )

    void this.load()
  }

  setDocument(document: vscode.TextDocument) {
    if (this.document.uri.toString() === document.uri.toString()) return
    this.document = document
    this.panel.title = `Blog Preview — ${document.fileName}`
    this.ready = false
    this.isEditing = false
    this.pendingRefresh = false
    void this.load()
  }

  async refresh() {
    if (!this.ready) return
    if (this.isEditing) {
      this.pendingRefresh = true
      return
    }
    const html = await this.renderMarkdown(this.document)
    void this.panel.webview.postMessage({ type: 'content', html })
  }

  private scheduleRefresh() {
    if (this.refreshTimer) clearTimeout(this.refreshTimer)
    this.refreshTimer = setTimeout(() => {
      this.refreshTimer = undefined
      void this.refresh()
    }, 300)
  }

  private async load() {
    this.ready = false
    const html = await this.renderMarkdown(this.document)
    this.panel.webview.html = this.buildHtml(html)
  }

  private async onMessage(message: PreviewMessage) {
    switch (message.type) {
      case 'ready':
        this.ready = true
        await this.refresh()
        break
      case 'editing':
        this.isEditing = Boolean(message.value)
        if (!this.isEditing && this.pendingRefresh) {
          this.pendingRefresh = false
          this.scheduleRefresh()
        }
        break
      case 'refresh':
        await this.refresh()
        break
      case 'updateMermaid':
        await this.applyMermaidEdit(message.index, message.source)
        break
    }
  }

  private async applyMermaidEdit(index: number, source: string) {
    const blocks = findMermaidBlocks(this.document.getText())
    const block = blocks[index]
    if (!block) {
      void this.panel.webview.postMessage({
        type: 'mermaidSaved',
        index,
        ok: false,
        error: '找不到对应的 Mermaid 代码块，请刷新预览后重试。'
      })
      return
    }

    const range = new vscode.Range(
      this.document.positionAt(block.contentStart),
      this.document.positionAt(block.contentEnd)
    )
    const eol = this.document.eol === vscode.EndOfLine.CRLF ? '\r\n' : '\n'
    const normalized = source.replace(/\r\n?/g, '\n').replace(/\n/g, eol)
    const text = normalized.endsWith(eol) ? normalized : normalized + eol

    const edit = new vscode.WorkspaceEdit()
    edit.replace(this.document.uri, range, text)

    this.isApplyingEdit = true
    try {
      const applied = await vscode.workspace.applyEdit(edit)
      if (!applied) throw new Error('WorkspaceEdit was rejected by VS Code.')
      void this.panel.webview.postMessage({
        type: 'mermaidSaved',
        index,
        ok: true,
        source
      })
    } catch (error) {
      void this.panel.webview.postMessage({
        type: 'mermaidSaved',
        index,
        ok: false,
        error: error instanceof Error ? error.message : String(error)
      })
    } finally {
      this.isApplyingEdit = false
    }
  }

  private async renderMarkdown(document: vscode.TextDocument): Promise<string> {
    const source = stripFrontmatter(document.getText())
    let html = ''
    try {
      html =
        (await vscode.commands.executeCommand<string>('markdown.api.render', source)) ?? ''
    } catch (error) {
      html = `<pre>${escapeHtml(source)}</pre>`
      console.error('[blog-mermaid] markdown.api.render failed', error)
    }
    return this.rewriteImageSources(html, document)
  }

  private rewriteImageSources(html: string, document: vscode.TextDocument): string {
    const workspaceRoot = vscode.workspace.getWorkspaceFolder(document.uri)?.uri
    return html.replace(
      /(<img\b[^>]*\bsrc=")([^"]+)(")/gi,
      (full, before: string, src: string, after: string) => {
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(src)) return full

        const base = src.startsWith('/')
          ? workspaceRoot
            ? vscode.Uri.joinPath(workspaceRoot, 'public')
            : vscode.Uri.joinPath(document.uri, '..')
          : vscode.Uri.joinPath(document.uri, '..')

        const relative = src.startsWith('/') ? src.slice(1) : src
        const segments = relative.split('/').filter(Boolean)
        if (!segments.length) return full

        try {
          const uri = vscode.Uri.joinPath(base, ...segments)
          return `${before}${this.panel.webview.asWebviewUri(uri).toString()}${after}`
        } catch {
          return full
        }
      }
    )
  }

  private buildHtml(bodyHtml: string): string {
    const webview = this.panel.webview
    const nonce = makeNonce()
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'preview.css')
    )
    const mermaidUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'mermaid.min.js')
    )
    const previewUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'media', 'preview.js')
    )
    const documentDir = vscode.Uri.joinPath(this.document.uri, '..')
    const baseHref = `${webview.asWebviewUri(documentDir).toString().replace(/\/$/, '')}/`

    const csp = [
      "default-src 'none'",
      `img-src ${webview.cspSource} https: data: blob:`,
      `style-src ${webview.cspSource} 'unsafe-inline'`,
      `script-src 'nonce-${nonce}'`,
      `font-src ${webview.cspSource} https: data: blob:`
    ].join('; ')

    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <base href="${baseHref}" />
  <link rel="stylesheet" href="${styleUri}" />
  <title>Blog Preview</title>
</head>
<body>
  <main id="content" class="markdown-body">${bodyHtml}</main>
  <script nonce="${nonce}" src="${mermaidUri}"></script>
  <script nonce="${nonce}" src="${previewUri}"></script>
</body>
</html>`
  }

  private dispose() {
    BlogPreviewPanel.current = undefined
    if (this.refreshTimer) clearTimeout(this.refreshTimer)
    while (this.disposables.length) this.disposables.pop()?.dispose()
  }
}

export function findMermaidBlocks(text: string): MermaidBlock[] {
  const blocks: MermaidBlock[] = []
  const fence =
    /^([ \t]*)(`{3,}|~{3,})[ \t]*mermaid\b[^\n]*\r?\n([\s\S]*?)^\1\2[ \t]*\r?$/gim

  let match: RegExpExecArray | null
  while ((match = fence.exec(text))) {
    const firstNewline = match[0].indexOf('\n')
    if (firstNewline < 0) continue
    const contentStart = match.index + firstNewline + 1
    blocks.push({
      contentStart,
      contentEnd: contentStart + match[3].length
    })
  }

  return blocks
}

function localResourceRoots(extensionUri: vscode.Uri, document: vscode.TextDocument): vscode.Uri[] {
  const roots: vscode.Uri[] = [
    extensionUri,
    vscode.Uri.joinPath(extensionUri, 'media'),
    vscode.Uri.joinPath(document.uri, '..')
  ]
  for (const folder of vscode.workspace.workspaceFolders ?? []) {
    roots.push(folder.uri)
  }
  return roots
}

function makeNonce(): string {
  return Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 36).toString(36)
  ).join('')
}

function stripFrontmatter(value: string): string {
  if (!value.startsWith('---')) return value
  return value.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
