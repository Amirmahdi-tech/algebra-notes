import { readFileSync } from 'node:fs'
import { z } from 'zod'

export const id = z.string().regex(/^[a-z][a-z0-9-]*$/)
export const text = z.string().trim().min(1)
export const positive = z.int().positive()
export function hasUnresolvedMarker(value: string): boolean {
  return value.includes('[?]') || value.includes('[؟]')
}
export const sourceList = z.array(z.strictObject({
  sourceId: id, title: text, file: z.string().regex(/^[^/\\:]+\.pdf$/i),
  pages: positive, bytes: positive, sha256: z.string().regex(/^[a-f0-9]{64}$/)
})).min(1).refine(rows => new Set(rows.map(row => row.sourceId)).size === rows.length,
  'duplicate sourceId')

export function readJSON(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  } catch (err) {
    throw new Error(path + ': ' + String(err))
  }
}

export function parse<T extends z.ZodType>(schema: T, input: unknown, file: string): z.output<T> {
  const result = schema.safeParse(input)
  if (!result.success) throw new Error(result.error.issues.map(issue =>
    file + ' ' + issue.path.join('.') + ': ' + issue.message).join('\n'))
  return result.data
}
