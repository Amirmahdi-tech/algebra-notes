import { block, all } from './index'
export type Position = { id: string; offset: number; paragraph?: number; delta?: number }
type Progress = { last?: Position; done: string[]; lessonStream?: boolean; practiceStream?: boolean }
const key = 'algebra.part3.v1'
let available = true
function load(): Progress {
  try {
    const x = JSON.parse(localStorage.getItem(key) ?? '{}')
    return {
      lessonStream: x?.lessonStream !== false,
      practiceStream: x?.practiceStream !== false,
      last: x?.last && block(x.last.id) && Number.isFinite(x.last.offset) ? x.last : undefined,
      done: all.filter((b) => Array.isArray(x?.done) && x.done.includes(b.id)).map((b) => b.id),
    }
  } catch {
    available = false
    return { done: [] }
  }
}
export const saved = load()
export const persistent = () => available
export function save(update: Partial<Progress>) {
  Object.assign(saved, update)
  try {
    localStorage.setItem(key, JSON.stringify(saved))
  } catch {
    if (available) {
      available = false
      dispatchEvent(new Event('no-storage'))
    }
  }
}
export function visibleLesson(fallback: string) {
  return visibleSection('lesson', fallback)
}
export function visibleSection(kind: 'lesson' | 'exercise', fallback: string) {
  const sections = document.querySelectorAll<HTMLElement>('[data-' + kind + ']')
  if (!sections.length) return fallback
  const last = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1
  const line = Math.max(110, innerHeight * 0.28)
  for (const el of sections) {
    if (!last && el.getBoundingClientRect().bottom > line) return el.dataset[kind]!
  }
  return sections[sections.length - 1].dataset[kind]!
}
function article(id: string) {
  return document.getElementById(id)?.closest<HTMLElement>('[data-lesson]')
}
function paragraphs(id: string) {
  return Array.from(
    article(id)?.querySelectorAll<HTMLElement>(
      ':scope > section .rich > :is(p,ul,ol,blockquote), :scope > section h2, :scope > section .correction',
    ) ?? [],
  )
}
export function position(id: string): Position {
  const nodes = paragraphs(id)
  const paragraph = nodes.findIndex(
    (n) =>
      n.getBoundingClientRect().bottom >
      (innerWidth > 1000 && article(id)?.querySelector('.tools') ? 150 : 90),
  )
  const anchor = nodes[paragraph]?.getBoundingClientRect()
  if (!anchor || anchor.top > Math.min(235, innerHeight * 0.55))
    return { id, offset: scrollY, paragraph: -1, delta: article(id)?.getBoundingClientRect().top }
  return { id, offset: window.scrollY, paragraph, delta: anchor.top }
}
export function restore(p: Position) {
  const node =
    p.paragraph === -1
      ? article(p.id)
      : p.paragraph === undefined
        ? undefined
        : paragraphs(p.id)[p.paragraph]
  scrollTo(
    0,
    node && Number.isFinite(p.delta) ? scrollY + node.getBoundingClientRect().top - p.delta! : p.offset,
  )
}
