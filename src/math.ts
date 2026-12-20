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
    const formula = raw.trim()
    if (!formula) throw new Error(location + ': empty math')
    try {
      katex.renderToString(formula, { displayMode: token === '$$', throwOnError: true, trust: false })
    } catch (err) {
      throw new Error(location + ': ' + String(err))
    }
    open = undefined
  }
  if (open) throw new Error(location + ': unclosed math')
}
