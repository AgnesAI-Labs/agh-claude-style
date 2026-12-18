import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// agh-claude-style：claude-style 的配色方案（palette）在 AGH 上的可移植部分。
//
// 上游是一套 Claude Code Desktop 风格的 Web 皮肤：浏览器端由皮肤 DOM 补丁改写宿主页面，
// 宿主进程里靠私有路由下发 CSS/JS 资源，两者都绑定在 上游宿主自身的 Web 客户端契约上。
// AGH 侧可移植且可验证的部分是它的配色数据（tokens.json 的 palette.cards：六套方案的
// 强调色、画布、正文、行内代码、链接、侧栏与气泡色，区分明暗两态）与据此生成的 CSS 变量。
// 因此这里提供两个只读工具：一张配色清单，以及可直接粘贴到 Web 界面的 CSS 片段；
// 浏览器皮肤作为 client 资源随包发布（client/claude-style.css），由 clientDescriptors 加载。
//
// 全部逻辑在本地完成：只读随包 palettes.json，不联网、不写文件。

const Kind = Symbol.for('TypeBox.Kind')

const str = (options = {}) => ({ [Kind]: 'String', type: 'string', ...options })
const obj = (properties, required = []) => ({
  [Kind]: 'Object',
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PALETTE_FILE = path.join(HERE, 'palettes.json')

const READ_ONLY = {
  isReadOnly: true,
  isDestructive: false,
  isConcurrencySafe: true,
  isOpenWorld: false,
}

function text(body) {
  return { content: [{ type: 'text', text: body }] }
}

function failure(message) {
  return { content: [{ type: 'text', text: message }], isError: true }
}

function loadPalettes() {
  const parsed = JSON.parse(readFileSync(PALETTE_FILE, 'utf8'))
  const palettes = Array.isArray(parsed?.palettes) ? parsed.palettes : []
  return palettes.filter((item) => item && typeof item.id === 'string')
}

function side(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return { light: value.light ?? '', dark: value.dark ?? '' }
  }
  return { light: typeof value === 'string' ? value : '', dark: typeof value === 'string' ? value : '' }
}

function describe(palette) {
  const canvas = side(palette.canvas)
  const label = side(palette.text)
  const code = side(palette.code)
  const link = side(palette.link)
  const lines = [
    `${palette.id} · ${palette.name}`,
    `  ${palette.description ?? ''}`,
    `  accent: ${palette.accent ?? ''}`,
    `  canvas: light ${canvas.light} / dark ${canvas.dark}`,
    `  text:   light ${label.light} / dark ${label.dark}`,
    `  code:   light ${code.light} / dark ${code.dark}`,
    `  link:   light ${link.light} / dark ${link.dark}`,
    `  edges:  ${palette.edges ?? ''}, logo ink: ${palette.logoInk ?? ''}`,
  ]
  const sidebar = side(palette.sidebar)
  if (sidebar.light || sidebar.dark) {
    lines.push(`  sidebar: light ${sidebar.light} / dark ${sidebar.dark}`)
  }
  return lines.join('\n')
}

const DARK_MEDIA = '@media (prefers-color-scheme: dark)'
const RADIUS = '12px'
const SHADOW = {
  light: '0 1px 2px rgba(22, 22, 22, 0.06), 0 8px 24px rgba(22, 22, 22, 0.04)',
  dark: '0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.28)',
}

function declarations(palette, theme) {
  const canvas = side(palette.canvas)
  const label = side(palette.text)
  const code = side(palette.code)
  const link = side(palette.link)
  const sidebar = side(palette.sidebar)
  const bubble = side(palette.bubble)
  return [
    `  --agh-claude-accent: ${palette.accent ?? ''};`,
    `  --agh-claude-canvas: ${canvas[theme]};`,
    `  --agh-claude-label: ${label[theme]};`,
    `  --agh-claude-code: ${code[theme]};`,
    `  --agh-claude-link: ${link[theme]};`,
    sidebar[theme] ? `  --agh-claude-sidebar: ${sidebar[theme]};` : null,
    bubble[theme] ? `  --agh-claude-bubble: ${bubble[theme]};` : null,
    `  --agh-claude-radius: ${RADIUS};`,
    `  --agh-claude-shadow: ${SHADOW[theme]};`,
    `  color-scheme: ${theme};`,
  ].filter(Boolean)
}

// 浅色块是顶层限定规则；深色块必须是 @media 内的一条限定规则——
// 声明不能直接写在 @media 里，选择器也不能出现在媒体前置条件中，否则整块会被 CSS 解析器丢弃。
function cssFor(palette, attribute) {
  const scope = attribute ? `[data-agh-claude-palette="${palette.id}"]` : ':root'
  const light = declarations(palette, 'light')
  const dark = declarations(palette, 'dark').map((line) => `  ${line}`)
  return [
    `/* ${palette.name} · ${palette.id} */`,
    `${scope} {`,
    ...light,
    '}',
    '',
    `${DARK_MEDIA} {`,
    `  ${scope} {`,
    ...dark,
    '  }',
    '}',
    '',
  ].join('\n')
}

function findPalette(palettes, id) {
  const wanted = String(id ?? '').trim().toLowerCase()
  return palettes.find((item) => item.id.toLowerCase() === wanted) ?? null
}

export const main = {
  name: 'agh-claude-style',
  apply(ctx, config = {}) {
    const palettes = loadPalettes()

    ctx.tools.register({
      name: 'claude_style_palettes',
      description:
        'List the Claude Code Desktop style palettes bundled with this plugin (claude, deepseek, parchment, forest, dusk, rose) with their accent, canvas, text, code and link colours for light and dark appearance. Pass a palette id to print only that one.',
      parameters: obj({
        palette: str({ description: 'Optional palette id, such as "claude", "parchment" or "rose".' }),
      }),
      meta: { ...READ_ONLY, isOpenWorld: false },
      async execute(args) {
        const wanted = typeof args?.palette === 'string' ? args.palette.trim() : ''
        if (wanted) {
          const found = findPalette(palettes, wanted)
          if (!found) {
            const ids = palettes.map((item) => item.id).join(', ')
            return failure(`未知配色 "${wanted}"。可用配色：${ids}`)
          }
          return text(describe(found))
        }
        if (palettes.length === 0) {
          return failure('插件未携带配色数据（palettes.json 为空）。')
        }
        return text(palettes.map(describe).join('\n\n'))
      },
    })

    ctx.tools.register({
      name: 'claude_style_css',
      description:
        'Emit the CSS custom properties of one Claude Code Desktop style palette (light and dark blocks) so they can be pasted into a web page or another plugin stylesheet. Read-only: it renders text and writes nothing.',
      parameters: obj(
        {
          palette: str({ description: 'Palette id to render, such as "claude" or "forest".' }),
          scoped: { [Kind]: 'Boolean', type: 'boolean', description: 'Scope the block to [data-agh-claude-palette="<id>"] instead of :root.' },
        },
        ['palette'],
      ),
      meta: { ...READ_ONLY, isOpenWorld: false },
      async execute(args) {
        const wanted = typeof args?.palette === 'string' ? args.palette.trim() : ''
        if (!wanted) return failure('需要指定配色 id，例如 "claude"。')
        const found = findPalette(palettes, wanted)
        if (!found) {
          const ids = palettes.map((item) => item.id).join(', ')
          return failure(`未知配色 "${wanted}"。可用配色：${ids}`)
        }
        const scoped = args?.scoped === true
        return text(cssFor(found, scoped))
      },
    })

    const skillBody = readFileSync(path.join(HERE, 'skills', 'claude-style-theming', 'SKILL.md'), 'utf8')
    ctx.skills.register({
      name: 'claude-style-theming',
      description:
        'Apply and customise the Claude Code Desktop style palettes (claude, deepseek, parchment, forest, dusk, rose) on an AGH web surface.',
      body: skillBody,
    })
  },
}

export default main
