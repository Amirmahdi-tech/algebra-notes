export function orbit(m: number, n = 1, dx = 1, dy = 0) {
  const points: [number, number][] = []
  let x = 0,
    y = 0
  do {
    points.push([x, y])
    x = (x + dx) % m
    y = (y + dy) % n
  } while (x || y)
  return points
}
export const cyclic = (m: number, k: number) => orbit(m, 1, k).map((p) => p[0])
export function lattice(n: number) {
  const generators = Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0)
  const edges = generators.flatMap((a) =>
    generators
      .filter(
        (b) =>
          b > a && b % a === 0 && !generators.some((x) => x > a && x < b && x % a === 0 && b % x === 0),
      )
      .map((b) => [a, b]),
  )
  return { generators, edges }
}
export const cayley = (i: number, j: number) => (i + j) % 2
export function polar(x: number, y: number) {
  if (!x && !y) throw Error('The origin is excluded')
  return { radius: Math.hypot(x, y), angle: Math.atan2(y, x) }
}
// r_i(k)=k+i and m_(i+1)(k)=i-k modulo 3. Apply the right factor first.
export const sym = ['ρ₀', 'ρ₁', 'ρ₂', 'μ₁', 'μ₂', 'μ₃']
export const ids = ['r0', 'r1', 'r2', 'm1', 'm2', 'm3']
export function product(a: number, b: number) {
  const i = (a + (a >= 3 ? -b : b) + 6) % 3
  return a >= 3 !== b >= 3 ? i + 3 : i
}
export const vertices = (a: number) => [0, 1, 2].map((i) => product(a, i) % 3)
export function cosets(a: number, H: number[]) {
  const left = H.map((h) => product(a, h))
  const right = H.map((h) => product(h, a))
  return { left, right, equal: left.every((i) => right.includes(i)) }
}
