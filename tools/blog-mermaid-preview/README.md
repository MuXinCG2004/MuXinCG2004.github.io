# Blog Mermaid Preview

一个轻量的 VS Code 预览扩展，用来编辑这个博客的 Markdown 文章：

- Markdown 在侧边面板中打开；
- ` ```mermaid ` 代码块默认渲染成博客风格的图像；
- **双击图像**（或点右上角 **Edit**）就地编辑 Mermaid 源码；
- **Save** 写回 `.md` 文件，`Esc` / **Cancel** 放弃；
- 跟随 VS Code 亮色/暗色主题重新渲染。

## 安装

扩展已经打包在：

```text
tools/blog-mermaid-preview/blog-mermaid-preview-0.1.3.vsix
```

安装：

```bash
code --install-extension tools/blog-mermaid-preview/blog-mermaid-preview-0.1.3.vsix --force
```

安装后 **重启/Reload VS Code 窗口**（`Cmd+Shift+P` → `Developer: Reload Window`），否则运行中的窗口仍然是旧版本。

## 使用

1. 打开 `src/content/blog/` 下的任意 `.md` 文件。
2. 点编辑器标题栏的预览图标，或运行命令面板里的 **Blog: Open Mermaid Preview**。
3. 预览在右侧打开，Mermaid 默认显示为图像。
4. 双击图像进入编辑，改完按 `Cmd/Ctrl+Enter` 或点 **Save**。
5. 保存后源码会写回当前 `.md`，预览重新渲染。

## 开发

```bash
cd tools/blog-mermaid-preview
npm install
npm run compile
npm run package
code --install-extension blog-mermaid-preview-0.1.3.vsix --force
```

## 说明

- 预览用 VS Code 内置的 `markdown.api.render` 渲染 Markdown，然后由 webview 脚本把 Mermaid 代码块替换成 SVG。
- Mermaid 和主题都打包在 `media/` 里，不走 CDN。
- 配色镜像 `src/components/blog/Mermaid.astro`；如果博客主题色改了，同步更新 `media/preview.js` 里的 `LIGHT` / `DARK`。
- 这是 Mermaid 专用预览，不是完整的 Astro 站点预览：`anime` 代码块、系列导航、Astro 组件不会在这里渲染；最终效果仍以 `npm run dev` 为准。
- 预览会去掉 YAML frontmatter，避免把文章元信息显示成正文。
