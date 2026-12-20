import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Marked } from 'marked'
import katex from 'katex'
import { loadCourse } from '../../src/course.ts'

export type Raw = ReturnType<typeof loadCourse>
type Block = Raw['topics'][number]['blocks'][number]
type Target = 'offline' | 'pages'
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const md = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escape(text),
    image: ({ text }) => escape(text),
    link: ({ text }) => escape(text),
  },
})

function math(tex: string, displayMode: boolean) {
  const html = katex.renderToString(tex.trim(), {
    displayMode,
    trust: false,
    throwOnError: true,
    strict: 'ignore',
  })
  return (
    '<span dir="ltr" class="' +
    (displayMode ? 'formula' : 'inline-math') +
    '">' +
    html.replace(
      /<span class="([^"]*)">([^<>]*[\u0600-\u06FF][^<>]*)<\/span>/g,
      '<span dir="rtl" class="$1 persian-math">$2</span>',
    ) +
    '</span>'
  )
}

// Protect formula and reminder boundaries before GFM parses table pipes,
// emphasis and list indentation. Only generated tokens can re-enter as HTML.
export function rich(source: string, inline = false): string {
  if (/[\uE000\uE001]/.test(source)) throw Error('Reserved Markdown token')
  const tokens: string[] = []
  const masked = source.replace(
    /`([^`\n]+)`|\[\[([a-z][a-z0-9-]*)\|(.+?)\]\]|\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\n])+?)\$/g,
    (_, code, id, label, display, formula) => {
      const html =
        code !== undefined
          ? '<code>' + escape(code) + '</code>'
          : id
            ? '<button type="button" class="reminder" data-reminder="' +
              id +
              '" aria-haspopup="dialog">' +
              rich(label, true) +
              '</button>'
            : math(display ?? formula, display != null)
      return '\uE000' + (tokens.push(html) - 1) + '\uE001'
    },
  )
  const out = inline ? md.parseInline(masked, { async: false }) : md.parse(masked, { async: false })
  return out
    .replace(/<table>/g, '<div class="table-scroll" role="region" aria-label="جدول" tabindex="0"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/\uE000(\d+)\uE001/g, (_, n) => tokens[+n])
}
function parts(b: Block, text: string) {
  const groups = text.split(/(?=^\*\*(?:روایت )?(?:مالک|هرشتاین)\s*\()/m)
  if (b.origin !== 'book') return [{ label: '', html: rich(text) }]
  if (!b.id.endsWith('-books')) return [{ label: 'مالک', html: rich(text) }]
  if (groups.length > 2 || (b.id.endsWith('-books') && groups.length !== 2))
    throw Error('Book headings changed: ' + b.id)
  return groups.map((g) => ({
    label: /^\*\*(?:روایت )?هرشتاین/.test(g) ? 'هرشتاین' : 'مالک',
    html: rich(g),
  }))
}
const pages = (b: Block) => b.refs.map((r) => r.printedPage ?? r.pdfPage)
export function pack(course: Raw, target: Target, read: (file: string) => string) {
  const allowed = (x: { review: string; visibility?: string }) =>
    x.review === 'approved' && (target === 'offline' || x.visibility !== 'local')
  const topics = course.topics.map((t) => ({
    id: t.id,
    title: t.title,
    blocks: t.blocks.filter(allowed).map((b) => ({
      id: b.id,
      title: b.title,
      kind: b.kind,
      origin: b.origin,
      parent: b.forBlockId,
      reminder: b.reminderId,
      figure: b.figure,
      pages: pages(b),
      parts: parts(b, read(b.body)),
    })),
  }))
  const glossary = course.glossary
    .filter(allowed)
    .map((g) => ({
      id: g.id,
      term: rich(g.term, true),
      summary: rich(g.summary, true),
      source: g.sourceBlockId,
    }))
  const exercises = course.exercises.filter(allowed).map((e) => ({
    id: e.id,
    topicId: e.topicId,
    number: e.number,
    difficulty: e.difficulty,
    reminders: e.reminderIds,
    question:
      e.publicMode === 'reference' && target === 'pages'
        ? rich(
            'صورت تمرین ' +
              e.number +
              ' را در کتاب فرالی، صفحهٔ ' +
              (e.refs[0].printedPage ?? e.refs[0].pdfPage) +
              ' ببینید.',
          )
        : rich(read(e.question)),
    hints: e.hints.map((h) => rich(h)),
    solution: rich(read(e.solution)),
    analysis: rich(e.analysis),
  }))
  const result = { topics, glossary, exercises }
  const blocks = topics.flatMap((t) => t.blocks)
  const ids = new Set([...blocks, ...glossary].map((x) => x.id))
  const check = (id?: string) => {
    if (id && !ids.has(id)) throw Error('Missing published target ' + id)
  }
  blocks.forEach((b) => {
    check(b.parent)
    check(b.reminder)
  })
  glossary.forEach((g) => check(g.source))
  exercises.forEach((e) => e.reminders.forEach(check))
  for (const m of JSON.stringify(result).matchAll(/data-reminder=\\"([a-z0-9-]+)\\"/g)) check(m[1])
  return result
}
export function compile(root: string, target: Target) {
  const course = loadCourse(root)
  return pack(course, target, (file) => {
    if (file.startsWith('local/') && target === 'pages') throw Error('Private path')
    return readFileSync(join(root, file.startsWith('local/') ? '' : 'content', file), 'utf8').replaceAll(
      '\r\n',
      '\n',
    )
  })
}
export type Course = ReturnType<typeof pack>
