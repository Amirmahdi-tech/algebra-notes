import { createHash } from 'node:crypto'
import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { hasUnresolvedMarker, id, parse, positive, readJSON, sourceList, text } from './data.ts'
import { checkMath } from './math.ts'

export const textSegmentKind = z.enum(['definition','theorem','proof','example','exercise','text','figure'])
const rotation = z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)])
const continuation = {
  continuesFrom: positive.optional(), continuesTo: positive.optional()
}
const selection = z.strictObject({
  pdfPage: positive,
  scope: text,
  minTables: positive.optional(),
  rotate: rotation.optional(),
  continuesFrom: positive.optional(),
  continuesFromKind: textSegmentKind.optional(),
  continuesTo: positive.optional(),
  continuesToKind: textSegmentKind.optional()
}).superRefine((spec, ctx) => {
  if (spec.continuesFromKind && !spec.continuesFrom)
    ctx.addIssue({ code: 'custom', path: ['continuesFromKind'], message: 'continuesFromKind requires continuesFrom' })
  if (spec.continuesToKind && !spec.continuesTo)
    ctx.addIssue({ code: 'custom', path: ['continuesToKind'], message: 'continuesToKind requires continuesTo' })
})
const jobSchema = z.strictObject({
  sourceId: id, instructionVersion: positive, pages: z.array(selection).min(1)
})
const segment = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: textSegmentKind,
    region: text, markdown: text, ...continuation
  }),
  z.strictObject({
    kind: z.literal('table'), region: text, caption: text.optional(),
    rows: z.array(z.array(text).min(2)).min(2)
  })
])

export const pageSchema = z.strictObject({
  sourceId: id, pdfPage: positive, printedPage: positive.nullable(),
  inputKey: z.string().regex(/^[a-f0-9]{64}$/),
  segments: z.array(segment).min(1), issues: z.array(text)
})
type Expected = Omit<z.infer<typeof selection>, 'scope'> & {sourceId: string; inputKey: string}
export function validatePage(raw: unknown, expected: Expected) {
  const page = parse(pageSchema, raw, 'p' + expected.pdfPage)
  for (const key of ['sourceId','pdfPage','inputKey'] as const)
    if (page[key] !== expected[key]) throw new Error('unexpected ' + key)
  for (const [key, kindKey] of [['continuesFrom','continuesFromKind'], ['continuesTo','continuesToKind']] as const) {
    const reqPage = expected[key]
    const reqKind = expected[kindKey]
    if (reqPage && !page.segments.some(s =>
      s.kind !== 'table' && (!reqKind || s.kind === reqKind) && s[key] === reqPage))
      throw new Error('missing ' + (reqKind ?? 'segment') + ' ' + key + ' ' + reqPage)
  }
  let tables = 0
  for (const [i, part] of page.segments.entries()) {
    const label = 'p' + page.pdfPage + ' segments.' + i
    if (part.kind === 'table') {
      tables++
      if (!part.rows.every(row => row.length === part.rows[0]!.length))
        throw new Error(label + ': unequal rows')
      if (part.caption) checkMath(part.caption, label + '.caption')
      part.rows.forEach((row,r) => row.forEach((cell,c) => checkMath(cell,label + '.rows.' + r + '.' + c)))
    } else {
      if ((part.continuesFrom && part.continuesFrom !== page.pdfPage-1) ||
          (part.continuesTo && part.continuesTo !== page.pdfPage+1))
        throw new Error(label + ': invalid continuation')
      checkMath(part.markdown, label)
    }
  }
  if (tables < (expected.minTables ?? 0)) throw new Error('missing table on page ' + page.pdfPage)
  if (!page.issues.length && hasUnresolvedMarker(JSON.stringify(page.segments)))
    throw new Error('unknown symbol requires issues')
  return page
}

// The largest book is hundreds of MB. Keep memory bounded while verifying its edition.
export function verifySource(path: string, source: z.infer<typeof sourceList>[number]) {
  const mismatch = () => new Error('Source identity changed: ' + path)
  if (statSync(path).size !== source.bytes) throw mismatch()
  const fd = openSync(path, 'r')
  const hash = createHash('sha256')
  const chunk = Buffer.alloc(1024 * 1024)
  try {
    let n
    while ((n = readSync(fd, chunk)) > 0) hash.update(chunk.subarray(0, n))
  } finally {
    closeSync(fd)
  }
  if (hash.digest('hex') !== source.sha256) throw mismatch()
}

function stateOf(file: string, expected: Expected) {
  if (!existsSync(file)) return {state: 'pending' as const, issues: []}
  try {
    const raw = readJSON(file)
    if (raw && typeof raw === 'object' && 'inputKey' in raw && raw.inputKey !== expected.inputKey)
      return {state: 'stale' as const, issues: ['inputKey changed. Keep the old file for comparison.']}
    const page = validatePage(raw, expected)
    return {state: page.issues.length ? 'review' as const : 'ready' as const, issues: page.issues}
  } catch (error) {
    return {state:'invalid' as const, issues:[String(error)]}
  }
}

export function inspectJob(root: string, jobId: string) {
  parse(id,jobId,'job id')
  const jobFile = join(root,'jobs',jobId + '.json')
  const job = parse(jobSchema,readJSON(jobFile),jobFile)
  const catalog = parse(sourceList,readJSON(join(root,'content/sources.json')),'sources.json')
  const source = catalog.find(s => s.sourceId === job.sourceId)
  if (!source) throw new Error('Unknown sourceId ' + job.sourceId)
  if (source.sourceId !== 'notes' && job.pages.length >= source.pages)
    throw new Error('Select only relevant book pages')
  verifySource(join(root,'Resources',source.file),source)
  const seen = new Set<number>()
  const pages = job.pages.map(spec => {
    const num = spec.pdfPage
    if (seen.has(num) || num > source.pages) throw new Error('Invalid or duplicate pdfPage ' + num)
    seen.add(num)
    if ((spec.continuesFrom && spec.continuesFrom !== num-1) ||
        (spec.continuesTo && (spec.continuesTo !== num+1 || num === source.pages)))
      throw new Error('Invalid continuation for pdfPage ' + num)
    const inputKey = createHash('sha256')
      .update(JSON.stringify([job.sourceId,source.sha256,job.instructionVersion,spec])).digest('hex')
    const name = 'p' + String(num).padStart(3,'0')
    const output = 'work/ocr/' + jobId + '/' + name + '.json'
    const image = 'work/images/' + jobId + '/' + name + '.png'
    const expected = {...spec, sourceId:job.sourceId, inputKey}
    return {...expected, output, image, ...stateOf(join(root,output),expected)}
  })
  return {jobId, sourceId: job.sourceId, instructionVersion:job.instructionVersion, file: source.file, pageCount:source.pages, pages}
}

export function jobManifest(job: ReturnType<typeof inspectJob>) {
  return {
    jobId: job.jobId,
    sourceId: job.sourceId,
    instructionVersion: job.instructionVersion,
    file: job.file,
    pageCount: job.pageCount,
    pages: job.pages.map(({ state: _state, issues: _issues, ...entry }) => entry)
  }
}
