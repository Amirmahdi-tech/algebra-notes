import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Maximize2,
  Minimize2,
  X,
  TriangleAlert,
  BookMarked,
} from 'lucide-react'
import {
  all,
  block,
  href,
  rootOf,
  topicOf,
  topicNames,
  children,
  lesson,
  names,
  page,
  practice,
  subtree,
  title,
  typeLabel,
  type Block,
} from './index'
import { Rich } from './common'
import { position, restore, save, saved, visibleLesson } from './progress'
import { Masthead, Miniature } from './Engraving'
import Figures from './figures/Figures'

function Notice({ children, extra = false }: { children: ReactNode; extra?: boolean }) {
  return (
    <aside className="correction">
      <h3>
        <TriangleAlert />
        {extra ? 'اصلاحیهٔ ریاضی' : 'اصلاح لغزش پای تخته'}
      </h3>
      {children}
    </aside>
  )
}
function LessonNode({ node }: { node: Block }) {
  const nested = children(node.id).filter((b) => b.origin === 'notes' || b.kind === 'correction')
  const body = node.parts[0].html
  const split = node.id === 't1-subgroup-cyclic-proof' ? body.indexOf('<p><strong>تمرین نقل') : -1
  return (
    <section id={node.id} className={node.kind === 'proof' ? 'proof' : ''}>
      {node.parent && node.kind === 'proof' && (
        <h2>
          برهان استاد <small>صفحهٔ {page(node)}</small>
        </h2>
      )}
      {node.kind === 'correction' ? (
        <Notice>
          <Rich html={body} />
        </Notice>
      ) : (
        <Rich html={split < 0 ? body : body.slice(0, split)} />
      )}
      {node.id === 't5-coset-op-trap' && (
        <Notice extra>
          طبق قرارداد صفحهٔ ۱۶ و تمرین ۸.۱۶، حاصل درست چنین است
          <div className="math-line" dir="ltr">
            μ₂μ₃ = (ρ₁μ₁)(μ₁ρ₁) = ρ₂
          </div>
          بنابراین هم‌ردهٔ دوم <bdi dir="ltr">ρ₂H</bdi> است. این هم‌رده نیز با <bdi>H</bdi> تفاوت دارد و
          نتیجهٔ خوش‌تعریف نبودن عمل برقرار است.
        </Notice>
      )}
      {nested.map((n) => (
        <LessonNode key={n.id} node={n} />
      ))}
      {split >= 0 && <Rich html={body.slice(split)} />}
    </section>
  )
}
function label(b: Block) {
  if (b.figure) return names[b.figure.type]
  if (b.origin === 'book') return b.parts.length === 2 ? 'مالک و هرشتاین' : 'روایت مالک'
  return 'توضیح تکمیلی'
}
function Action({ node }: { node: Block }) {
  return (
    <>
      <Miniature node={node} />
      {label(node)}
    </>
  )
}
function Book({ node }: { node: Block }) {
  const [source, setSource] = useState(-1)
  return (
    <div className="book-body">
      {node.parts.length > 1 && (
        <div className="segments">
          <button aria-pressed={source === -1} onClick={() => setSource(-1)}>
            مقایسه
          </button>
          {node.parts.map((p, i) => (
            <button key={p.label} aria-pressed={source === i} onClick={() => setSource(i)}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <div className="compare">
        {node.parts.map((p, i) => (
          <div hidden={source !== -1 && source !== i} key={i}>
            {p.label && <h3>{p.label}</h3>}
            <Rich html={p.html} />
          </div>
        ))}
      </div>
    </div>
  )
}
function Companion({
  tabs,
  active,
  choose,
  wide,
  setWide,
}: {
  tabs: Block[]
  active?: Block
  choose: (node?: Block) => void
  wide: boolean
  setWide: (v: boolean) => void
}) {
  const [seen, setSeen] = useState<string[]>([])
  const pan = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!active) return
    setSeen((old) => (old.includes(active.id) ? old : [...old, active.id]))
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') wide ? setWide(false) : choose()
      if (e.key === 'Tab' && wide) {
        const items = Array.from(
          pan.current!.querySelectorAll<HTMLElement>('button:not(:disabled),input,a,summary,[tabindex="0"]'),
        ).filter((n) => n.getClientRects().length)
        const edge = e.shiftKey ? items[0] : items.at(-1)
        if (document.activeElement === edge) {
          e.preventDefault()
          ;(e.shiftKey ? items.at(-1) : items[0])?.focus()
        }
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [active, wide, choose, setWide])
  return (
    <aside
      ref={pan}
      id="panel"
      hidden={!active}
      className={'panel ' + (active?.figure ? 'dark ' : '') + (wide ? 'wide' : '')}
      role={wide ? 'dialog' : 'complementary'}
      aria-modal={wide || undefined}
      aria-label="پنل مطالعه"
    >
      <header className="panel-heading">
        <strong>{active && <Action node={active} />}</strong>
        <button
          className="icon expand"
          aria-label={wide ? 'اندازهٔ عادی' : 'تمام‌صفحه'}
          onClick={() => setWide(!wide)}
        >
          {wide ? <Minimize2 /> : <Maximize2 />}
        </button>
        <button className="icon" aria-label="بستن پنل" onClick={() => choose()}>
          <X />
        </button>
      </header>
      {tabs.length > 1 && (
        <div className="panel-tabs">
          {tabs.map((n) => (
            <button key={n.id} aria-pressed={active === n} onClick={() => choose(n)}>
              {label(n)}
            </button>
          ))}
        </div>
      )}
      {tabs.map(
        (node) =>
          (active === node || seen.includes(node.id)) && (
            <div key={node.id} id={node.id} hidden={active !== node} className="panel-content">
              {node.figure ? (
                <>
                  <Figures spec={node.figure} visible={active === node} />
                  {node.figure.type === 'symmetry-cosets' && (
                    <Notice extra>
                      مزدوج‌گیری یک دوران با دوران دیگر، جهت را حفظ می‌کند. بازتاب، جهت آن را برعکس می‌کند.
                      در هر دو حالت مجموعهٔ دوران‌ها ثابت می‌ماند.
                    </Notice>
                  )}
                  <details>
                    <summary>توضیح شکل</summary>
                    <Rich html={node.parts[0].html} />
                  </details>
                </>
              ) : (
                <Book node={node} />
              )}
            </div>
          ),
      )}
    </aside>
  )
}
function actions(b: Block) {
  return subtree(b).filter((n) => n.origin !== 'notes' && n.kind !== 'correction')
}
export default function Reader({
  current,
  target,
  done,
  mark,
  continuous,
  onRead,
  onWideChange,
}: {
  current: Block
  target: Block
  done: string[]
  mark: (id: string) => void
  continuous: boolean
  onRead: (b: Block) => void
  onWideChange?: (wide: boolean) => void
}) {
  const idx = all.indexOf(current)
  const [active, setActive] = useState(() => {
    const node = block(history.state?.tab ?? target.id)
    if (node && actions(rootOf(node)).includes(node) && (continuous || rootOf(node) === current))
      return node
  })
  const owner = active ? rootOf(active) : current
  const [wide, setWide] = useState(false)
  const [size, setSize] = useState(42)
  const scrollRef = useRef<ReturnType<typeof position> | null>(null)
  const lastButton = useRef<HTMLButtonElement | null>(null)
  const wasWide = useRef(false)
  const [mobile, setMobile] = useState(matchMedia('(max-width: 1000px)').matches)
  useEffect(() => {
    const mq = matchMedia('(max-width: 1000px)')
    const change = () => setMobile(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    onWideChange?.(wide)
    return () => onWideChange?.(false)
  }, [wide, onWideChange])
  useLayoutEffect(() => {
    const state = history.state
    const pos = state?.pos ?? (state?.resume ? saved.last : undefined)
    function initial() {
      if (pos?.id === current.id) restore(pos)
      else if (mobile && active && target === active)
        document.getElementById('panel')?.scrollIntoView({ block: 'start' })
      else if (target !== current && target !== active)
        document.getElementById(target.id)?.scrollIntoView({ block: 'start' })
      else if (continuous) document.querySelector('[data-lesson="' + current.id + '"]')?.scrollIntoView()
      else scrollTo(0, 0)
    }
    initial()
    let live = true
    let userScrolled = false
    const markUserScroll = () => {
      userScrolled = true
    }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key))
        userScrolled = true
    }
    const store = () => {
      if (!live) return
      const id = visibleLesson(current.id)
      const found = block(id)
      if (found) onRead(found)
      const pos = position(id)
      const url = continuous && id !== current.id ? href(id) : href(target.id)
      history.replaceState({ ...history.state, pos }, '', url)
      if (!history.state?.jump) save({ last: pos })
    }
    document.fonts.ready.then(() => {
      if (live && !userScrolled) {
        initial()
        store()
      }
    })
    let timer = 0
    let raf = 0
    function syncRead() {
      raf = 0
      if (!live) return
      const found = block(visibleLesson(current.id))
      if (found) onRead(found)
    }
    function change() {
      if (!raf) raf = requestAnimationFrame(syncRead)
      clearTimeout(timer)
      timer = window.setTimeout(store, 120)
    }
    addEventListener('scroll', change)
    addEventListener('wheel', markUserScroll, { passive: true })
    addEventListener('touchmove', markUserScroll, { passive: true })
    addEventListener('keydown', onKey)
    addEventListener('pagehide', store)
    return () => {
      live = false
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      removeEventListener('scroll', change)
      removeEventListener('wheel', markUserScroll)
      removeEventListener('touchmove', markUserScroll)
      removeEventListener('keydown', onKey)
      removeEventListener('pagehide', store)
    }
  }, [current, target, continuous, onRead])
  function choose(n?: Block) {
    if (n && (!active || rootOf(n) !== owner)) {
      lastButton.current = document.activeElement as HTMLButtonElement
      scrollRef.current = position(visibleLesson(current.id))
    } else if (!n) {
      if (!mobile || !scrollRef.current) scrollRef.current = position(visibleLesson(current.id))
      setWide(false)
    }
    history.replaceState({ ...history.state, tab: n?.id ?? '' }, '')
    setActive(n)
  }
  useLayoutEffect(() => {
    if (active) {
      if (!mobile && scrollRef.current) {
        restore(scrollRef.current)
        scrollRef.current = null
      }
      if (mobile && (scrollRef.current || !history.state?.pos))
        document.getElementById('panel')?.scrollIntoView({ block: 'start' })
      if (!document.activeElement?.closest('#panel'))
        document.querySelector<HTMLButtonElement>('.expand')?.focus({ preventScroll: true })
    } else if (scrollRef.current) {
      restore(scrollRef.current)
      scrollRef.current = null
      lastButton.current?.focus({ preventScroll: true })
    }
  }, [active, mobile])
  useLayoutEffect(() => {
    if (wide || (wasWide.current && active))
      document.querySelector<HTMLButtonElement>('.expand')?.focus({ preventScroll: true })
    wasWide.current = wide
  }, [wide, active])
  const next = all[idx + 1]
  const companion = (
    <Companion
      key={owner.id}
      tabs={actions(owner)}
      active={active}
      wide={wide}
      setWide={setWide}
      choose={choose}
    />
  )
  return (
    <div
      className={'study ' + (active ? 'split' : '') + (wide ? ' enlarged' : '')}
      style={{ '--portion': size + '%' } as CSSProperties}
    >
      <main className={'lesson-text' + (continuous ? ' continuous' : '')} inert={wide}>
        {(continuous ? all : [current]).map((item) => {
          const tabs = actions(item)
          const yes = done.includes(item.id)
          const i = all.indexOf(item)
          const topic = topicOf(item)
          const compact = continuous && i > 0 && topicOf(all[i - 1]) === topic
          return (
            <article key={item.id} data-lesson={item.id}>
              <Masthead topic={topic} compact={compact}>
                <div className="eyeline">
                  <span>{typeLabel(item)}</span>
                  <span>
                    {continuous ? topicNames[topic] : 'جزوهٔ استاد'} ‌ / ‌ صفحهٔ {page(item)}
                  </span>
                </div>
                <h1>{title(item)}</h1>
              </Masthead>
              {!!tabs.length && (
                <div className="tools">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      aria-expanded={active === t}
                      aria-controls="panel"
                      className={t.figure ? 'figure-action' : ''}
                      onClick={() => choose(t === active ? undefined : t)}
                    >
                      <Action node={t} />
                      <ArrowUpLeft aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
              {mobile && !wide && owner === item && companion}
              <LessonNode node={item} />
              <button className="mark" aria-pressed={yes} onClick={() => mark(item.id)}>
                {yes ? <CheckCircle2 /> : <Circle />}مطالعه شد
              </button>
            </article>
          )
        })}
        <nav className="paging">
          {!continuous && idx > 0 && (
            <a href={lesson(all[idx - 1])}>
              <ChevronRight />
              بخش قبلی
            </a>
          )}
          <a className="primary" href={next && !continuous ? lesson(next) : practice()}>
            {!next || continuous ? (
              <>
                <BookMarked />
                تمرین‌های فرالی
              </>
            ) : (
              <>
                بخش بعدی <ChevronLeft />
              </>
            )}
          </a>
        </nav>
      </main>
      {active && !wide && !mobile && (
        <div
          className="resizer"
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="عرض پنل"
          aria-valuemin={32}
          aria-valuemax={50}
          aria-valuenow={Math.round(size)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              setSize(Math.max(32, Math.min(50, size + (e.key === 'ArrowRight' ? 2 : -2))))
            }
          }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              setSize(Math.max(32, Math.min(50, (e.clientX / innerWidth) * 100)))
          }}
        />
      )}
      {(!mobile || wide) && companion}
    </div>
  )
}
