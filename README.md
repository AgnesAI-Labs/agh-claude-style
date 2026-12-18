# agh-claude-style

Claude Code Desktop 风格配色，作为 AGH 社区插件发布：六套配色方案、两个只读工具、一份技能，外加随包发布的浏览器皮肤样式。

## 来源与范围

上游 `claude-style@0.23.4` 是 上游宿主 Web 客户端的整页皮肤：浏览器端改写宿主 DOM，宿主进程里用私有路由下发 CSS/JS，安装走 上游宿主的 bundle patch。这些机制绑定 上游宿主自身，不属于可移植范围。

本插件取其中可移植且有数据依据的部分——`packages/client/src/theme/tokens.json` 的 `palette.cards`：

| id | 名称 | 强调色 | 画布（浅 / 深） |
| --- | --- | --- | --- |
| `claude` | Claude | `#d97757` | `#ffffff` / `#191919` |
| `deepseek` | DeepSeek | `#4d6bfe` | `#fbfcff` / `#13161d` |
| `parchment` | 羊皮纸 | `#b5673a` | `#f7f1e3` / `#1d1a16` |
| `forest` | 森林 | `#3f8f6f` | `#f7fbf7` / `#151a17` |
| `dusk` | 暮色 | `#8a6ae6` | `#faf8ff` / `#18161f` |
| `rose` | 蔷薇 | `#d4577c` | `#fdf1f2` / `#1d1618` |

## 提供的能力

- 工具 `claude_style_palettes`：列出全部配色，或按 `palette` 参数查看单套方案的明暗色值。
- 工具 `claude_style_css`：把某套配色渲染成 `--agh-claude-*` CSS 变量块（含深色媒体查询），可 `scoped` 限定到 `[data-agh-claude-palette="<id>"]` 子树。
- 技能 `claude-style-theming`：套用、切换与自定义配色的步骤。
- 浏览器皮肤：`client/claude-style.css` 由 `clientDescriptors` 加载，六套配色各有浅色与深色（`prefers-color-scheme: dark`）变量块，`client/index.js` 把 `publicConfig.palette` 写的 id 落到 `data-agh-claude-palette` 上；默认 `claude`，改成 `deepseek`、`parchment`、`forest`、`dusk`、`rose` 即可整套切换。

两个工具均为只读、离线、结果可复现；不写文件、不发起网络请求。

## 用法

```js
// 列出全部配色
await tools.call('claude_style_palettes', {})

// 生成 claude 配色的 CSS，并限定在子树内
await tools.call('claude_style_css', { palette: 'claude', scoped: true })
```

## 许可

MIT，见 `LICENSE`。配色数据来自上游仓库 `Nwflower/claude-style`（MIT）。
