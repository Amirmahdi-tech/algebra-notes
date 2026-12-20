import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { inspectJob, jobManifest, validatePage } from '../src/ocr.ts'

const input = {sourceId:'notes',pdfPage:4,inputKey:'f'.repeat(64),minTables:1,continuesFrom:3}
const page = () => ({
  sourceId:'notes',pdfPage:4,inputKey:input.inputKey,printedPage:null,
  segments:[
    {kind:'proof',region:'بالا',markdown:'ادامهٔ نمونه $a^2$',continuesFrom:3},
    {kind:'table',region:'پایین',caption:'$\\mathbb{Z}_2$',rows:[['+', '0'],['0','0']]}
  ],issues:[] as string[]
})

test('valid continuation, caption and rectangular table accepted; wrong page or missing link rejected', () => {
  assert.equal(validatePage(page(), input).pdfPage, 4)
  assert.throws(() => validatePage({...page(),pdfPage:3}, input), /pdfPage/)
  assert.throws(() => validatePage({...page(),inputKey:'a'.repeat(64)}, input), /inputKey/)
  assert.throws(() => validatePage({...page(),segments:page().segments.slice(1)}, input), /continuesFrom/)
  const ragged = page()
  ragged.segments[1]!.rows![1]!.pop()
  assert.throws(() => validatePage(ragged, input), /rows/)
  const badCaption = page()
  badCaption.segments[1]!.caption = '$\\mathbb{Z}_۲$'
  assert.throws(() => validatePage(badCaption, input), /caption.*ASCII/)
  assert.throws(() => validatePage(page(), {...input,minTables:2}), /table/)
})

test('unknown symbol ([?] and [؟]) must have a review note and bad TeX points to segment', () => {
  const data = page()
  data.segments[0]!.markdown = 'ناخوانا [?]'
  assert.throws(() => validatePage(data, input), /issues/)
  data.segments[0]!.markdown = 'ناخوانا [؟]'
  assert.throws(() => validatePage(data, input), /issues/)
  data.issues.push('بالا، توان نامشخص')
  assert.equal(validatePage(data, input).issues.length,1)
  data.segments[0]!.markdown = '$a^{$'
  assert.throws(() => validatePage(data, input), /segments.0/)
})

test('dual mixed continuations on the same page validate independently', () => {
  const spec = {
    ...input,
    continuesFrom: 3,
    continuesFromKind: 'proof' as const,
    continuesTo: 5,
    continuesToKind: 'definition' as const
  }
  const mixed = page()
  mixed.segments.push({ kind: 'definition', region: 'پایین', markdown: 'تعریف یکریختی', continuesTo: 5 } as never)
  assert.equal(validatePage(mixed, spec).pdfPage, 4)
  const wrongKind = { ...mixed, segments: [...mixed.segments.slice(0, 2), { kind: 'text', region: 'پایین', markdown: 'ادامه', continuesTo: 5 }] }
  assert.throws(() => validatePage(wrongKind, spec), /definition.*continuesTo/)
})

test('JSON escapes and Persian digits are rejected in segments and display math', () => {
  const data = page()
  for (const bad of ['$' + '\text{bad}$', '$' + '\frac{1}{2}$', '$a \neq b$', '$$a \neq b$$', '$g^۸$']) {
    data.segments[0]!.markdown = bad
    assert.throws(() => validatePage(data,input), /segments.0/)
  }
  data.segments[0]!.markdown = '$\\frac{1}{2}$\n$$\na \\neq b\n$$'
  assert.equal(validatePage(data,input).issues.length, 0)
})

test('partial batches resume, rotate changes inputKey, manifest omits state, and obsolete source is refused', t => {
  const root = mkdtempSync(join(tmpdir(),'algebra-'))
  t.after(() => rmSync(root, {recursive:true,force:true}))
  for (const d of ['content','Resources','jobs','work/ocr/tiny']) mkdirSync(join(root,d),{recursive:true})
  const put = (file:string,value:unknown) => writeFileSync(join(root,file),JSON.stringify(value))
  const pdf = join(root,'Resources/متن [1].pdf')
  writeFileSync(pdf,'demo')
  put('content/sources.json',[{sourceId:'notes',title:'تست',file:'متن [1].pdf',pages:5,bytes:4,sha256:createHash('sha256').update('demo').digest('hex')}])
  const job = {sourceId:'notes',instructionVersion:1,pages:[{pdfPage:3,scope:'کل صفحه'},{pdfPage:4,scope:'آزمایشی',continuesFrom:3,continuesFromKind:'proof'}]}
  put('jobs/tiny.json',job)
  const inspect = () => inspectJob(root,'tiny')
  const batch = inspect()
  assert.deepEqual(batch.pages.map(p=>p.state), ['pending','pending'])
  const manifest = jobManifest(batch)
  assert.equal('state' in manifest.pages[0]!, false)
  assert.equal('issues' in manifest.pages[0]!, false)
  const keyNoRotate = batch.pages[0]!.inputKey
  put('jobs/tiny.json',{...job,pages:[{pdfPage:3,scope:'کل صفحه',rotate:90},job.pages[1]!]})
  assert.notEqual(inspect().pages[0]!.inputKey, keyNoRotate)
  put('jobs/tiny.json',{...job,pages:[{pdfPage:3,scope:'کل صفحه',continuesFromKind:'proof'}]})
  assert.throws(inspect,/continuesFromKind/)
  put('jobs/tiny.json',job)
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

test('render.py rotates landscape pages to portrait and warns when rotate=0', t => {
  const root = mkdtempSync(join(tmpdir(),'algebra-render-'))
  t.after(() => rmSync(root, {recursive:true,force:true}))
  mkdirSync(join(root,'Resources'),{recursive:true})
  mkdirSync(join(root,'work/images/rot'),{recursive:true})
  const makePdf = spawnSync(process.env.PYTHON || 'python', ['-c', `
import pymupdf, sys
doc = pymupdf.open()
doc.new_page(width=800, height=600)
doc.save(sys.argv[1])
`, join(root,'Resources/land.pdf')], { encoding: 'utf8', windowsHide: true })
  assert.equal(makePdf.status, 0, makePdf.stderr)

  const script = join(process.cwd(), 'scripts/render.py')
  const runRender = (rotate: number) => spawnSync(process.env.PYTHON || 'python', [script], {
    cwd: root,
    input: JSON.stringify({
      file: 'land.pdf', pageCount: 1,
      pages: [{ pdfPage: 1, rotate, inputKey: String(rotate).repeat(64).slice(0,64), image: 'work/images/rot/p001.png' }]
    }),
    encoding: 'utf8', windowsHide: true
  })

  const warnRun = runRender(0)
  assert.equal(warnRun.status, 0, warnRun.stderr)
  assert.match(warnRun.stdout, /landscape/)

  const rotRun = runRender(90)
  assert.equal(rotRun.status, 0, rotRun.stderr)
  const checkImg = spawnSync(process.env.PYTHON || 'python', ['-c', `
import pymupdf, sys
pix = pymupdf.Pixmap(sys.argv[1])
print(pix.width, pix.height)
`, join(root,'work/images/rot/p001.png')], { encoding: 'utf8', windowsHide: true })
  const [w, h] = checkImg.stdout.trim().split(' ').map(Number)
  assert.ok(h! > w!, `Expected portrait after rotate=90, got ${w}x${h}`)
  const stamp = JSON.parse(readFileSync(join(root,'work/images/rot/p001.json'),'utf8'))
  assert.equal(stamp.rotate, 90)
})
