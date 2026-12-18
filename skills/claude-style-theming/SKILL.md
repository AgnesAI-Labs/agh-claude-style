---
name: claude-style-theming
description: Apply and customise the Claude Code Desktop style palettes (claude, deepseek, parchment, forest, dusk, rose) on an AGH web surface.
---

# Claude 风格配色

本插件把 Claude Code Desktop 风格的配色方案带到 AGH 的 Web 界面。配色数据来自上游
`packages/client/src/theme/tokens.json` 的 `palette.cards`：六套方案，每套给出强调色、
画布、正文、行内代码、链接，以及（部分方案）侧栏与气泡色，并区分明暗两态。

## 六套配色

| id | 名称 | 强调色 | 画布（浅 / 深） |
| --- | --- | --- | --- |
| `claude` | Claude | `#d97757` | `#ffffff` / `#191919` |
| `deepseek` | DeepSeek | `#4d6bfe` | `#fbfcff` / `#13161d` |
| `parchment` | 羊皮纸 | `#b5673a` | `#f7f1e3` / `#1d1a16` |
| `forest` | 森林 | `#3f8f6f` | `#f7fbf7` / `#151a17` |
| `dusk` | 暮色 | `#8a6ae6` | `#faf8ff` / `#18161f` |
| `rose` | 蔷薇 | `#d4577c` | `#fdf1f2` / `#1d1618` |

## 用法

1. 列出全部配色：调用 `claude_style_palettes`；只看一套时传入 `palette`，例如 `{"palette":"parchment"}`。
2. 生成 CSS：调用 `claude_style_css`，例如 `{"palette":"claude","scoped":true}`。输出包含
   浅色块与 `@media (prefers-color-scheme: dark)` 深色块，变量名为 `--agh-claude-*`。
3. 把得到的 CSS 粘贴进页面样式表，或用 `scoped: true` 把配色限定在
   `[data-agh-claude-palette="<id>"]` 子树内，同一页面即可并存多套配色。
4. 随包发布的浏览器皮肤 `client/claude-style.css` 为全部六套配色各准备了一份
   `[data-agh-claude-palette="<id>"]` 变量块（浅色限定规则 + `@media (prefers-color-scheme: dark)`
   内的深色限定规则）；把 `client/agnes.client.json` 的 `publicConfig.palette` 改成任意 id
   即可切换整套配色，无需改动皮肤文件。

## 自定义

- 改配色：复制一段生成的 CSS，改 `accent`、`canvas`、`label`、`code`、`link` 五个变量。
- 新增一整套方案：在 `palettes.json` 增加一条 `{ id, name, description, accent, canvas, text, code, link }`，
  再按同一结构生成 CSS 块。
- 明暗切换：皮肤同时写入 `color-scheme`，页面跟随系统外观；要强制某一态，改用对应的
  变量块并把 `color-scheme` 固定。

## 边界

- 本插件只提供配色数据与样式，不改写宿主页面结构：上游皮肤依赖 上游宿主 Web 客户端的 DOM
  补丁与私有路由，这部分不属于可移植范围。
- 两个工具均为只读，不联网、不写文件。
