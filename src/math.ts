import katex from 'katex'

// Course Markdown reserves single and double dollar delimiters for math.
export function checkMath(text: string, location: string): void {
  let open: { delimiter: string; start: number } | undefined
  for (const match of text.matchAll(/\\[\s\S]|\$+/g)) {
    const token = match[0]
    if (token.startsWith('\\')) continue
    if (token.length > 2 || (open && token !== open.delimiter))
      throw new Error(location + ': inconsistent math delimiters')
    if (!open) {
      open = { delimiter: token, start: match.index + token.length }
      continue
    }
    // JSON can silently turn a single TeX backslash into a tab, form feed or newline.
    const raw = text.slice(open.start, match.index).replaceAll('\r\n', '\n')
    if (/[\b\t\f\r]/.test(raw) || (token === '$' && raw.includes('\n')))
      throw new Error(location + ': check JSON escapes and keep inline math on one line')
    if (token === '$$' && /(?:^|[^\n])\n(?:eq|ot|abla)(?=\s|$|[\\{}\[\]()=<>+\-*/,.;:])/.test(raw))
      throw new Error(location + ': check JSON escapes (possible single-backslash \\neq/\\not/\\nabla inside display math)')
    if (/[\u06F0-\u06F9\u0660-\u0669]/.test(raw))
      throw new Error(location + ': use ASCII digits (0-9) inside math formulas')
    const formula = raw.trim()
    if (!formula) throw new Error(location + ': empty math')
    try {
      katex.renderToString(formula, { displayMode: token === '$$', throwOnError: true, trust: false, strict: 'ignore' })
    } catch (err) {
      throw new Error(location + ': ' + String(err))
    }
    open = undefined
  }
  if (open) throw new Error(location + ': unclosed math')
}

export function checkSafeMarkdown(value: string, location: string): void {
  if (/^\s*(?:```|~~~)/m.test(value))
    throw new Error(location + ': code blocks are not allowed in course content')
  if (/<\s*(?:script|iframe|object|embed|style|svg)\b/i.test(value) || /<[a-z][^>]*\son[a-z]+\s*=/i.test(value))
    throw new Error(location + ': executable HTML is not allowed in course content')
}
