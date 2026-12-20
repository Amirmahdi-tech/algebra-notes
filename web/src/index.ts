import data from 'virtual:course'
export const { topics, glossary, exercises } = data
export type Topic = (typeof topics)[number]
export type Block = Topic['blocks'][number]
export type Figure = NonNullable<Block['figure']>
export type Exercise = (typeof exercises)[number]
export const blocks = topics.flatMap((t) => t.blocks)
export const all = blocks.filter((b) => !b.parent)
export const children = (id: string) => blocks.filter((b) => b.parent === id)
export const block = (id: string) => blocks.find((b) => b.id === id)
export function rootOf(b: Block): Block {
  return b.parent ? rootOf(block(b.parent)!) : b
}
export function subtree(b: Block): Block[] {
  return [b, ...children(b.id).flatMap(subtree)]
}
export function lookup(id: string) {
  const item = block(id)
  const key = item?.reminder ?? id
  const entry = glossary.find((g) => g.id === key)
  if (entry) return { ...entry, source: item?.id ?? entry.source }
  const note = block(key)
  if (note) return { id: key, term: note.title, summary: note.parts[0].html, source: item?.id }
}
export const fa = (value: string | number) =>
  String(value).replace(/[0-9]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'[Number(c)])
export const topicNames = [
  'گروه‌های دوری',
  'یکریختی و خودریختی',
  'ضرب مستقیم',
  'هم‌رده‌ها و لاگرانژ',
  'گروه خارج‌قسمتی',
]
export const topicOf = (b: Block) => topics.findIndex((t) => t.blocks.includes(b))
export const names: Record<string, string> = {
  'modular-walk': 'ساعت پیمانه‌ای ℤ₈',
  'subgroup-lattice': 'شبکهٔ زیرگروه‌های ℤ₁₈',
  'cayley-isomorphism': 'تطبیق جدول‌های کیلی',
  'direct-product-torus': 'مسیر روی چنبره',
  'coset-partition': 'دایره‌ها و نیم‌خط‌ها',
  'symmetry-cosets': 'تقارن‌های مثلث',
}
export const title = (b: Block) =>
  b.title
    .replace(/^قضیه: /, '')
    .replaceAll('Z_n', 'ℤₙ')
    .replaceAll('Z_m', 'ℤₘ')
    .replaceAll('S_3', 'S₃')
    .replaceAll('Z ⊕ Z', 'ℤ ⊕ ℤ')
    .replaceAll('Z ⊕ ℤ', 'ℤ ⊕ ℤ')
    .replaceAll('A_n', 'Aₙ')
export const page = (b: Block) => fa(Array.from(new Set(b.pages)).join('، '))
export const lesson = (b = all[0]) => '#lesson/' + b.id
export const practice = (e = exercises[0]) => '#exercise/' + e.id
export const href = (id: string) => '#lesson/' + id
export function typeLabel(b: Block) {
  return {
    definition: 'تعریف',
    theorem: 'قضیه',
    example: 'مثال',
    counterexample: 'مثال نقض',
    proof: 'برهان',
    corollary: 'نتیجه',
    correction: 'اصلاحیه',
    explanation: 'توضیح',
    figure: 'شکل',
    table: 'جدول',
    reminder: 'یادآوری',
  }[b.kind]
}
