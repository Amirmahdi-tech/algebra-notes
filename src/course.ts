import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { hasUnresolvedMarker, id, text, positive, readJSON, parse, sourceList } from './data.ts'
import { checkMath, checkSafeMarkdown } from './math.ts'

const ref = z.strictObject({
  sourceId: id, pdfPage: positive, printedPage: positive.nullable(), region: text
})
const review = z.enum(['draft', 'needs-review', 'approved'])
const visibility = z.enum(['public', 'local'])

const modularWalkFigure = z.strictObject({
  type: z.literal('modular-walk'),
  modulus: positive.max(1000),
  steps: z.array(positive).min(1)
}).refine(f => f.steps.every(n => n < f.modulus), 'step must be smaller than modulus')

const figure = z.discriminatedUnion('type', [
  modularWalkFigure,
  z.strictObject({
    type: z.literal('subgroup-lattice'),
    modulus: positive.max(200)
  }),
  z.strictObject({
    type: z.literal('cayley-isomorphism'),
    leftLabel: text,
    rightLabel: text,
    order: positive.max(12)
  }),
  z.strictObject({
    type: z.literal('direct-product-torus'),
    m: positive.max(30),
    n: positive.max(30),
    startStep: z.tuple([z.int().nonnegative(), z.int().nonnegative()])
  }).refine(f => f.startStep[0] < f.m && f.startStep[1] < f.n, 'startStep must be within (m, n)'),
  z.strictObject({
    type: z.literal('coset-partition'),
    group: z.enum(['zn', 'c-star']),
    modulus: positive.max(100).optional(),
    subgroupOrder: positive.max(100).optional()
  }),
  z.strictObject({
    type: z.literal('symmetry-cosets'),
    group: z.literal('s3'),
    subgroup: z.array(text).min(1)
  })
])

const glossaryEntry = z.strictObject({
  id,
  term: text,
  summary: text,
  sourceBlockId: id.optional(),
  review,
  visibility
})

const block = z.strictObject({
  id, title: text,
  kind: z.enum(['definition', 'theorem', 'corollary', 'proof', 'example', 'counterexample', 'explanation', 'correction', 'reminder', 'figure', 'table']),
  origin: z.enum(['notes', 'book', 'authored']), refs: z.array(ref),
  review, visibility,
  body: z.string().regex(/^(local\/)?topics\/[a-z0-9-]+\.md$/),
  requires: z.array(id), relatedIds: z.array(id),
  forBlockId: id.optional(),
  reminderId: id.optional(),
  figure: figure.optional()
}).superRefine((b, ctx) => {
  if (b.origin !== 'authored' && !b.refs.length)
    ctx.addIssue({code:'custom',path:['refs'],message:'missing source'})
  if ((b.kind === 'figure') !== Boolean(b.figure))
    ctx.addIssue({code:'custom',path:['figure'],message:'figure specification mismatch'})
  if ((b.visibility === 'local') !== b.body.startsWith('local/'))
    ctx.addIssue({code:'custom',path:['body'],message:'visibility mismatch'})
  if (b.forBlockId && b.forBlockId === b.id)
    ctx.addIssue({code:'custom',path:['forBlockId'],message:'block cannot target itself'})
})

const exercise = z.strictObject({
  id, topicId: id, refs: z.array(ref).min(1), number: text,
  difficulty: positive.max(3), reminderIds: z.array(id).min(1),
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
  glossary: z.array(glossaryEntry),
  topics: z.array(z.strictObject({id, title:text, blocks:z.array(block).min(1)})),
  exercises: z.array(exercise)
})

export function modularWalk(modulus: number, step: number): number[] {
  parse(modularWalkFigure, {type:'modular-walk', modulus, steps:[step]}, 'figure')
  const result = [0]
  for (let n = step; n !== 0; n = (n + step) % modulus) result.push(n)
  return result
}

type BoundaryTarget = { id: string; visibility: 'public' | 'local'; review: string }

export function validateCourse(raw: unknown, sources: unknown, root: string) {
  const course = parse(courseSchema, raw, 'course.json')
  const catalog = parse(sourceList, sources, 'sources.json')
  const entries = course.topics.flatMap(t => t.blocks)
  const blocks = new Map(entries.map(b => [b.id, b]))
  const glossary = new Map(course.glossary.map(g => [g.id, g]))
  const topicOrder = new Map(course.topics.map((t, i) => [t.id, i]))
  const ids = new Set<string>()
  for (const item of [...course.glossary, ...course.topics, ...entries, ...course.exercises]) {
    if (ids.has(item.id)) throw new Error('course.json: duplicate id ' + item.id)
    ids.add(item.id)
    if ('refs' in item) for (const r of item.refs) {
      const source = catalog.find(s => s.sourceId === r.sourceId)
      if (!source || r.pdfPage > source.pages)
        throw new Error(item.id + ': invalid sourceId or pdfPage ' + r.sourceId + '/' + r.pdfPage)
    }
  }

  function checkBoundary(ownerLabel: string, ownerVisibility: 'public' | 'local', ownerApproved: boolean, dest: BoundaryTarget) {
    if (ownerVisibility === 'public' && dest.visibility === 'local')
      throw new Error(ownerLabel + ': public content cannot reference local item ' + dest.id)
    if (ownerApproved && dest.review !== 'approved')
      throw new Error(ownerLabel + ': approved content cannot reference unapproved item ' + dest.id)
  }

  function targetBlock(from: string, key: string, kind?: string) {
    const dest = blocks.get(key)
    if (!dest || (kind && dest.kind !== kind))
      throw new Error(from + ': missing ' + (kind ?? 'block') + ' ' + key)
    return dest
  }

  function resolveReminderTarget(from: string, key: string): BoundaryTarget {
    const entry = glossary.get(key)
    if (entry) return entry
    const blk = blocks.get(key)
    if (blk && blk.kind === 'reminder') return blk
    throw new Error(from + ': missing reminder or glossary entry ' + key)
  }

  function resolveLinkTarget(from: string, key: string): { target: BoundaryTarget; reminder?: BoundaryTarget } {
    const entry = glossary.get(key)
    if (entry) return { target: entry }
    const def = blocks.get(key)
    if (!def) throw new Error(from + ': missing block or glossary entry ' + key)
    if (!def.reminderId) throw new Error(from + ': missing reminder for ' + key)
    const reminder = resolveReminderTarget(from, def.reminderId)
    return { target: def, reminder }
  }

  function checkRichText(value: string, context: string, ownerVisibility: 'public' | 'local', ownerApproved: boolean) {
    if (ownerApproved && hasUnresolvedMarker(value))
      throw new Error(context + ': unresolved marker [?]')
    checkMath(value, context)
    checkSafeMarkdown(value, context)
    const rest = value.replace(/\[\[([a-z][a-z0-9-]*)\|((?:(?!\]\]|\n).)+)\]\]/g, (_, key: string) => {
      const { target, reminder } = resolveLinkTarget(context, key)
      checkBoundary(context, ownerVisibility, ownerApproved, target)
      if (reminder) checkBoundary(context, ownerVisibility, ownerApproved, reminder)
      return ''
    })
    if (rest.includes('[[') || rest.includes(']]'))
      throw new Error(context + ': malformed reminder link')
  }

  function checkBody(path: string, ownerVisibility: 'public' | 'local', ownerApproved: boolean) {
    const file = join(root, path.startsWith('local/') ? '' : 'content', path)
    const body = parse(text, readFileSync(file, 'utf8'), file)
    checkRichText(body, file, ownerVisibility, ownerApproved)
  }

  for (const t of course.topics) {
    checkRichText(t.title, 'content/course.json ' + t.id + '.title', 'public', true)
  }

  for (const g of course.glossary) {
    const approved = g.review === 'approved'
    const label = 'content/course.json ' + g.id
    checkRichText(g.term, label + '.term', g.visibility, approved)
    checkRichText(g.summary, label + '.summary', g.visibility, approved)
    if (g.sourceBlockId) {
      const dest = targetBlock(g.id, g.sourceBlockId)
      checkBoundary(g.id, g.visibility, approved, dest)
    }
  }

  const visited = new Set<string>()
  const active = new Set<string>()
  function visit(key: string) {
    if (active.has(key)) throw new Error('prerequisite cycle at ' + key)
    if (visited.has(key)) return
    active.add(key)
    for (const next of targetBlock('course', key).requires) visit(targetBlock(key, next).id)
    visited.add(key)
    active.delete(key)
  }

  function checkForBlockChain(startId: string) {
    const seen = new Set<string>([startId])
    let cur = blocks.get(startId)?.forBlockId
    while (cur) {
      if (seen.has(cur)) throw new Error('forBlockId cycle at ' + cur)
      seen.add(cur)
      cur = targetBlock(startId, cur).forBlockId
    }
  }

  const seenBodies = new Set<string>()
  for (const b of entries) {
    if (seenBodies.has(b.body)) throw new Error('course.json: duplicate body path ' + b.body)
    seenBodies.add(b.body)
    const approved = b.review === 'approved'
    checkRichText(b.title, 'content/course.json ' + b.id + '.title', b.visibility, approved)
    visit(b.id)
    for (const key of b.requires) {
      checkBoundary(b.id, b.visibility, approved, targetBlock(b.id, key))
    }
    if (b.forBlockId) {
      const dest = targetBlock(b.id, b.forBlockId)
      checkForBlockChain(b.id)
      checkBoundary(b.id, b.visibility, approved, dest)
    }
    if (b.reminderId) {
      const rem = resolveReminderTarget(b.id, b.reminderId)
      checkBoundary(b.id, b.visibility, approved, rem)
    }
    for (const key of b.relatedIds) {
      checkBoundary(b.id, b.visibility, approved, targetBlock(b.id, key))
    }
    checkBody(b.body, b.visibility, approved)
  }

  let lastTopicIdx = -1
  let lastDifficulty = 0
  for (const ex of course.exercises) {
    const idx = topicOrder.get(ex.topicId)
    if (idx === undefined) throw new Error(ex.id + ': unknown topicId')
    if (idx < lastTopicIdx) throw new Error(ex.id + ': topic order out of order')
    if (idx > lastTopicIdx) {
      lastTopicIdx = idx
      lastDifficulty = 0
    }
    if (ex.difficulty < lastDifficulty) throw new Error(ex.id + ': difficulty out of order')
    lastDifficulty = ex.difficulty

    const approved = ex.review === 'approved'
    const label = 'content/course.json ' + ex.id
    for (const rid of ex.reminderIds) {
      const rem = resolveReminderTarget(ex.id, rid)
      checkBoundary(ex.id, 'public', approved, rem)
    }
    checkBody(ex.question, ex.publicMode === 'full' ? 'public' : 'local', approved)
    checkBody(ex.solution, 'public', approved)
    ex.hints.forEach((hint, i) => checkRichText(hint, label + '.hints.' + i, 'public', approved))
    checkRichText(ex.analysis, label + '.analysis', 'public', approved)
  }
  return course
}

export function loadCourse(root: string) {
  return validateCourse(readJSON(join(root,'content/course.json')),
    readJSON(join(root,'content/sources.json')), root)
}
