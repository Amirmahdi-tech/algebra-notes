import { useEffect, useRef, useState, lazy, Suspense, type PointerEvent } from 'react'
import { RotateCcw, StepForward, Play, Pause, ArrowLeftRight } from 'lucide-react'
import { fa, type Figure } from '../index'
import { cayley, cyclic, lattice, polar } from './math'
const Space = lazy(() => import('./Space'))
type Spec<T extends Figure['type']> = Extract<Figure, { type: T }>
function Clock({ spec, visible }: { spec: Spec<'modular-walk'>; visible: boolean }) {
  const n = spec.modulus
  const [k, set] = useState(spec.steps[2] ?? spec.steps[0])
  const walk = cyclic(n, k)
  const [count, move] = useState(walk.length)
  const [playing, play] = useState(false)
  const path = [...walk, 0].slice(0, count + 1)
  const current = path.at(-1)!
  function xy(i: number, r = 109) {
    const t = (2 * Math.PI * i) / n
    return [160 + r * Math.sin(t), 160 - r * Math.cos(t)]
  }
  useEffect(() => {
    if (!playing || !visible) return
    if (count === walk.length) {
      play(false)
      return
    }
    const timer = setTimeout(() => move(count + 1), 850)
    return () => clearTimeout(timer)
  }, [playing, count, visible, walk.length])
  return (
    <>
      <div className="segments">
        <span>گام</span>
        {spec.steps.map((s) => (
          <button
            key={s}
            aria-pressed={k === s}
            onClick={() => {
              play(false)
              set(s)
              move(cyclic(n, s).length)
            }}
          >
            {fa(s)}
          </button>
        ))}
      </div>
      <svg className="diagram clock" viewBox="0 0 320 320" role="img" aria-label="مسیر گام‌ها روی ساعت">
        <defs>
          <radialGradient id="dial">
            <stop stopColor="#223c76" />
            <stop offset=".81" stopColor="#101e46" />
            <stop offset="1" stopColor="#334d89" />
          </radialGradient>
          <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="80" y1="40" x2="210" y2="240">
            <stop stopColor="#a6efff" />
            <stop offset="1" stopColor="#7395ff" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="#8bbcff">
          <circle cx="160" cy="160" r="153" strokeOpacity=".32" />
          <circle cx="160" cy="160" r="131" fill="url(#dial)" strokeOpacity=".6" />
          {Array.from({ length: 96 }, (_, i) => (
            <path
              key={i}
              d={i % 12 ? 'M160 12v5' : 'M160 9v14'}
              transform={'rotate(' + i * 3.75 + ' 160 160)'}
              stroke={i % 12 ? '#6482be' : '#ffc379'}
              strokeWidth={i % 12 ? 1 : 2}
            />
          ))}
          {[109, 78, 49].map((r) => (
            <circle
              key={r}
              cx="160"
              cy="160"
              r={r}
              strokeDasharray={r === 109 ? '' : '2 5'}
              opacity=".45"
            />
          ))}
          {walk.map((i) => (
            <path key={i} d={'M160 160L' + xy(i).join(' ')} opacity=".23" />
          ))}
        </g>
        {path.slice(1).map((i, j) => {
          const [x, y] = xy(path[j]),
            [u, v] = xy(i)
          const last = j === count - 1
          return (
            <g key={k + '-' + j}>
              <path
                className="trace"
                pathLength="1"
                d={'M' + x + ' ' + y + 'L' + u + ' ' + v}
                stroke={last ? '#ffbe6f' : 'url(#beam)'}
                strokeWidth={last ? 3.4 : 2.1}
              />
              <path
                d="M-4-4 4 0-4 4Z"
                fill={last ? '#ffbe6f' : '#abe7ff'}
                transform={
                  'translate(' +
                  (x * 0.26 + u * 0.74) +
                  ' ' +
                  (y * 0.26 + v * 0.74) +
                  ') rotate(' +
                  (Math.atan2(v - y, u - x) * 180) / Math.PI +
                  ')'
                }
              />
            </g>
          )
        })}
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={'translate(' + xy(i).join(' ') + ')'}>
            {i === current && <circle r="21" stroke="#ffbf72" fill="none" opacity=".65" />}
            <circle
              r="16.5"
              fill={i === current ? '#ffc272' : path.includes(i) ? '#1e4478' : '#0e1a36'}
              stroke={path.includes(i) ? '#95deff' : '#465984'}
              strokeWidth="1.5"
            />
            <text
              y="5.5"
              style={{
                fill: i === current ? '#162144' : path.includes(i) ? '#fff' : '#98a6c7',
                fontWeight: 700,
              }}
            >
              {i}
            </text>
          </g>
        ))}
      </svg>
      <div className="math-line" dir="ltr" aria-live="polite">
        {path.join(' → ')}
      </div>
      <div className="controls">
        <button
          onClick={() => {
            move(0)
            play(false)
          }}
          aria-label="از ابتدا"
        >
          <RotateCcw />
        </button>
        <button
          aria-pressed={playing}
          onClick={() => {
            if (count === walk.length) move(0)
            play(!playing)
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? 'توقف' : 'پخش'}
        </button>
        <button
          onClick={() => {
            play(false)
            move(count === walk.length ? 1 : count + 1)
          }}
        >
          <StepForward />
          یک گام
        </button>
      </div>
      <div className="orbit-count" dir="ltr">
        {Array.from({ length: n }, (_, i) => (
          <i key={i} className={path.includes(i) ? 'visited' : ''}>
            {i}
          </i>
        ))}
      </div>
      <div className="result">
        {fa(new Set(path).size)} از {fa(n)} عضو دیده شد. مرتبهٔ {fa(k)} برابر {fa(walk.length)} است.{' '}
        {walk.length === n ? 'این عضو مولد است.' : 'این عضو مولد نیست.'}
      </div>
      <p>گام ۲ را با ۳ مقایسه کن. چند بار باید گام را تکرار کنی تا به صفر برگردی؟</p>
    </>
  )
}
function Lattice({ spec }: { spec: Spec<'subgroup-lattice'> }) {
  const n = spec.modulus
  const [selected, set] = useState(6)
  const { generators, edges } = lattice(n)
  const places: Record<number, number[]> = {
    1: [150, 30],
    2: [76, 98],
    3: [224, 98],
    6: [76, 178],
    9: [224, 178],
    18: [150, 246],
  }
  const members = cyclic(n, selected)
  return (
    <>
      <div className="lattice">
        <svg className="diagram" viewBox="0 -12 300 300" aria-hidden="true">
          {edges.map(([a, b]) => {
            const hot = a === selected || b === selected
            const [x, y] = places[a],
              [u, v] = places[b]
            const tint = b === selected ? '#ffbd70' : '#8cdcff'
            return (
              <g key={a + '-' + b} opacity={hot ? 1 : 0.29}>
                <path
                  d={'M' + x + ' ' + y + 'L' + u + ' ' + v}
                  stroke={tint}
                  strokeWidth={hot ? 2.3 : 1.5}
                />
                <path
                  d="M-4 4 0-3 4 4"
                  stroke={tint}
                  fill="none"
                  strokeWidth="2"
                  transform={
                    'translate(' +
                    (x + u) / 2 +
                    ' ' +
                    (y + v) / 2 +
                    ') rotate(' +
                    (Math.atan2(x - u, v - y) * 180) / Math.PI +
                    ')'
                  }
                />
              </g>
            )
          })}
          {generators.map((a) => (
            <g key={a} transform={'translate(' + places[a].join(' ') + ')'}>
              {Array.from({ length: n }, (_, i) => (
                <circle
                  key={i}
                  cy="-30"
                  transform={'rotate(' + 20 * i + ')'}
                  r={i % a === 0 ? 2.15 : 1.1}
                  fill={i % a === 0 ? (a === selected ? '#ffbe71' : '#99dbff') : '#586e9c'}
                />
              ))}
            </g>
          ))}
        </svg>
        {generators.map((a) => (
          <button
            dir="ltr"
            key={a}
            aria-pressed={a === selected}
            style={{ left: places[a][0] / 3 + '%', top: (places[a][1] + 12) / 3 + '%' }}
            onClick={() => set(a)}
          >
            ⟨{a % n}⟩
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <div className="math-line" dir="ltr">
          ⟨{selected % n}⟩ = {'{' + members.join(', ') + '}'}
        </div>
        <div className="orbit-count residues" dir="ltr">
          {Array.from({ length: n }, (_, i) => (
            <i key={i} className={members.includes(i) ? 'visited' : ''}>
              {i}
            </i>
          ))}
        </div>
        <div className="result">
          مرتبهٔ زیرگروه {fa(members.length)} ‌ · ‌ اندیس {fa(selected)}
        </div>
      </div>
      <p>هر رأس را انتخاب کن. نقطه‌های روشن اعضای آن‌اند. پیکان از زیرگروه کوچک‌تر به بزرگ‌تر می‌رود.</p>
    </>
  )
}
function Cayley() {
  const [pick, set] = useState([1, 1])
  const [rename, toggle] = useState(false)
  const labels = [
    ['0', '1'],
    ['e', 'a'],
  ]
  const [i, j] = pick
  const result = cayley(i, j)
  return (
    <>
      <div className="map-pairs" dir="ltr">
        <span>0 ↦ e</span>
        <ArrowLeftRight />
        <span>1 ↦ a</span>
      </div>
      <div className="cayley" dir="ltr">
        {labels.map((letters, k) => {
          const values = rename ? labels[1] : letters
          return (
            <table key={k}>
              <caption>{k ? '⟨a | a² = e⟩' : 'ℤ₂'}</caption>
              <thead>
                <tr>
                  <th>{k || rename ? '·' : '+'}</th>
                  {values.map((l, col) => (
                    <th className={j === col ? 'match' : ''} key={l}>
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {values.map((l, r) => (
                  <tr key={r}>
                    <th className={i === r ? 'match' : ''}>{l}</th>
                    {values.map((v, c) => (
                      <td key={v} className={i === r || j === c ? 'match' : ''}>
                        <button
                          aria-label={l + (k || rename ? ' × ' : ' + ') + v}
                          aria-pressed={i === r && j === c}
                          onClick={() => set([r, c])}
                        >
                          {values[cayley(r, c)]}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        })}
      </div>
      <div className="math-line" dir="ltr" aria-live="polite">
        {i} + {j} = {result} ‌ ↔ ‌ {labels[1][i]} · {labels[1][j]} = {labels[1][result]}
      </div>
      <p>
        یک خانه را بزن. سطر و ستون متناظر را دنبال کن و سپس نام‌ها را عوض کن. جای حاصل در هر دو جدول ثابت
        می‌ماند.
      </p>
      <button aria-pressed={rename} onClick={() => toggle(!rename)}>
        <ArrowLeftRight />
        {rename ? 'برچسب‌های اصلی' : 'تطبیق برچسب‌ها'}
      </button>
    </>
  )
}
function Partition() {
  const [[x, y], pick] = useState([3, 4])
  const [circle, change] = useState(true)
  const dragging = useRef(false)
  const { radius: r, angle: a } = polar(x, y)
  function point(x: number, y: number) {
    if (x || y) pick([x, y])
  }
  function updateFromPointer(svg: SVGSVGElement, clientX: number, clientY: number) {
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
    const snap = (v: number) => Math.max(-5, Math.min(5, Math.round(v / 20)))
    point(snap(p.x), snap(-p.y))
  }
  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    e.preventDefault()
    const svg = e.currentTarget
    dragging.current = true
    try {
      svg.setPointerCapture(e.pointerId)
    } catch {
      // Capture may be unavailable for synthetic or canceled pointers.
    }
    updateFromPointer(svg, e.clientX, e.clientY)
  }
  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const svg = e.currentTarget
    if (!dragging.current && !svg.hasPointerCapture(e.pointerId)) return
    e.preventDefault()
    updateFromPointer(svg, e.clientX, e.clientY)
  }
  function stopDrag(e: PointerEvent<SVGSVGElement>) {
    dragging.current = false
    const svg = e.currentTarget
    try {
      if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId)
    } catch {
      // Ignore if pointer capture was already lost.
    }
  }
  const ray = (angle: number) => (
    <line x1="0" y1="0" x2={150 * Math.cos(angle)} y2={-150 * Math.sin(angle)} />
  )
  return (
    <>
      <div className="segments">
        <button onClick={() => change(true)} aria-pressed={circle}>
          دایره‌ها
        </button>
        <button onClick={() => change(false)} aria-pressed={!circle}>
          نیم‌خط‌ها
        </button>
      </div>
      <svg
        className="diagram plane"
        viewBox="-155 -155 310 310"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
        aria-label="صفحهٔ مختلط بدون صفر"
      >
        <defs>
          <radialGradient id="polar-sky">
            <stop stopColor="#233d84" />
            <stop offset="1" stopColor="#0d1b40" />
          </radialGradient>
        </defs>
        <circle r="150" fill="url(#polar-sky)" stroke="#6d90d9" />
        <circle r="145" fill="none" stroke="#7394cd" strokeWidth="4" strokeDasharray="1 6.59" />
        <g stroke="#688aca" opacity=".52" fill="none">
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} r={(i + 1) * 20} opacity={circle ? 1 : 0.34} />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i} opacity={circle ? 0.34 : 1}>
              {ray((i * Math.PI) / 12)}
            </g>
          ))}
        </g>
        <path d="M-150 0H150M0-150V150" stroke="#aac9ff" strokeOpacity=".75" />
        <path
          d={'M' + x * 20 + ' 0V' + -y * 20 + 'H0'}
          fill="none"
          stroke="#d2dfff"
          strokeDasharray="3 4"
        />
        <text x="126" y="-8">
          Re
        </text>
        <text x="18" y="-119">
          Im
        </text>
        <g fill="none">
          <circle r={r * 20} stroke={circle ? '#ffbd70' : '#7fcfff'} strokeWidth={circle ? 2.6 : 1.4} />
          <g stroke={circle ? '#7fcfff' : '#ffbd70'} strokeWidth={circle ? 1.4 : 2.6}>
            {ray(a)}
          </g>
          {Array.from({ length: 12 }, (_, j) => {
            const radius = circle ? r * 20 : 12 * (j + 1),
              angle = circle ? a + (Math.PI * j) / 6 : a
            return (
              <circle
                key={j}
                cx={radius * Math.cos(angle)}
                cy={-radius * Math.sin(angle)}
                r="2.2"
                fill="#ffca83"
              />
            )
          })}
        </g>
        <circle r="4" fill="#0b1430" stroke="#e0ebff" />
        <g transform={'translate(' + x * 20 + ' ' + -y * 20 + ')'}>
          <circle r="12" fill="#ffae5a44" stroke="#ffbe7b" />
          <circle r="6" fill="#ffbb62" stroke="white" />
        </g>
      </svg>
      <div className="math-line" dir="ltr" aria-live="polite">
        z = {x} {y < 0 ? '−' : '+'} {Math.abs(y)}i ‌ · ‌ |z| = {Number(r.toFixed(2))} ‌ · ‌{' '}
        {Math.round((a * 180) / Math.PI)}°
      </div>
      <div className="sliders" dir="ltr">
        {[x, y].map((v, i) => (
          <label key={i}>
            {i ? 'Im' : 'Re'}
            <input
              aria-label={i ? 'بخش موهومی' : 'بخش حقیقی'}
              type="range"
              min="-5"
              max="5"
              value={v}
              onChange={(e) => {
                let z = e.target.valueAsNumber
                const other = i ? x : y
                if (z === 0 && other === 0) z = v > 0 ? -1 : 1
                point(i ? x : z, i ? z : y)
              }}
            />
            {v}
          </label>
        ))}
      </div>
      <div className="controls">
        <button onClick={() => point(-y, x)}>
          دوران <bdi dir="ltr">۹۰°</bdi>
        </button>
        <button onClick={() => point(-x, -y)}>نقطهٔ مقابل</button>
        <button onClick={() => point(3, 4)} dir="ltr">
          3 + 4i
        </button>
      </div>
      <p>
        نقطه را جابه‌جا کن.{' '}
        {circle ? 'هم‌ردهٔ آن دایره‌ای با همین شعاع است.' : 'هم‌ردهٔ آن نیم‌خطی با همین زاویه است.'} مبدأ حذف
        شده است.
      </p>
    </>
  )
}
export default function Figures({ spec, visible }: { spec: Figure; visible: boolean }) {
  const [reset, set] = useState(0)
  return (
    <div className="figure" data-model={spec.type} key={reset}>
      {spec.type === 'modular-walk' ? (
        <Clock spec={spec} visible={visible} />
      ) : spec.type === 'subgroup-lattice' ? (
        <Lattice spec={spec} />
      ) : spec.type === 'cayley-isomorphism' ? (
        <Cayley />
      ) : spec.type === 'coset-partition' ? (
        <Partition />
      ) : (
        <Suspense fallback={<p>در حال آماده‌سازی شکل…</p>}>
          <Space spec={spec} visible={visible} />
        </Suspense>
      )}
      <button className="reset" onClick={() => set(reset + 1)}>
        <RotateCcw />
        بازنشانی شکل
      </button>
    </div>
  )
}
