import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { readJSON } from '../src/data.ts'
import { validatePage } from '../src/ocr.ts'

test('README leads a new agent to a self-contained pilot and valid contract', () => {
  const entry = 'instructions/gemini/01-pilot.md'
  const docs = ['README.md',entry,'instructions/gemini/02-notes.md','instructions/gemini/03-books.md',
    'instructions/gemini/04-exercises.md','instructions/gemini/05-batch-runner.md','instructions/gemini/format.md','docs/contracts.md']
  for (const file of docs) {
    const doc = readFileSync(file,'utf8')
    assert.ok(!/\bcodex\b/i.test(doc), file + ' should not hardcode Codex')
    if (file === 'README.md') assert.ok(doc.includes(entry))
    for (const [,link] of doc.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (link && !link.startsWith('https://'))
        assert.ok(existsSync(resolve(dirname(file),link)), file+' -> '+link)
    }
  }
  const format = readFileSync('instructions/gemini/format.md','utf8')
  const json = format.split('~~~json')[1]!.split('~~~')[0]!
  assert.equal(validatePage(JSON.parse(json),{
    inputKey:'0'.repeat(64),sourceId:'demo',pdfPage:4,
    continuesFrom:3,continuesFromKind:'proof',
    continuesTo:5,continuesToKind:'definition',
    minTables:1
  }).issues.length,1)
})

test('first Gemini handoff uses only notes 1–4 with mixed continuations and both tables', () => {
  const job = readJSON('jobs/pilot.json') as {
    sourceId: string
    pages: {
      pdfPage: number
      minTables?: number
      continuesTo?: number
      continuesToKind?: string
      continuesFrom?: number
      continuesFromKind?: string
    }[]
  }
  assert.equal(job.sourceId,'notes')
  assert.deepEqual(job.pages.map(p=>p.pdfPage),[1,2,3,4])
  assert.equal(job.pages[2]?.continuesTo,4)
  assert.equal(job.pages[2]?.continuesToKind,'proof')
  assert.equal(job.pages[3]?.continuesFrom,3)
  assert.equal(job.pages[3]?.continuesFromKind,'proof')
  assert.equal(job.pages[3]?.continuesTo,5)
  assert.equal(job.pages[3]?.continuesToKind,'definition')
  assert.equal(job.pages[3]?.minTables,2)
})

test('format guide documents ASCII digits, [?] vs [؟], and failure recovery', () => {
  const doc = readFileSync('instructions/gemini/format.md','utf8')
  assert.ok(doc.includes('0-9') && doc.includes('[؟]') && doc.includes('گزارش قدیمی') && doc.includes('توقف کن'))
})

test('all seven remaining batch jobs are valid, unique, rotated where needed, and linked', () => {
  type JobDef = {
    sourceId: string
    instructionVersion: number
    pages: {
      pdfPage: number
      scope: string
      rotate?: number
      continuesFrom?: number
      continuesFromKind?: string
      continuesTo?: number
      continuesToKind?: string
    }[]
  }
  const expectedCounts: Record<string, [string, number]> = {
    'notes-02': ['notes', 5],
    'notes-03': ['notes', 6],
    'notes-04': ['notes', 6],
    'books-malik-1': ['malik', 10],
    'books-malik-2': ['malik', 7],
    'books-herstein': ['herstein', 10],
    'exercises-fraleigh': ['fraleigh', 11]
  }
  const rotatedMalik = new Set<number>()
  const jobs = new Map<string, JobDef>()
  for (const [id, [src, count]] of Object.entries(expectedCounts)) {
    const file = `jobs/${id}.json`
    assert.ok(existsSync(file), file + ' must exist')
    const job = readJSON(file) as JobDef
    assert.equal(job.sourceId, src)
    assert.equal(job.pages.length, count, id + ' count')
    const seen = new Set<number>()
    for (const p of job.pages) {
      assert.ok(p.pdfPage > 0 && !seen.has(p.pdfPage), id + ' duplicate/invalid page ' + p.pdfPage)
      seen.add(p.pdfPage)
      if (p.continuesFrom !== undefined) assert.equal(p.continuesFrom, p.pdfPage - 1)
      if (p.continuesTo !== undefined) assert.equal(p.continuesTo, p.pdfPage + 1)
      if (src === 'malik' && p.rotate === 90) rotatedMalik.add(p.pdfPage)
    }
    jobs.set(id, job)
  }
  assert.deepEqual([...rotatedMalik].sort((a, b) => a - b), [81, 91, 92, 156])
  assert.equal(jobs.get('notes-02')!.pages[0]!.continuesFrom, 4)
  assert.equal(jobs.get('notes-02')!.pages[0]!.continuesFromKind, 'definition')
  assert.equal(jobs.get('notes-03')!.pages[5]!.continuesTo, 16)
  assert.equal(jobs.get('notes-04')!.pages[0]!.continuesFrom, 15)
  assert.equal(jobs.get('books-malik-1')!.pages[8]!.continuesTo, 157)
  assert.equal(jobs.get('books-malik-2')!.pages[5]!.continuesTo, 95)
  assert.equal(jobs.get('books-herstein')!.pages[6]!.continuesTo, 103)
  assert.equal(jobs.get('exercises-fraleigh')!.pages[2]!.continuesTo, 96)
  assert.equal(jobs.get('exercises-fraleigh')!.pages[6]!.continuesTo, 139)
})
