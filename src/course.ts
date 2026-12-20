import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { id, text, positive, readJSON, parse, sourceList } from './data.ts'
import { checkMath } from './math.ts'

const ref = z.strictObject({
  sourceId: id, pdfPage: positive, printedPage: positive.nullable(), region: text
})
const review = z.enum(['draft', 'needs-review', 'approved'])
const figure = z.strictObject({
  type: z.literal('modular-walk'), modulus: positive.max(1000), steps: z.array(positive).min(1)
}).refine(f => f.steps.every(n => n < f.modulus), 'step must be smaller than modulus')

const block = z.strictObject({
  id, title: text,
  kind: z.enum(['definition', 'theorem', 'proof', 'example', 'counterexample', 'explanation', 'reminder', 'figure', 'table']),
  origin: z.enum(['notes', 'book', 'authored']), refs: z.array(ref),
  review, visibility: z.enum(['public', 'local']),
  body: z.string().regex(/^(local\/)?topics\/[a-z0-9-]+\.md$/),
  requires: z.array(id), relatedIds: z.array(id), reminderId: id.optional(), figure: figure.optional()
}).superRefine((b, ctx) => {
  if (b.origin !== 'authored' && !b.refs.length)
    ctx.addIssue({code:'custom',path:['refs'],message:'missing source'})
  if ((b.kind === 'figure') !== Boolean(b.figure))
    ctx.addIssue({code:'custom',path:['figure'],message:'figure specification mismatch'})
  if ((b.visibility === 'local') !== b.body.startsWith('local/'))
    ctx.addIssue({code:'custom',path:['body'],message:'visibility mismatch'})
})

const exercise = z.strictObject({
  id, topicId: id, refs: z.array(ref).min(1), number: text,
  difficulty: positive.max(3), reminderId: id,
  question: z.string().regex(/^(local\/)?exercises\/[a-z0-9-]+\.md$/),
  hints: z.tuple([text, text]), solution: z.string().regex(/^exercises\/[a-z0-9-]+\.md$/),
  analysis: text, review, publicMode: z.enum(['full','reference']), referenceReason: text.optional()
}).superRefine((ex,ctx) => {
  if (ex.question === ex.solution)
    ctx.addIssue({code:'custom',path:['solution'],message:'question and solution must be separate files'})
  if (ex.publicMode === 'reference' && !ex.referenceReason)
    ctx.addIssue({code:'custom',path:['referenceReason'],message:'explain reference mode'})
  if ((ex.publicMode === 'reference') !== ex.question.startsWith('local/'))
    ctx.addIssue({code:'custom',path:['question'],message:'publicMode does not match question path'})
})

export const courseSchema = z.strictObject({
  schemaVersion: z.literal(1),
  topics: z.array(z.strictObject({id, title:text, blocks:z.array(block).min(1)})),
  exercises: z.array(exercise)
})

export function modularWalk(modulus: number, step: number): number[] {
  parse(figure, {type:'modular-walk', modulus, steps:[step]}, 'figure')
  const result = [0]
  for (let n = step; n !== 0; n = (n + step) % modulus) result.push(n)
  return result
}

function checkText(value: string, context: string, approved: boolean) {
  if (approved && value.includes('[?]')) throw new Error(context + ': unresolved marker [?]')
  checkMath(value, context)
}

export function validateCourse(raw: unknown, sources: unknown, root: string) {
  const course = parse(courseSchema, raw, 'course.json')
  const catalog = parse(sourceList, sources, 'sources.json')
  const entries = course.topics.flatMap(t => t.blocks)
  const blocks = new Map(entries.map(b => [b.id,b]))
  const ids = new Set<string>()
  for (const item of [...course.topics, ...entries, ...course.exercises]) {
    if (ids.has(item.id)) throw new Error('course.json: duplicate id ' + item.id)
    ids.add(item.id)
    if ('title' in item)
      checkText(item.title, 'content/course.json ' + item.id + '.title', !('review' in item) || item.review === 'approved')
    if ('refs' in item) for (const r of item.refs) {
      const source = catalog.find(s => s.sourceId === r.sourceId)
      if (!source || r.pdfPage > source.pages)
        throw new Error(item.id + ': invalid sourceId or pdfPage ' + r.sourceId + '/' + r.pdfPage)
    }
  }
  function target(from: string, key: string, kind?: string) {
    const dest = blocks.get(key)
    if (!dest || (kind && dest.kind !== kind))
      throw new Error(from + ': missing ' + (kind ?? 'block') + ' ' + key)
    return dest
  }
  function checkBody(path: string, approved: boolean) {
    const file = join(root, path.startsWith('local/') ? '' : 'content', path)
    const body = parse(text, readFileSync(file, 'utf8'), file)
    checkText(body, file, approved)
    const rest = body.replace(/\[\[([a-z][a-z0-9-]*)\|([^\[\]\n]+)\]\]/g, (_, key) => {
      const def = target(file, key)
      if (!def.reminderId) throw new Error(file + ': missing reminder for ' + key)
      return ''
    })
    if (rest.includes('[[') || rest.includes(']]')) throw new Error(file + ': malformed reminder link')
  }

  const visited = new Set<string>()
  const active = new Set<string>()
  function visit(key: string) {
    if (active.has(key)) throw new Error('prerequisite cycle at ' + key)
    if (visited.has(key)) return
    active.add(key)
    for (const next of target('course', key).requires) visit(target(key, next).id)
    visited.add(key)
    active.delete(key)
  }
  for (const b of entries) {
    visit(b.id)
    if (b.reminderId) target(b.id, b.reminderId, 'reminder')
    for (const key of b.relatedIds) target(b.id, key)
    checkBody(b.body, b.review === 'approved')
  }
  let difficulty = 0
  for (const ex of course.exercises) {
    if (!course.topics.some(t => t.id === ex.topicId)) throw new Error(ex.id + ': unknown topicId')
    if (ex.difficulty < difficulty) throw new Error(ex.id + ': difficulty out of order')
    difficulty = ex.difficulty
    target(ex.id, ex.reminderId, 'reminder')
    const approved = ex.review === 'approved'
    const label = 'content/course.json ' + ex.id
    checkBody(ex.question, approved)
    checkBody(ex.solution, approved)
    ex.hints.forEach((hint, i) => checkText(hint, label + '.hints.' + i, approved))
    checkText(ex.analysis, label + '.analysis', approved)
  }
  return course
}

export function loadCourse(root: string) {
  return validateCourse(readJSON(join(root,'content/course.json')),
    readJSON(join(root,'content/sources.json')), root)
}
