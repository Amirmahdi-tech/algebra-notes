import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import { inspectJob, validatePage } from '../src/ocr.ts'

const input = {sourceId:'notes',pdfPage:4,inputKey:'f'.repeat(64),minTables:1,continuesFrom:3}
const page = () => ({
  sourceId:'notes',pdfPage:4,inputKey:input.inputKey,printedPage:null,
  segments:[
    {kind:'proof',region:'بالا',markdown:'ادامهٔ نمونه $a^2$',continuesFrom:3},
    {kind:'table',region:'پایین',rows:[['+', '0'],['0','0']]}
  ],issues:[] as string[]
})

test('valid continuation and rectangular table accepted, wrong page or missing link rejected', () => {
  assert.equal(validatePage(page(), input).pdfPage, 4)
  assert.throws(() => validatePage({...page(),pdfPage:3}, input), /pdfPage/)
  assert.throws(() => validatePage({...page(),inputKey:'a'.repeat(64)}, input), /inputKey/)
  assert.throws(() => validatePage({...page(),segments:page().segments.slice(1)}, input), /continuesFrom/)
  const ragged = page()
  ragged.segments[1]!.rows![1]!.pop()
  assert.throws(() => validatePage(ragged, input), /rows/)
  assert.throws(() => validatePage(page(), {...input,minTables:2}), /table/)
})
test('unknown symbol must have a review note and bad TeX points to segment', () => {
  const data = page()
  data.segments[0]!.markdown = 'ناخوانا [?]'
  assert.throws(() => validatePage(data, input), /issues/)
  data.issues.push('بالا، توان نامشخص')
  assert.equal(validatePage(data, input).issues.length,1)
  data.segments[0]!.markdown = '$a^{$'
  assert.throws(() => validatePage(data, input), /segments.0/)
})
test('partial batches resume, unresolved pages stay in review and obsolete source is refused', t => {
  const root = mkdtempSync(join(tmpdir(),'algebra-'))
  t.after(() => rmSync(root, {recursive:true,force:true}))
  for (const d of ['content','Resources','jobs','work/ocr/tiny']) mkdirSync(join(root,d),{recursive:true})
  const put = (file:string,value:unknown) => writeFileSync(join(root,file),JSON.stringify(value))
  const pdf = join(root,'Resources/متن [1].pdf')
  writeFileSync(pdf,'demo')
  put('content/sources.json',[{sourceId:'notes',title:'تست',file:'متن [1].pdf',pages:5,bytes:4,sha256:createHash('sha256').update('demo').digest('hex')}])
  const job = {sourceId:'notes',instructionVersion:1,pages:[{pdfPage:3,scope:'کل صفحه'},{pdfPage:4,scope:'آزمایشی',continuesFrom:3}]}
  put('jobs/tiny.json',job)
  const inspect = () => inspectJob(root,'tiny')
  const batch = inspect()
  assert.deepEqual(batch.pages.map(p=>p.state), ['pending','pending'])
  const output = batch.pages[1]!.output
  const saved = {...page(),inputKey:batch.pages[1]!.inputKey}
  put(output,saved)
  assert.deepEqual(inspect().pages.map(p=>p.state), ['pending','ready'])
  put(output,{...saved,issues:['خوانش نامشخص']})
  assert.equal(inspect().pages[1]!.state,'review')
  put('jobs/tiny.json',{...job,instructionVersion:2})
  assert.equal(inspect().pages[1]!.state,'stale')
  assert.equal(JSON.parse(readFileSync(join(root,output),'utf8')).inputKey,saved.inputKey)
  put('jobs/tiny.json',{...job,pages:[{pdfPage:6,scope:'صفحه'}]})
  assert.throws(inspect,/pdfPage/)
  put('jobs/tiny.json',job)
  writeFileSync(pdf,'DEMO')
  assert.throws(inspect,/identity/)
  assert.throws(()=>inspectJob(root,'../tiny'),/job/)
})
