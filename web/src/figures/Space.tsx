import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { fa, type Figure } from '../index'
import { cosets, ids, orbit, product, sym, vertices } from './math'

const tau = Math.PI * 2
const gold = 0xffbe70

function point(u: number, v: number, r = 0.76) {
  return new T.Vector3(
    (1.82 + r * Math.cos(v)) * Math.cos(u),
    (1.82 + r * Math.cos(v)) * Math.sin(u),
    r * Math.sin(v),
  )
}
function line(points: T.Vector3[], color: number, opacity = 1) {
  return new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
  )
}
function curve(fn: (t: number) => T.Vector3, N = 96) {
  return Array.from({ length: N + 1 }, (_, i) => fn(i / N))
}
function dot(p: T.Vector3, color: number, r = 0.08) {
  const mesh = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color }))
  mesh.position.copy(p)
  return mesh
}
function release(group: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  const textures = new Set<T.Texture>()
  group.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Sprite) {
      geometries.add(o.geometry)
      for (const m of [o.material].flat()) {
        materials.add(m)
        if ('map' in m && m.map instanceof T.Texture) textures.add(m.map)
      }
    }
  })
  textures.forEach((t) => t.dispose())
  materials.forEach((m) => m.dispose())
  geometries.forEach((g) => g.dispose())
}
function lineSegments(pairs: number[], color: number, opacity = 1) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pairs, 3))
  return new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
  )
}
function pushLoop(out: number[], fn: (t: number) => T.Vector3, segments: number) {
  let prev = fn(0)
  for (let i = 1; i <= segments; i++) {
    const next = fn(i / segments)
    out.push(prev.x, prev.y, prev.z, next.x, next.y, next.z)
    prev = next
  }
}
function coverArt() {
  const g = new T.Group()
  for (let i = 0; i < 144; i++) {
    const u = (tau * i) / 144
    const c = new T.Color().setHSL(0.454, 0.68, 0.5 + 0.32 * Math.sin(u - 0.45), 'srgb')
    g.add(
      line(
        curve((t) => point(u, t * tau, 0.86)),
        c.getHex(),
        0.88,
      ),
    )
  }
  // Trace one closed path around both directions of the cover torus.
  const thread = (t: number) => point(t * tau, t * tau * 3, 0.89)
  g.add(line(curve(thread, 384), 0xffcf86, 0.9))
  for (const t of [0.1, 0.43, 0.76]) g.add(dot(thread(t), 0xffd393, 0.038))
  g.rotation.set(-0.97, 0, 0)
  const rim = line(
    curve((t) => point(t * tau, 0, 1.08), 192),
    0x85cdbc,
    0.38,
  )
  g.add(rim, dot(point(0, 0, 1.08), gold, 0.045), dot(point(Math.PI, 0, 1.08), gold, 0.045))
  return g
}
const ice = 0x8fdcff,
  brass = 0xffbd70
const gems = ['#ffb75f', '#6ee0ff', '#ff819c']
function metal(color: number, roughness = 0.31) {
  return new T.MeshStandardMaterial({ color, metalness: 0.36, roughness, side: T.DoubleSide })
}
function circle(r: number, z: number, tint: number, alpha = 1) {
  return line(
    curve((t) => new T.Vector3(r * Math.cos(t * tau), r * Math.sin(t * tau), z), 180),
    tint,
    alpha,
  )
}
function ring(m: number, n: number, startStep: [number, number] = [1, 1]) {
  const g = new T.Group()
  const [dx, dy] = startStep
  const path = orbit(m, n, dx, dy)
  const at = (t: number) => point((t * tau * dx) / m, (t * tau * dy) / n, 0.805)
  const body = new T.Mesh(
    new T.TorusGeometry(1.82, 0.749, 56, 128),
    new T.MeshStandardMaterial({
      color: 0x21388a,
      roughness: 0.38,
      metalness: 0.23,
      transparent: true,
      opacity: 0.8,
    }),
  )
  g.add(body)
  // Merge fine surface sections and discrete grid lines into LineSegments (4 draw calls total).
  const fineMeridians: number[] = []
  for (let j = 0; j < 96; j++) {
    pushLoop(fineMeridians, (t) => point((tau * j) / 96, t * tau, 0.752), 48)
  }
  const fineParallels: number[] = []
  for (let j = 0; j < 28; j++) {
    pushLoop(fineParallels, (t) => point(t * tau, (tau * j) / 28, 0.752), 96)
  }
  const gridMeridians: number[] = []
  for (let x = 0; x < m; x++) {
    pushLoop(gridMeridians, (t) => point((tau * x) / m, tau * t, 0.764), 64)
  }
  const gridParallels: number[] = []
  for (let y = 0; y < n; y++) {
    pushLoop(gridParallels, (t) => point(tau * t, (tau * y) / n, 0.764), 96)
  }
  g.add(
    lineSegments(fineMeridians, 0x77baff, 0.37),
    lineSegments(fineParallels, 0x868fff, 0.39),
    lineSegments(gridMeridians, ice, 0.9),
    lineSegments(gridParallels, ice, 0.86),
  )
  const seen = new Set(path.map((p) => p[0] + ',' + p[1]))
  const hitPositions: T.Vector3[] = []
  const missPositions: T.Vector3[] = []
  for (let x = 0; x < m; x++)
    for (let y = 0; y < n; y++) {
      const p = point((tau * x) / m, (tau * y) / n, 0.805)
      if (seen.has(x + ',' + y)) hitPositions.push(p)
      else missPositions.push(p)
    }
  const makeDots = (positions: T.Vector3[], color: number, r: number) => {
    if (!positions.length) return null
    const geo = new T.SphereGeometry(r, 12, 10)
    const mat = new T.MeshBasicMaterial({ color })
    const inst = new T.InstancedMesh(geo, mat, positions.length)
    const matrix = new T.Matrix4()
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i]
      matrix.makeTranslation(p.x, p.y, p.z)
      inst.setMatrixAt(i, matrix)
    }
    inst.instanceMatrix.needsUpdate = true
    return inst
  }
  const hitDots = makeDots(hitPositions, 0xffd79e, 0.083)
  const missDots = makeDots(missPositions, 0xadbcf6, 0.048)
  if (hitDots) g.add(hitDots)
  if (missDots) g.add(missDots)
  const tubularSegments = Math.min(640, Math.max(180, path.length * 8))
  const points = Array.from({ length: tubularSegments }, (_, i) => at((i / tubularSegments) * path.length))
  const route = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points, true), tubularSegments, 0.024, 7, true),
    new T.MeshBasicMaterial({ color: 0xff9d48 }),
  )
  const mover = dot(at(0), 0xfffbec, 0.124)
  mover.add(
    new T.Mesh(
      new T.SphereGeometry(0.194, 24, 16),
      new T.MeshBasicMaterial({ color: brass, transparent: true, opacity: 0.4 }),
    ),
  )
  g.add(route, mover, circle(2.82, 0, ice, 0.43))
  g.rotation.set(-0.86, 0.24, 0.16)
  return { g, update: (s: number) => mover.position.copy(at(s % path.length)) }
}
function medal(letter: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 160
  const ctx = canvas.getContext('2d')!
  ctx.beginPath()
  ctx.arc(80, 80, 73, 0, tau)
  ctx.fillStyle = '#0b1638'
  ctx.fill()
  ctx.strokeStyle = color
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(80, 80, 61, 0, tau)
  const paint = ctx.createLinearGradient(50, 0, 105, 150)
  paint.addColorStop(0, '#fff2d9')
  paint.addColorStop(0.62, color)
  paint.addColorStop(1, color)
  ctx.fillStyle = paint
  ctx.fill()
  ctx.font = 'bold 86px Georgia'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#0b173a'
  ctx.fillText(letter, 80, 109)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(new T.SpriteMaterial({ map: texture, depthTest: false }))
  sprite.scale.setScalar(0.61)
  sprite.renderOrder = 8
  return sprite
}
function triangle() {
  const g = new T.Group(),
    frame = new T.Group()
  const vector = (a: number, r: number, z = 0) => new T.Vector3(-r * Math.sin(a), r * Math.cos(a), z)
  const corner = (i: number, r: number, z = 0) => vector((i * tau) / 3, r, z)
  // Independent compass, so the original slots stay visible during a flip.
  frame.add(
    circle(2.71, -0.08, 0x769ee6, 0.53),
    circle(2.39, -0.08, ice, 0.55),
    circle(2.34, -0.08, ice, 0.2),
  )
  for (let j = 0; j < 120; j++) {
    const a = (j * tau) / 120
    const major = j % 10 === 0
    frame.add(
      line(
        [vector(a, major ? 2.42 : 2.54, -0.08), vector(a, 2.64, -0.08)],
        major ? brass : 0x8daefb,
        major ? 0.95 : 0.54,
      ),
    )
  }
  const plate = new T.Shape(
    [0, 1, 2].map((i) => {
      const p = corner(i, 2.05)
      return new T.Vector2(p.x, p.y)
    }),
  )
  const geometry = new T.ExtrudeGeometry(plate, {
    depth: 0.17,
    bevelThickness: 0.052,
    bevelSize: 0.045,
    bevelSegments: 5,
  })
  geometry.translate(0, 0, -0.085)
  g.add(new T.Mesh(geometry, [metal(0x2945b4), metal(0xf1a951)]))
  for (let i = 0; i < 3; i++) {
    const angle = (i * tau) / 3
    const label = medal('ABC'[i], gems[i])
    label.position.copy(corner(i, 1.94))
    g.add(label)
    const home = medal('ABC'[i], '#a4bce6')
    home.scale.setScalar(0.36)
    home.position.copy(corner(i, 2.69))
    home.renderOrder = 6
    frame.add(home)
    for (const face of [-1, 1]) {
      const z = 0.142 * face
      const start = corner(i, 2.04, z),
        end = corner(i + 1, 2.04, z)
      const panel = new T.BufferGeometry().setFromPoints([vector(0, 0, z), start, end])
      panel.computeVertexNormals()
      g.add(new T.Mesh(panel, metal([0x364fcc, 0x2544a6, 0x467be1][i])))
      g.add(line([start, end], 0xffdfad))
      for (let j = 0; j < 16; j++) {
        const r = 1.84 - j * 0.083
        g.add(
          line(
            [corner(i, r, z * 1.04), corner(i + 1, r, z * 1.04)],
            j === 0 ? brass : ice,
            j === 0 ? 1 : 0.28,
          ),
        )
      }
      g.add(line([corner(i, 1.8, z * 1.06), corner(i, 0.4, z * 1.06)], ice, 0.75))
      for (let j = 1; j < 9; j++) {
        const p = corner(i, 1.82, z * 1.07).lerp(corner(i + 1, 1.82, z * 1.07), j / 9)
        g.add(dot(p, j === 4 ? brass : ice, j === 4 ? 0.037 : 0.016))
      }
      // The sectors follow their vertex colours on both sides.
      const inset = new T.BufferGeometry().setFromPoints([
        corner(i, 1.59, z * 1.08),
        vector(angle - 0.11, 1.14, z * 1.08),
        vector(angle + 0.11, 1.14, z * 1.08),
      ])
      g.add(new T.Mesh(inset, new T.MeshBasicMaterial({ color: gems[i], side: T.DoubleSide })))
    }
  }
  const hub = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.34, 48), metal(0x10205c))
  hub.rotation.x = Math.PI / 2
  const pin = new T.Mesh(new T.SphereGeometry(0.25, 32, 24), metal(0xffbe63, 0.2))
  g.add(hub, circle(0.35, 0.18, brass), circle(0.35, -0.18, brass), pin)
  const axis = new T.Group()
  for (let j = -12; j <= 12; j++)
    axis.add(line([vector(0, j * 0.2 - 0.06, 0.25), vector(0, j * 0.2 + 0.06, 0.25)], 0xffda95))
  const arcs = [1, 2].map((turns) => {
    const arc = new T.Group()
    const angle = (turns * tau) / 3 - 0.15
    const curvePath = new T.CatmullRomCurve3(curve((t) => vector(0.15 + t * (angle - 0.15), 2.385, 0.03)))
    arc.add(
      new T.Mesh(
        new T.TubeGeometry(curvePath, 100, 0.024, 6, false),
        new T.MeshBasicMaterial({ color: brass }),
      ),
    )
    const arrow = new T.Mesh(new T.ConeGeometry(0.08, 0.18, 12), new T.MeshBasicMaterial({ color: brass }))
    arrow.position.copy(vector(angle, 2.385, 0.03))
    arrow.rotation.z = angle + Math.PI / 2
    arc.add(arrow)
    return arc
  })
  frame.add(axis, ...arcs)
  return {
    g,
    frame,
    guide: (index: number) => {
      arcs.forEach((arc, i) => (arc.visible = index === i + 1))
      axis.visible = index >= 3
      axis.rotation.z = ((index % 3) * Math.PI) / 3
    },
  }
}
function rotation(index: number) {
  const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), ((index % 3) * tau) / 3)
  return index < 3 ? q : q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI))
}
type SceneProps = {
  kind: 'cover' | 'ring' | 'triangle'
  m?: number
  n?: number
  startStep?: [number, number]
  value?: number
  paused?: boolean
  cameraKey?: number
}
type SceneRuntime = {
  camera: T.OrthographicCamera
  controls: OrbitControls | null
  holder: T.Group
  tor: { g: T.Group; update: (s: number) => void } | null
  art: T.Object3D
  schedule: () => void
  snapValue: (v: number) => void
}
function Scene(props: SceneProps) {
  const { kind, m = 2, n = 3, startStep, value = 0, paused, cameraKey } = props
  const dx = startStep?.[0] ?? 1
  const dy = startStep?.[1] ?? 1
  const cover = kind === 'cover'
  const host = useRef<HTMLDivElement>(null)
  const state = useRef(props)
  const runtime = useRef<SceneRuntime | null>(null)
  state.current = props
  const [failed, fail] = useState(false)
  useEffect(() => {
    const div = host.current!
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) {
      fail(true)
      return
    }
    fail(false)
    const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 80)
    camera.position.z = 10
    const controls = cover ? null : new OrbitControls(camera, canvas)
    if (controls) {
      controls.enablePan = false
      controls.minZoom = 0.75
      controls.maxZoom = 3
      controls.enableDamping = false
    }
    scene.add(new T.HemisphereLight(0xffffff, 0x93aeff, 1.5))
    const sun = new T.DirectionalLight(0xffefcc, 2.6)
    sun.position.set(-3, 4, 6)
    scene.add(sun)
    const tri = kind === 'triangle' ? triangle() : null
    const art = tri?.g ?? (cover ? coverArt() : new T.Group())
    const holder = new T.Group()
    if (kind !== 'ring') holder.add(art)
    scene.add(holder)
    if (cover) holder.rotation.z = 0.41
    if (tri) {
      holder.add(tri.frame)
      holder.rotation.x = -0.41
    }
    div.appendChild(canvas)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false,
      raf = 0,
      start = performance.now(),
      last = 0,
      phase = 0,
      pointerX = 0,
      pointerY = 0
    let oldValue = state.current.value ?? 0
    let from = oldValue
    const prev = rotation(oldValue)
    if (tri) {
      art.quaternion.copy(prev)
      tri.guide(oldValue)
    }
    function schedule() {
      if (disposed || raf !== 0) return
      raf = requestAnimationFrame(tick)
    }
    function applyCoverPose() {
      const target = rt.art
      target.rotation.x = -0.97 + 0.09 * Math.sin(phase) + pointerY * 0.19
      target.rotation.y = 0.17 * Math.sin(phase * 0.8) + pointerX * 0.38
      holder.rotation.z = 0.41 + 0.1 * Math.sin(phase * 0.53)
    }
    function track(e: PointerEvent) {
      if (state.current.paused) return
      const r = div.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) return
      pointerX = (e.clientX - r.left) / r.width - 0.5
      pointerY = (e.clientY - r.top) / r.height - 0.5
      applyCoverPose()
      schedule()
    }
    function reset() {
      if (state.current.paused) return
      pointerX = pointerY = 0
      applyCoverPose()
      schedule()
    }
    if (cover) {
      div.addEventListener('pointermove', track)
      div.addEventListener('pointerleave', reset)
    }
    function resize() {
      const w = div.clientWidth,
        h = div.clientHeight
      if (w < 1 || h < 1) return
      const half = cover ? Math.max(2.34, (3.12 * h) / w) : Math.max(2.95, (2.95 * h) / w)
      camera.top = half
      camera.bottom = -half
      camera.left = (-half * w) / h
      camera.right = -camera.left
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
      renderer.setSize(w, h, false)
      schedule()
    }
    const rt: SceneRuntime = {
      camera,
      controls,
      holder,
      tor: null,
      art,
      schedule,
      snapValue(v: number) {
        oldValue = from = v
        start = performance.now()
        rt.tor?.update(v)
      },
    }
    runtime.current = rt
    function onVisibility() {
      if (!document.hidden) schedule()
    }
    document.addEventListener('visibilitychange', onVisibility)
    controls?.addEventListener('change', schedule)
    const observer = new ResizeObserver(resize)
    observer.observe(div)
    resize()
    function tick(now: number) {
      raf = 0
      if (disposed || document.hidden || !div.clientWidth) return
      const { paused: isPaused, value: currentValue = 0 } = state.current
      if (currentValue !== oldValue) {
        from = oldValue
        oldValue = currentValue
        start = now
        if (tri) prev.copy(rt.art.quaternion)
      }
      if (cover && !isPaused) {
        if (now - last > 32) {
          phase += Math.min(60, now - last) * 0.00035
          last = now
          applyCoverPose()
        }
      }
      const t = reduce.matches ? 1 : Math.min(1, (now - start) / (tri ? 680 : 400))
      const s = t * t * (3 - 2 * t)
      if (rt.tor) rt.tor.update(from + (currentValue - from) * s)
      if (tri) {
        tri.guide(currentValue)
        // A 240° turn has the same endpoint as −120°. Show the stated positive turn.
        if (
          from !== currentValue &&
          product(2, from) === currentValue &&
          prev.angleTo(rotation(from)) < 0.001
        ) {
          rt.art.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), (s * 2 * tau) / 3).multiply(prev)
        } else rt.art.quaternion.slerpQuaternions(prev, rotation(currentValue), s)
      }
      renderer.render(scene, camera)
      if ((!cover && t < 1) || (cover && !isPaused)) schedule()
    }
    function lost(e: Event) {
      e.preventDefault()
      fail(true)
    }
    canvas.addEventListener('webglcontextlost', lost)
    schedule()
    return () => {
      disposed = true
      runtime.current = null
      cancelAnimationFrame(raf)
      raf = 0
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      controls?.removeEventListener('change', schedule)
      controls?.dispose()
      release(scene)
      renderer.dispose()
      canvas.removeEventListener('webglcontextlost', lost)
      div.removeEventListener('pointermove', track)
      div.removeEventListener('pointerleave', reset)
      canvas.remove()
    }
  }, [kind, cover])
  useEffect(() => {
    if (kind !== 'ring') return
    const rt = runtime.current
    if (!rt) return
    if (rt.tor) {
      rt.holder.remove(rt.tor.g)
      release(rt.tor.g)
      rt.tor = null
    }
    const next = ring(m, n, [dx, dy])
    rt.tor = next
    rt.art = next.g
    rt.holder.add(next.g)
    rt.snapValue(state.current.value ?? 0)
    rt.schedule()
  }, [kind, m, n, dx, dy])
  useEffect(() => {
    if (!cameraKey) return
    const rt = runtime.current
    if (!rt || !rt.controls) return
    rt.camera.up.set(0, 1, 0)
    rt.controls.reset()
    rt.camera.position.set(0, 0, 10)
    rt.camera.zoom = 1
    rt.camera.lookAt(0, 0, 0)
    rt.camera.updateProjectionMatrix()
    rt.controls.update()
    rt.schedule()
  }, [cameraKey])
  useEffect(() => {
    runtime.current?.schedule()
  }, [value, paused])
  return (
    <div
      ref={host}
      className={'scene ' + kind}
      role="img"
      aria-label={kind === 'triangle' ? 'مثلث با سه رأس رنگی' : 'چنبره'}
    >
      {failed &&
        (cover ? (
          <StaticRing />
        ) : (
          <div>
            {kind === 'triangle' && <MiniTriangle value={props.value ?? 0} />}
            <p>نمای سه‌بعدی در دسترس نیست. نتیجه را با کنترل‌های زیر بررسی کن.</p>
          </div>
        ))}
    </div>
  )
}
function StaticRing() {
  return (
    <svg viewBox="-310 -240 620 480">
      <g transform="rotate(-24)" fill="none" stroke="#91eacb">
        {Array.from({ length: 100 }, (_, i) => {
          const a = (tau * i) / 100
          return (
            <ellipse
              key={i}
              rx="84"
              ry="70"
              transform={
                'translate(' +
                172 * Math.cos(a) +
                ' ' +
                96 * Math.sin(a) +
                ') scale(' +
                Math.cos(a) +
                ' 1) skewY(' +
                (Math.atan(0.56 * Math.sin(a)) * 180) / Math.PI +
                ')'
              }
            />
          )
        })}
      </g>
    </svg>
  )
}
export function Cover({ paused }: { paused: boolean }) {
  return <Scene kind="cover" paused={paused} />
}
function MiniTriangle({ value }: { value: number }) {
  const points = [
    [20, 6],
    [5, 31],
    [35, 31],
  ]
  return (
    <svg viewBox="0 0 40 38" aria-hidden="true" className="mini-triangle">
      <path d="M20 6 5 31H35Z" stroke="currentColor" fill="none" strokeWidth="2" />
      {vertices(value).map((slot, i) => (
        <circle
          key={i}
          cx={points[slot][0]}
          cy={points[slot][1]}
          r="5"
          stroke="#101836"
          strokeWidth="1.5"
          fill={gems[i]}
        />
      ))}
    </svg>
  )
}
function OrbitMap({
  m,
  n,
  points,
  step,
}: {
  m: number
  n: number
  points: [number, number][]
  step: number
}) {
  const members = new Set(points.map((p) => p.join()))
  const [x, y] = points[step % points.length]
  const coords = (i: number, total: number) => ((i + 0.5) * 100) / total + '%'
  return (
    <div className="orbit-map">
      <svg aria-label="شبکهٔ نقاط مسیر" role="img">
        {Array.from({ length: m * n }, (_, i) => {
          const a = i % m,
            b = Math.floor(i / m)
          return (
            <circle
              key={i}
              cx={coords(a, m)}
              cy={coords(b, n)}
              r={Math.min(5, 24 / Math.max(m, n))}
              fill={members.has([a, b].join()) ? '#ffb964' : '#657296'}
            />
          )
        })}
        <circle
          cx={coords(x, m)}
          cy={coords(y, n)}
          r={Math.min(9, 34 / Math.max(m, n))}
          stroke="white"
          fill="none"
          strokeWidth="1.5"
        />
      </svg>
      <div>
        <bdi dir="ltr">
          gcd({m}, {n}) = {(m * n) / points.length}
        </bdi>
        <br />
        <bdi dir="ltr">
          lcm({m}, {n}) = {points.length}
        </bdi>
      </div>
      <span>
        گام {fa(step % points.length)}
        <br />
        از {fa(points.length)}
      </span>
    </div>
  )
}
type Spec = Extract<Figure, { type: 'direct-product-torus' | 'symmetry-cosets' }>
function Torus({
  spec,
  visible,
  cameraKey,
}: {
  spec: Extract<Spec, { type: 'direct-product-torus' }>
  visible: boolean
  cameraKey: number
}) {
  const [m, setM] = useState(spec.m),
    [n, setN] = useState(spec.n)
  const [step, set] = useState(0),
    [play, run] = useState(false)
  const points = orbit(m, n, ...spec.startStep)
  const size = points.length
  useEffect(() => {
    if (!play || !visible) return
    const timer = setInterval(() => set((s) => s + 1), 820)
    return () => clearInterval(timer)
  }, [play, visible])
  const [x, y] = points[step % size]
  return (
    <>
      <div className="sliders" dir="ltr">
        {[m, n].map((v, i) => (
          <label key={i}>
            {i ? 'n' : 'm'}
            <input
              aria-label={i ? 'n' : 'm'}
              type="range"
              min="2"
              max="30"
              value={v}
              onChange={(e) => {
                ;(i ? setN : setM)(+e.target.value)
                set(0)
                run(false)
              }}
            />
            {v}
          </label>
        ))}
      </div>
      {visible && (
        <Scene kind="ring" m={m} n={n} startStep={spec.startStep} value={step} cameraKey={cameraKey} />
      )}
      <OrbitMap m={m} n={n} points={points} step={step} />
      <div dir="ltr" className="math-line">
        ℤ<sub>{m}</sub> × ℤ<sub>{n}</sub> ‌ · ‌ ({x}, {y})
      </div>
      <div className="result" aria-live="polite">
        گام ({fa(spec.startStep[0])}، {fa(spec.startStep[1])}) ‌·‌ {fa(size)} نقطه از {fa(m * n)} ‌·‌{' '}
        {size === m * n ? 'مولد است' : 'مولد نیست'}
      </div>
      <div className="controls">
        <button onClick={() => run(!play)}>
          {play ? <Pause /> : <Play />}
          {play ? 'توقف' : 'پخش'}
        </button>
        <button
          onClick={() => {
            run(false)
            set(step + 1)
          }}
        >
          <StepForward />
          یک گام
        </button>
      </div>
      <p>هر نقطهٔ کهربایی روی مسیر است. برای مقایسه، دو حالت زیر را امتحان کن.</p>
      <div className="presets">
        {[
          [2, 3],
          [2, 2],
          [3, 6],
        ].map(([a, b]) => (
          <button
            key={a + '-' + b}
            onClick={() => {
              run(false)
              set(0)
              setM(a)
              setN(b)
            }}
            aria-pressed={m === a && n === b}
            dir="ltr"
          >
            {a} × {b}
          </button>
        ))}
      </div>
      <details>
        <summary>نقاط مسیر</summary>
        <div className="math-line" dir="ltr">
          {points.map((p) => '(' + p.join(', ') + ')').join(' → ')} → (0, 0)
        </div>
      </details>
    </>
  )
}
function Triangle({
  spec,
  visible,
  cameraKey,
}: {
  spec: Extract<Spec, { type: 'symmetry-cosets' }>
  visible: boolean
  cameraKey: number
}) {
  const [normal, select] = useState(false)
  const [phase, setPhase] = useState(2)
  useEffect(() => {
    if (phase === 2 || !visible) return
    const handle = setTimeout(() => setPhase(phase + 1), 1100)
    return () => clearTimeout(handle)
  }, [phase, visible])
  const [a, choose] = useState(1),
    [b, factor] = useState(3)
  const H = normal ? [0, 1, 2] : spec.subgroup.map((id) => ids.indexOf(id))
  const key = normal ? 'A₃' : 'H'
  const { left, right, equal } = cosets(a, H)
  const result = product(a, b)
  const shown = [0, b, result][phase]
  const action = [
    'بدون حرکت',
    'دوران ۱۲۰ درجه',
    'دوران ۲۴۰ درجه',
    'بازتاب از محور A',
    'بازتاب از محور C',
    'بازتاب از محور B',
  ][shown]
  return (
    <>
      <div className="segments" dir="ltr">
        <button aria-pressed={!normal} onClick={() => select(false)}>
          H = {'{ρ₀, μ₁}'}
        </button>
        <button aria-pressed={normal} onClick={() => select(true)}>
          A₃
        </button>
      </div>
      {visible && <Scene kind="triangle" value={shown} cameraKey={cameraKey} />}
      <div className="permutation" aria-live="polite">
        <strong>
          {sym[shown]} ‌·‌ {action}
        </strong>
        <span dir="ltr">
          {vertices(shown).map((slot, i) => (
            <b key={i} style={{ color: gems[i] }}>
              {'ABC'[i]}→{'ABC'[slot]}
            </b>
          ))}
        </span>
      </div>
      <div className="sym-choice" dir="ltr">
        {[a, b].map((v, i) => (
          <div key={i}>
            <i>{i ? 'b' : 'a'}</i>
            {sym.map((s, j) => (
              <button
                aria-label={(i ? 'b' : 'a') + ' = ' + s}
                key={j}
                onClick={() => {
                  setPhase(2)
                  ;(i ? factor : choose)(j)
                }}
                aria-pressed={v === j}
              >
                <MiniTriangle value={j} />
                {s}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="math-line" dir="ltr" aria-live="polite">
        ab = {sym[a]} · {sym[b]} = {sym[result]}
      </div>
      <button onClick={() => setPhase(phase === 2 ? 0 : 2)}>
        {phase === 2 ? <Play /> : <Pause />}
        {['حالت اولیه', 'تبدیل اول · ' + sym[b], 'اجرای ترکیب'][phase]}
      </button>
      <button
        className="reverse"
        onClick={() => {
          setPhase(2)
          choose(b)
          factor(a)
        }}
      >
        <span>
          جابه‌جایی <bdi>a</bdi> و <bdi>b</bdi>
        </span>
      </button>
      <p>
        حروف روی حلقه جای اولیهٔ رأس‌ها را نشان می‌دهند. ابتدا تبدیل <bdi>b</bdi> و بعد <bdi>a</bdi> روی مثلث
        اعمال می‌شود. هم‌رده‌ها برای <bdi>a</bdi> محاسبه می‌شوند.
      </p>
      <div className="coset-list" dir="ltr">
        {[left, right].map((items, i) => (
          <div key={i}>
            <b>{i ? key + sym[a] : sym[a] + key}</b>
            {items.map((v) => (
              <span key={v} className={left.includes(v) && right.includes(v) ? 'common' : ''}>
                <MiniTriangle value={v} />
                {sym[v]}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="result">
        {equal ? 'دو هم‌رده برای این عضو برابرند.' : 'دو هم‌رده متفاوت‌اند.'}{' '}
        {normal ? 'زیرگروه دوران‌ها نرمال است.' : 'زیرگروه بازتاب نرمال نیست.'}
      </div>
    </>
  )
}
export default function Space({ spec, visible }: { spec: Spec; visible: boolean }) {
  const [cam, change] = useState(0)
  return (
    <>
      {spec.type === 'direct-product-torus' ? (
        <Torus spec={spec} visible={visible} cameraKey={cam} />
      ) : (
        <Triangle spec={spec} visible={visible} cameraKey={cam} />
      )}
      <button className="reset" onClick={() => change(cam + 1)}>
        <RotateCcw />
        بازنشانی دوربین
      </button>
    </>
  )
}
