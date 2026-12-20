import { memo, type ReactNode } from 'react'
import type { Block } from './index'

const { sin, cos, PI } = Math
type Point = [number, number, number]
const series = (n: number) => Array.from({ length: n }, (_, i) => i)
const tau = PI * 2

// Center lines for the five chapter plates, projected along the z axis.
function curve(i: number, t: number): Point {
  const x = cos(t),
    y = sin(t)
  switch (i) {
    case 0:
      return [104 * x, 46 * y + 17 * sin(3 * t + 0.5), 65 * y]
    case 1:
      return [112 * x, 50 * sin(2 * t), 65 * y]
    case 2:
      return [105 * x, 51 * y, 82 * y]
    case 3:
      return [97 * x + 29 * cos(3 * t), 50 * y + 22 * sin(3 * t), 60 * sin(3 * t)]
    default:
      return [53 * (sin(t) + 1.45 * sin(2 * t)), 31 * (cos(t) - 1.6 * cos(2 * t)), 63 * sin(3 * t)]
  }
}
function normal([x, y, z]: Point): Point {
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
}
function rings(topic: number, practice: boolean) {
  const count = [114, 146, 118, 152, 160][topic]
  return series(count)
    .map((j) => {
      const t = (tau * j) / count
      const [x, y, z] = curve(topic, t)
      const [a, b, c] = curve(topic, t + 0.001)
      const [u, v, w] = normal([a - x, b - y, c - z])
      const [h, k] = normal([-v, u, 0])
      const radius = [38 + 8 * cos(3 * t), 27, 42, 22, 25][topic]
      const depth = (z + 85) / 170
      const d = series(44)
        .map((i) => {
          const angle = (tau * i) / 44
          const r = radius * cos(angle),
            s = radius * sin(angle)
          return (x + h * r - w * k * s).toFixed(1) + ',' + (y + k * r + w * h * s).toFixed(1)
        })
        .join(' ')
      const warm = practice && cos(2 * t + 0.8) > 0.05
      return {
        j,
        z,
        d: 'M' + d + 'Z',
        color: warm
          ? 'hsl(35 98% ' + (48 + depth * 33) + '%)'
          : 'hsl(' + (173 - 12 * depth) + ' 78% ' + (34 + depth * 49) + '%)',
        opacity: 0.28 + 0.7 * depth,
      }
    })
    .sort((a, b) => a.z - b.z)
}
const Plate = memo(function Plate({ topic, practice }: { topic: number; practice: boolean }) {
  return (
    <svg className="plate" viewBox="-200 -115 400 230" fill="none" aria-hidden="true">
      <g transform="rotate(-12)" stroke="#96d9c6" strokeWidth=".65">
        <ellipse rx="176" ry="89" opacity=".5" />
        <ellipse rx="189" ry="99" opacity=".4" strokeDasharray="1 6" />
        <circle r="137" opacity=".27" />
        <path d="M-210 0H210M0 -160V160" opacity=".23" strokeDasharray="3 5" />
        <g stroke="none" fill="#ffc584">
          <circle cx="176" r="4" />
          <circle cx="-176" r="4" />
          <circle cx="106" cy="-71" r="3" />
        </g>
        <g strokeWidth="1.05" transform={practice ? 'scale(-1 1)' : undefined}>
          {rings(topic, practice).map((p) => (
            <path key={p.j} d={p.d} stroke={p.color} opacity={p.opacity} />
          ))}
        </g>
      </g>
      <path d="M-154-73v12m-6-6h12M144 65v9m-4.5-4.5h9" stroke="#ffd499" />
    </svg>
  )
})
export function Masthead({
  topic,
  practice = false,
  compact = false,
  children,
}: {
  topic: number
  practice?: boolean
  compact?: boolean
  children: ReactNode
}) {
  return (
    <header className={'masthead' + (compact ? ' compact' : '')}>
      <div className="caption">{children}</div>
      {!compact && <Plate topic={topic} practice={practice} />}
    </header>
  )
}
export function Difficulty({ level }: { level: number }) {
  return (
    <span className={'difficulty level-' + level}>
      <svg
        viewBox="0 0 34 32"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={'translate(0 ' + -i * 6 + ')'}
            d="M2 21 17 13 32 21 17 29Z"
            fill={i < level ? 'currentColor' : 'var(--layer-base)'}
            stroke={i < level ? 'var(--layer-base)' : 'currentColor'}
            opacity={i < level ? 1 - i * 0.07 : 0.56}
          />
        ))}
      </svg>
      {['', 'ساده', 'متوسط', 'دشوار'][level]}
    </span>
  )
}
export function Miniature({ node }: { node: Block }) {
  function art() {
    switch (node.figure?.type) {
      case 'modular-walk':
        return (
          <>
            <circle r="13" />
            <path d="M0-13 9 9-13 0 9-9 0 13-9-9 13 0-9 9Z" />
            <circle cy="-13" r="2.7" fill="var(--amber)" />
          </>
        )
      case 'subgroup-lattice':
        return (
          <>
            <path d="M0-14 10-5V5L0 14-10 5V-5ZM10-5-10 5" />
            {[
              [0, -14],
              [10, -5],
              [-10, -5],
              [10, 5],
              [-10, 5],
              [0, 14],
            ].map(([x, y]) => (
              <circle key={x + ',' + y} cx={x} cy={y} r="2.5" fill={x ? '#0b383c' : 'var(--amber)'} />
            ))}
          </>
        )
      case 'direct-product-torus':
        return (
          <g transform="rotate(-23)">
            {series(18).map((i) => (
              <ellipse
                key={i}
                cx={10 * cos((i * tau) / 18)}
                cy={6 * sin((i * tau) / 18)}
                rx="5.6"
                ry="6"
                strokeWidth=".85"
              />
            ))}
          </g>
        )
      case 'coset-partition':
        return (
          <>
            <circle r="14" />
            <circle r="9" />
            <circle r="4" />
            <path d="M-14 0H14M0 0L10-10M0 0L7 12" stroke="var(--amber)" />
          </>
        )
      case 'symmetry-cosets':
        return (
          <>
            <path d="M0-15 14 9H-14ZM0-15V9M14 9-7-3M-14 9 7-3" />
            <circle cy="1" r="3" fill="var(--amber)" />
          </>
        )
      case 'cayley-isomorphism':
        return (
          <>
            {series(9).map((i) => (
              <rect
                key={i}
                x={(i % 3) * 10 - 14}
                y={Math.floor(i / 3) * 10 - 14}
                width="8"
                height="8"
                rx="2"
                fill={i % 2 ? 'var(--amber)' : 'none'}
              />
            ))}
          </>
        )
      default:
        return node.origin === 'book' ? (
          <>
            <path d="M0 12C-4 8-10 8-15 9V-11Q-6-13 0-8Q6-13 15-11V9Q6 8 0 12V-8" />
            <path d="M-11-6Q-7-7-4-4M-11-1Q-7-2-4 1M4-4Q7-7 11-6M4 1Q7-2 11-1" />
          </>
        ) : (
          <>
            <path d="M-5 6C-5 1-10 0-10-5A10 10 0 0 1 10-5C10 0 5 1 5 6ZM-4 10H4M-2 14H2M0 6V-2M-4-5 0-2 4-5" />
          </>
        )
    }
  }
  return (
    <svg
      className="mini"
      viewBox="-18 -18 36 36"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {art()}
    </svg>
  )
}
