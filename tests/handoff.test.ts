import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { readJSON } from '../src/data.ts'
import { validatePage } from '../src/ocr.ts'

test('README leads a new agent to a self-contained pilot and valid contract', () => {
  const entry = 'instructions/gemini/01-pilot.md'
  const docs = ['README.md',entry,'instructions/gemini/02-notes.md','instructions/gemini/03-books.md',
    'instructions/gemini/04-exercises.md','instructions/gemini/format.md','docs/contracts.md']
  for (const file of docs) {
    const doc = readFileSync(file,'utf8')
    if (file === 'README.md') assert.ok(doc.includes(entry))
    for (const [,link] of doc.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (link && !link.startsWith('https://'))
        assert.ok(existsSync(resolve(dirname(file),link)), file+' -> '+link)
    }
  }
  const format = readFileSync('instructions/gemini/format.md','utf8')
  const json = format.split('~~~json')[1]!.split('~~~')[0]!
  assert.equal(validatePage(JSON.parse(json),{
    inputKey:'0'.repeat(64),sourceId:'demo',pdfPage:4,continuesFrom:3,minTables:1
  }).issues.length,1)
})
test('first Gemini handoff uses only notes 1–4 and captures both tables', () => {
  const job = readJSON('jobs/pilot.json') as {sourceId:string; pages: {pdfPage:number; minTables?:number;continuesTo?:number;continuesFrom?:number}[]}
  assert.equal(job.sourceId,'notes')
  assert.deepEqual(job.pages.map(p=>p.pdfPage),[1,2,3,4])
  assert.equal(job.pages[2]?.continuesTo,4)
  assert.equal(job.pages[3]?.continuesFrom,3)
  assert.equal(job.pages[3]?.minTables,2)
  for (const item of job.pages.slice(2))
    assert.ok('continuationKind' in item && item.continuationKind === 'proof')
})
test('agent stops instead of relying on stale files when preparation fails', () => {
  const doc = readFileSync('instructions/gemini/format.md','utf8')
  assert.ok(doc.includes('گزارش قدیمی') && doc.includes('توقف کن'))
})
