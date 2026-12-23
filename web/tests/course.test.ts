import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, pack, rich, type Raw } from '../tools/course.ts'
import { modularWalk } from '../../src/course.ts'
import { orbit, cyclic, cayley, cosets, lattice, polar, product, vertices } from '../src/figures/math.ts'

const raw = JSON.parse(readFileSync('../content/course.json', 'utf8')) as Raw
const data = compile('..', 'pages')
const blocks = data.topics.flatMap((t) => t.blocks)
test('publication keeps all 59 unique lessons under 19 roots', () => {
  assert.deepEqual(
    data.topics.map((t) => t.blocks.filter((b) => !b.parent).length),
    [5, 4, 4, 3, 3],
  )
  function visit(parent?: string): string[] {
    return blocks.filter((b) => b.parent === parent).flatMap((b) => [b.id, ...visit(b.id)])
  }
  assert.equal(new Set(visit()).size, 59)
  assert.equal(blocks.find((b) => b.id === 't1-subgroup-cyclic-corr')?.parent, 't1-subgroup-cyclic-proof')
  assert.equal(blocks.at(-1)?.parent, 't5-coset-op-trap')
  assert.equal(blocks.filter((b) => b.parts.length === 2).length, 9)
  assert.equal(blocks.filter((b) => b.kind === 'correction').length, 6)
  assert.equal(data.glossary.length, 19)
  assert.equal(data.glossary.filter((g) => g.source).length, 10)
})
test('all reminders, formulae, tables, exercises and printed notes survive', () => {
  const json = JSON.stringify(data)
  assert.equal(json.match(/data-reminder=/g)?.length, 157)
  assert.equal(json.match(/<table>/g)?.length, 4)
  assert.equal(json.match(/persian-math/g)?.length, 7)
  assert.equal(json.match(/\\text\{[^}]*[\u0600-\u06ff][^}]*\}/g)?.length, 7)
  assert.equal(json.match(/class=\\"formula\\"/g)?.length, 80)
  assert.equal(data.exercises.length, 20)
  assert.ok(data.exercises.every((e) => e.hints.length === 2 && e.question && e.analysis && e.solution))
  const book = blocks.find((b) => b.id === 't4-lagrange-books')!
  assert.equal(book.parts[0].label, 'هرشتاین')
  assert.match(book.parts[0].html, /یادداشت چاپی/)
  assert.equal(book.parts[1].label, 'مالک')
  assert.doesNotMatch(json, /katex-error|\[\[|[\uE000\uE001]/)
  assert.doesNotMatch(json, /<code>\$[^<]*\$<\/code>/)
})
test('rich label with inline math, bracketed index, list, code and RTL', () => {
  const s = rich('1. [[g-index-lagrange|اندیس $[G:H]$]]\n   $$a^2 = e$$\n\n`$x$`')
  assert.match(s, /<li>.*data-reminder=[\s\S]*katex[\s\S]*class="formula"[\s\S]*<\/li>/)
  assert.match(s, /<code>\$x\$<\/code>/)
  assert.ok(rich('$\\text{اما}$').includes('persian-math'))
  assert.doesNotMatch(
    rich('<img src="https://example.org"> ![test](https://example.org) <script>fail()</script>'),
    /<img|<script/,
  )
})
test('reference exercise and local data never enter the public payload', () => {
  const copy = structuredClone(raw)
  const ex = copy.exercises[0]
  Object.assign(ex, {
    publicMode: 'reference',
    question: 'local/exercises/demo.md',
    referenceReason: 'private',
  })
  const b = copy.topics[0].blocks
  b.push({ ...b[0], id: 'private-lesson', visibility: 'local', body: 'local/topics/demo.md' })
  copy.glossary.push({ ...copy.glossary[0], id: 'private-entry', visibility: 'local', term: 'SECRET' })
  const read = (file: string) =>
    file.startsWith('local/')
      ? 'SECRET'
      : readFileSync('../content/' + file, 'utf8').replaceAll('\r\n', '\n')
  const pub = pack(copy, 'pages', (f) => {
    assert.ok(!f.startsWith('local/'))
    return read(f)
  })
  assert.doesNotMatch(JSON.stringify(pub), /SECRET|private-lesson|private-entry|local\//)
  assert.match(pack(copy, 'offline', read).exercises[0].question, /SECRET/)
})
test('modular generators agree with foundation', () => {
  for (const k of [1, 2, 3, 4]) assert.deepEqual(cyclic(8, k), modularWalk(8, k))
  assert.deepEqual(
    [1, 2, 3, 4].map((k) => cyclic(8, k).length),
    [8, 4, 8, 2],
  )
})
test('lattice covers and enumerates Z18', () => {
  assert.deepEqual(lattice(18).edges, [
    [1, 2],
    [1, 3],
    [2, 6],
    [3, 6],
    [3, 9],
    [6, 18],
    [9, 18],
  ])
  assert.deepEqual(cyclic(18, 6), [0, 6, 12])
  assert.deepEqual(
    lattice(18).generators.map((i) => cyclic(18, i).length),
    [18, 9, 6, 3, 2, 1],
  )
})
test('Cayley and C* partitions', () => {
  assert.deepEqual(
    [0, 1].map((i) => [0, 1].map((j) => cayley(i, j))),
    [
      [0, 1],
      [1, 0],
    ],
  )
  assert.deepEqual(polar(3, 4), { radius: 5, angle: Math.atan2(4, 3) })
  assert.throws(() => polar(0, 0))
})
test('torus periods and distinct points for 841 sizes', () => {
  function gcd(x: number, y: number): number {
    return y ? gcd(y, x % y) : x
  }
  for (let m = 2; m <= 30; m++)
    for (let n = 2; n <= 30; n++) {
      const list = orbit(m, n, 1, 1)
      assert.equal(list.length, (m * n) / gcd(m, n))
      assert.equal(new Set(list.map((p) => p.join())).size, list.length)
    }
})
test('all 36 symmetries, cosets and conjugations', () => {
  const perm = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [1, 0, 2],
    [2, 1, 0],
  ]
  for (let a = 0; a < 6; a++) {
    assert.deepEqual(vertices(a), perm[a])
    assert.equal(cosets(a, [0, 3]).equal, a === 0 || a === 3)
    assert.equal(cosets(a, [0, 1, 2]).equal, true)
    for (let b = 0; b < 6; b++)
      assert.deepEqual(
        vertices(product(a, b)),
        perm[b].map((i) => perm[a][i]),
      )
    assert.equal(product(product(a, 1), a < 3 ? (3 - a) % 3 : a), a < 3 ? 1 : 2)
  }
  assert.equal(product(4, 5), 2)
  assert.deepEqual(cosets(1, [0, 3]), { left: [1, 4], right: [1, 5], equal: false })
})
