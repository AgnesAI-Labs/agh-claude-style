/**
 * agh-claude-style 的浏览器端入口：把 Claude 风格配色的作用域属性写到文档上，
 * 让随包的 claude-style.css 生效。样式本身在 client/claude-style.css 里，
 * 由 clientDescriptors 的 styles 字段加载，这里不注入任何标签。
 */
export function apply(ctx, config) {
  const doc =
    typeof document === 'undefined'
      ? null
      : document

  if (!doc) return

  const attribute = typeof config?.publicConfig?.attribute === 'string' ? config.publicConfig.attribute : 'data-agh-claude-style'
  const palette = typeof config?.publicConfig?.palette === 'string' ? config.publicConfig.palette : 'claude'

  const root = doc.documentElement
  if (!root) return

  root.setAttribute(attribute, '')
  root.setAttribute('data-agh-claude-palette', palette)

  ctx?.effect?.(() => {
    root.removeAttribute(attribute)
    root.removeAttribute('data-agh-claude-palette')
  })
}

export default apply
