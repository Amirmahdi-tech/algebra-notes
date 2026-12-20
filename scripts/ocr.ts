import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { inspectJob, jobManifest, verifySource, pageSchema } from '../src/ocr.ts'
import { parse, readJSON, sourceList } from '../src/data.ts'
import { z } from 'zod'

const [action, jobId = 'pilot'] = process.argv.slice(2)
function save(file: string, value: unknown) {
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8')
}
function main() {
  if (action === 'sources') {
    const sources = parse(sourceList,readJSON('content/sources.json'),'sources.json')
    for (const src of sources) {
      verifySource('Resources/' + src.file,src)
      console.log('OK',src.sourceId,src.file)
    }
    return
  }
  if (action === 'queue') {
    const preferred = [
      'pilot',
      'notes-02',
      'notes-03',
      'notes-04',
      'books-malik-1',
      'books-malik-2',
      'books-herstein',
      'exercises-fraleigh'
    ]
    const discovered = readdirSync('jobs')
      .filter(name => name.endsWith('.json'))
      .map(name => name.slice(0, -5))
    const ordered = [
      ...preferred.filter(id => discovered.includes(id)),
      ...discovered.filter(id => !preferred.includes(id)).sort()
    ]
    for (const id of ordered) {
      const job = inspectJob('.', id)
      const count = (state: string) => job.pages.filter(p => p.state === state).length
      console.log(
        `${id} | total=${job.pages.length} ready=${count('ready')} review=${count('review')} pending=${count('pending')} invalid=${count('invalid')} stale=${count('stale')}`
      )
    }
    return
  }
  if (!action || !['prepare','status','check'].includes(action))
    throw new Error('npm run ocr -- <sources|queue|status|prepare|check> [job-id]')
  const job = inspectJob('.',jobId)
  if (action === 'prepare') {
    for (const path of ['work/jobs','work/reports','work/ocr/'+jobId,'work/images/'+jobId])
      mkdirSync(path,{recursive:true})
    rmSync('work/jobs/' + jobId + '.json', { force: true })
    const pythonCmd = process.env.PYTHON || 'python'
    const render = spawnSync(pythonCmd,['scripts/render.py'], {
      input:JSON.stringify(job),encoding:'utf8',windowsHide:true
    })
    if (render.status !== 0) throw render.error ?? new Error(render.stderr.trim())
    console.log(render.stdout.trim())
    save('work/jobs/' + jobId + '.json',jobManifest(job))
    save('work/jobs/page.schema.json',z.toJSONSchema(pageSchema))
  }
  for (const p of job.pages) {
    console.log(p.pdfPage, p.state, p.output)
    for (const issue of p.issues) console.log('  ',issue)
  }
  const ready = job.pages.filter(p => p.state === 'ready').length
  const missing = job.pages.filter(p => !['ready','review'].includes(p.state)).length
  console.log('Ready for editorial checking: ' + ready + '/' + job.pages.length)
  if (action === 'check') {
    mkdirSync('work/reports',{recursive:true})
    save('work/reports/'+jobId+'.json',{...job,ready,missing})
    if (missing) process.exitCode = 1
    else if (ready < job.pages.length) process.exitCode = 2
  }
}
try { main() } catch (error) {
  console.error(String(error))
  process.exitCode = 1
}
