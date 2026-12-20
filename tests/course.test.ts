import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadCourse, validateCourse, modularWalk } from '../src/course.ts'
import { checkMath, checkSafeMarkdown } from '../src/math.ts'

const read = (name: string) => JSON.parse(readFileSync('tests/fixtures/content/' + name, 'utf8'))
const sources = read('sources.json')
const validate = (data: unknown) => validateCourse(data, sources, 'tests/fixtures')

test('production index starts separately from the complete fixture', () => {
  const fixture = loadCourse('tests/fixtures')
  assert.equal(fixture.topics[0]?.blocks[2]?.refs.length, 2)
  assert.equal(fixture.glossary.length, 2)
  const prod = loadCourse('.')
  assert.equal(prod.schemaVersion, 1)
  assert.equal(prod.glossary.length, 19)
  assert.equal(prod.topics.length, 5)
  assert.equal(prod.exercises.length, 20)
})

test('modular walk stops on first return', () => {
  assert.deepEqual(modularWalk(8,2), [0,2,4,6])
  assert.deepEqual(modularWalk(8,3), [0,3,6,1,4,7,2,5])
})

test('invalid document links and formulas include context', () => {
  assert.throws(() => checkMath('متن $a^{$', 'lesson.md'), /lesson.md/)
  assert.throws(() => checkMath('امتحان $x', 'page 4'), /page 4/)
  assert.throws(() => checkMath('$$a$', 'page 5'), /page 5/)
  checkMath('مثال $a^{m+n}$ و $\\text{آبلی}$', 'valid')
})

test('Persian/Arabic digits and display-math single-backslash traps are rejected', () => {
  assert.throws(() => checkMath('$g^۸$', 'p1.md'), /p1.md.*ASCII/)
  assert.throws(() => checkMath('$$\\mathbb{Z}_۲$$', 'p2.md'), /p2.md.*ASCII/)
  assert.throws(() => checkMath('$a^١$', 'p3.md'), /p3.md.*ASCII/)
  assert.throws(() => checkMath('$$a \neq b$$', 'p4.md'), /p4.md.*escape/)
  assert.throws(() => checkMath('$$x \not\\in H$$', 'p5.md'), /p5.md.*escape/)
  checkMath('$$\nu = 1\n$$', 'valid-nu')
  checkMath('$$a \\neq b$$', 'valid-neq')
})

test('safe markdown blocks code fences and executable HTML while allowing algebra angle brackets', () => {
  checkSafeMarkdown('گروه تولیدشده با <g> و <a|a^2=e> نمایش داده می‌شود.', 'ok.md')
  assert.throws(() => checkSafeMarkdown('```js\nconsole.log(1)\n```', 'fence.md'), /fence.md.*code/)
  assert.throws(() => checkSafeMarkdown('<script>alert(1)</script>', 'xss.md'), /xss.md.*HTML/)
  assert.throws(() => checkSafeMarkdown('<img src=x onerror=alert(1)>', 'evt.md'), /evt.md.*HTML/)
})

test('duplicate ids, missing links, loops, duplicate body paths and wrong page numbers are rejected', () => {
  const data = read('course.json')
  const [def, theorem, proof] = data.topics[0].blocks
  data.glossary[1].id = def.id
  assert.throws(() => validate(data), /duplicate.*generator/)
  data.glossary[1].id = 'generator-recall'
  def.requires = ['unknown']
  assert.throws(() => validate(data), /unknown/)
  def.requires = [theorem.id]
  assert.throws(() => validate(data), /cycle/)
  def.requires = []
  proof.refs[0].pdfPage = 6
  assert.throws(() => validate(data), /pdfPage/)
  proof.refs[0].pdfPage = 3
  proof.body = 'topics/../../Resources/no.md'
  assert.throws(() => validate(data), /body/)
  proof.body = def.body
  assert.throws(() => validate(data), /duplicate body/)
})

test('exercises are grouped by topic with per-topic ascending difficulty', () => {
  const data = read('course.json')
  // Topic 1 diff 3 followed by Topic 2 diff 1 is valid
  assert.equal(validate(data).exercises.length, 2)
  // Swapping Topic 2 before Topic 1 must fail
  const swapped = read('course.json')
  swapped.exercises.reverse()
  assert.throws(() => validate(swapped), /topic order/)
  // Descending difficulty inside the same topic must fail
  const desc = read('course.json')
  desc.exercises[1].topicId = desc.exercises[0].topicId
  assert.throws(() => validate(desc), /difficulty out of order/)
})

test('exercises require two hints, valid reminderIds and a full local question in reference mode', () => {
  const data = read('course.json')
  const ex = data.exercises[0]
  ex.hints.pop()
  assert.throws(() => validate(data), /hints/)
  ex.hints.push('بعدی')
  ex.reminderIds = ['powers']
  assert.throws(() => validate(data), /reminder/)
  ex.reminderIds = ['generator-recall', 'group-order']
  ex.publicMode = 'reference'
  assert.throws(() => validate(data), /referenceReason/)
  ex.referenceReason = 'نمونهٔ ارجاعی'
  assert.throws(() => validate(data), /publicMode/)
  ex.question = 'local/exercises/missing.md'
  assert.throws(() => validate(data), /missing.md/)
})

test('the public reference route still needs a question in the offline copy', () => {
  const data = read('course.json')
  Object.assign(data.exercises[0], { publicMode: 'reference', referenceReason: 'تمرین آزمایشی', question: 'local/exercises/eight.md' })
  assert.equal(validate(data).exercises[0]?.publicMode, 'reference')
})

test('approved lessons reject [?] and [؟] markers but keep drafts editable', () => {
  const data = read('course.json')
  const proof = data.topics[0].blocks[2]
  proof.body = 'topics/unclear.md'
  proof.review = 'needs-review'
  // Remove approved references to proof so only proof itself is draft
  data.topics[0].blocks[1].relatedIds = ['step-eight']
  validate(data)
  proof.review = 'approved'
  assert.throws(() => validate(data), /unclear.md.*unresolved/)
  data.glossary[0].summary = 'نامشخص [؟]'
  assert.throws(() => validate(data), /group-order\.summary.*unresolved/)
})

test('approved inline material reports file, id and exact field', () => {
  const data = read('course.json')
  const ex = data.exercises[0]
  ex.analysis = '[؟]'
  assert.throws(() => validate(data), /course.json.*eight.*analysis.*unresolved/)
  ex.analysis = 'آزمون'
  ex.hints[1] = '$a^{$'
  assert.throws(() => validate(data), /course.json.*eight.*hints.1/)
  ex.hints[1] = '[?]'
  assert.throws(() => validate(data), /course.json.*eight.*hints.1.*unresolved/)
  ex.hints[1] = 'راهنما'
  data.topics[0].blocks[0].title = '[?]'
  assert.throws(() => validate(data), /course.json.*generator.*title.*unresolved/)
})

test('public/approved boundaries prevent leaking local or draft items', () => {
  const localLeak = read('course.json')
  localLeak.glossary[0].visibility = 'local'
  assert.throws(() => validate(localLeak), /public content cannot reference local item/)

  const draftLeak = read('course.json')
  draftLeak.glossary[0].review = 'draft'
  assert.throws(() => validate(draftLeak), /approved content cannot reference unapproved item/)

  const forCycle = read('course.json')
  forCycle.topics[0].blocks[1].forBlockId = 'powers-proof'
  assert.throws(() => validate(forCycle), /forBlockId cycle/)
})

test('figure variants validate torus bounds, lattice and symmetry cosets', () => {
  const data = read('course.json')
  data.topics[1].blocks[0].figure = { type: 'direct-product-torus', m: 2, n: 3, startStep: [2, 1] }
  assert.throws(() => validate(data), /startStep/)
  data.topics[1].blocks[0].figure = { type: 'subgroup-lattice', modulus: 18 }
  assert.equal(validate(data).topics.length, 2)
  data.topics[1].blocks[0].figure = { type: 'symmetry-cosets', group: 's3', subgroup: ['r0', 'm1'] }
  assert.equal(validate(data).topics.length, 2)
})

test('solution cannot be mistaken for the question', () => {
  const data = read('course.json')
  data.exercises[0].question = data.exercises[0].solution
  assert.throws(() => validate(data), /solution/)
})
