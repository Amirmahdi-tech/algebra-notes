import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadCourse, validateCourse, modularWalk } from '../src/course.ts'
import { checkMath } from '../src/math.ts'

const read = (name: string) => JSON.parse(readFileSync('tests/fixtures/content/' + name, 'utf8'))
const sources = read('sources.json')
const validate = (data: unknown) => validateCourse(data, sources, 'tests/fixtures')

test('production index starts separately from the complete fixture', () => {
  assert.equal(loadCourse('tests/fixtures').topics[0]?.blocks[3]?.refs.length, 2)
  assert.equal(loadCourse('.').schemaVersion, 1)
})
test('modular walk stops on first return', () => {
  assert.deepEqual(modularWalk(8,2), [0,2,4,6])
  assert.deepEqual(modularWalk(8,3), [0,3,6,1,4,7,2,5])
})
test('invalid document links and formulas include context', () => {
  assert.throws(() => checkMath('متن $a^{$', 'lesson.md'), /lesson.md/)
  assert.throws(() => checkMath('امتحان $x', 'page 4'), /page 4/)
  assert.throws(() => checkMath('$$a$', 'page 5'), /page 5/)
  checkMath('مثال $a^{m+n}$', 'valid')
})
test('duplicate ids, missing links, loops and wrong page numbers are rejected', () => {
  const data = read('course.json')
  const [def, reminder, theorem, proof] = data.topics[0].blocks
  reminder.id = def.id
  assert.throws(() => validate(data), /duplicate.*generator/)
  reminder.id = 'generator-recall'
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
})
test('exercises require two hints, a valid reminder and a full local question', () => {
  const data = read('course.json')
  const ex = data.exercises[0]
  ex.hints.pop()
  assert.throws(() => validate(data), /hints/)
  ex.hints.push('بعدی')
  ex.reminderId = 'powers'
  assert.throws(() => validate(data), /reminder/)
  ex.reminderId = 'generator-recall'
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
test('approved lessons reject unreadable markers but keep drafts editable', () => {
  const data = read('course.json')
  const proof = data.topics[0].blocks[3]
  proof.body = 'topics/unclear.md'
  proof.review = 'needs-review'
  validate(data)
  proof.review = 'approved'
  assert.throws(() => validate(data), /unclear.md.*unresolved/)
})
test('approved inline material reports file, id and exact field', () => {
  const data = read('course.json')
  const ex = data.exercises[0]
  ex.analysis = '[?]'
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
test('solution cannot be mistaken for the question', () => {
  const data = read('course.json')
  data.exercises[0].question = data.exercises[0].solution
  assert.throws(() => validate(data), /solution/)
})
