import { createRoot } from 'react-dom/client'
import { useState, useLayoutEffect, useEffect, useRef } from 'react'
import { ListTree, BookOpen, ArrowLeft, Check, Undo2, NotebookPen, Rows3, BookOpenText } from 'lucide-react'
import {
  topics,
  topicNames,
  all,
  block,
  rootOf,
  topicOf,
  exercises,
  lookup,
  lesson,
  practice,
  fa,
  href,
  title,
} from './index'
import { persistent, position, save, saved, visibleLesson, visibleSection } from './progress'
import { Difficulty } from './Engraving'
import { Dialog, Glyph, Inline, Logo } from './common'
import Home from './Home'
import Reader from './Reader'
import Exercises from './Exercises'
import 'katex/dist/katex.min.css'
import './style.css'
import './reading.css'
import './figures.css'

history.scrollRestoration = 'manual'
let visitSeq = 0
function route() {
  const [view, id] = location.hash.slice(1).split('/')
  const target = view === 'lesson' ? block(id) : undefined
  const current = target ? rootOf(target) : undefined
  const ex = view === 'exercise' ? exercises.find((e) => e.id === id) : undefined
  return { current, target, ex, visit: String(++visitSeq) }
}
type Tip = { entry: NonNullable<ReturnType<typeof lookup>>; button: HTMLElement; rect: DOMRect }
function App() {
  const [screen, setScreen] = useState(route)
  const { current, ex, target } = screen
  const [reading, setReading] = useState(current)
  const [question, setQuestion] = useState(ex)
  const [lessonStream, setContinuous] = useState(saved.lessonStream !== false)
  const [practiceStream, setPracticeStream] = useState(saved.practiceStream !== false)
  const continuous = ex ? practiceStream : lessonStream
  const topic = reading ? topicOf(reading) : topics.findIndex((t) => t.id === question?.topicId)
  function changeMode(next: boolean) {
    if (ex && next !== continuous) {
      const id = visibleSection('exercise', ex.id)
      const item = exercises.find((e) => e.id === id)
      const el = document.getElementById(id)
      if (!item || !el) return
      const offset = el.getBoundingClientRect().top
      history.replaceState(
        { ...history.state, exercisePos: { id, offset }, returnFocus: undefined },
        '',
        practice(item),
      )
      save({ practiceStream: next })
      setPracticeStream(next)
      setQuestion(item)
      setScreen(route())
      return
    }
    if (!current || next === continuous) return
    const id = visibleLesson(current.id)
    const pos = position(id)
    history.replaceState({ ...history.state, pos, tab: '', returnFocus: undefined }, '', href(id))
    save({ lessonStream: next, ...(!jump ? { last: pos } : {}) })
    setContinuous(next)
    setReading(block(id))
    setScreen(route())
  }
  const [done, setDone] = useState(saved.done)
  const [drawer, setDrawer] = useState(false)
  const [tip, setTip] = useState<Tip>()
  const [wide, setWide] = useState(false)
  const [offlineWarning, warn] = useState(!persistent())
  const ref = useRef<HTMLButtonElement>(null)
  const jump = history.state?.jump
  function closeTip() {
    setTip(undefined)
    requestAnimationFrame(() => {
      if (tip?.button.isConnected) tip.button.focus({ preventScroll: true })
    })
  }
  useLayoutEffect(() => {
    document.title =
      (reading ? title(reading) + ' · ' : question ? 'تمرین ' + fa(question.number) + ' · ' : '') +
      'مبانی جبر'
  }, [reading, question])
  useLayoutEffect(() => {
    const state = history.state
    if (!current && !ex) scrollTo(0, state?.scroll ?? 0)
    if (state?.returnFocus != null)
      requestAnimationFrame(() => {
        const panel = document.querySelector('.panel-content:not([hidden])')
        if (panel && state.panelScroll) panel.scrollTop = state.panelScroll
        const button = Array.from(document.querySelectorAll<HTMLElement>('[data-reminder]')).filter(
          (n) => n.getClientRects().length,
        )[state.returnFocus]
        button?.focus({ preventScroll: true })
      })
  }, [screen, current, ex])
  useEffect(() => {
    const update = () => {
      setDrawer(false)
      setTip(undefined)
      const next = route()
      setReading(next.current)
      setQuestion(next.ex)
      setScreen(next)
    }
    function follow(hash: string, src?: Tip, resume = false) {
      const pos = current ? position(visibleLesson(current.id)) : undefined
      if (pos && !jump) save({ last: pos })
      history.replaceState(
        {
          ...history.state,
          pos,
          scroll: scrollY,
          returnFocus: src
            ? Array.from(document.querySelectorAll('[data-reminder]'))
                .filter((n) => n.getClientRects().length)
                .indexOf(src.button)
            : undefined,
          panelScroll: document.querySelector('.panel-content:not([hidden])')?.scrollTop,
        },
        '',
      )
      history.pushState({ jump: !!src, resume }, '', hash)
      update()
    }
    function click(e: MouseEvent) {
      if (
        !(e.target instanceof Element) ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.shiftKey ||
        e.metaKey ||
        e.altKey ||
        e.button !== 0
      )
        return
      const btn = e.target.closest<HTMLElement>('[data-reminder]')
      if (btn) {
        const entry = lookup(btn.dataset.reminder!)
        if (entry) setTip({ entry, button: btn, rect: btn.getBoundingClientRect() })
        return
      }
      const a = e.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!a) return
      e.preventDefault()
      follow(
        a.getAttribute('href')!,
        a.hasAttribute('data-jump') ? tip : undefined,
        a.dataset.resume === 'true' || (!!ex && !a.closest('main')),
      )
    }
    const noStorage = () => warn(true)
    addEventListener('popstate', update)
    addEventListener('click', click)
    addEventListener('no-storage', noStorage)
    return () => {
      removeEventListener('popstate', update)
      removeEventListener('click', click)
      removeEventListener('no-storage', noStorage)
    }
  }, [current, ex, tip, jump])
  function mark(id: string) {
    const items = done.includes(id) ? done.filter((item) => item !== id) : [...done, id]
    setDone(items)
    save({ done: items })
  }
  const home = !current && !ex
  return (
    <>
      {offlineWarning && (
        <div className="warning" role="alert">
          مرورگر امکان ذخیرهٔ پیشرفت را ندارد. مطالعه در این نشست ادامه دارد.
        </div>
      )}
      {home ? (
        <Home />
      ) : (
        <>
          <header className="bar" inert={wide}>
            <a className="brand" href="#" aria-label="صفحهٔ اصلی">
              <Logo />
              <span>مبانی جبر</span>
            </a>
            <button
              className="outline"
              ref={ref}
              onClick={() => setDrawer(true)}
              aria-label="فهرست مباحث"
              aria-haspopup="dialog"
            >
              <ListTree />
              <span>{topicNames[topic]}</span>
            </button>
            <div className="mode" role="group" aria-label={ex ? 'نمای تمرین‌ها' : 'نمای جزوه'}>
              <button
                aria-pressed={!continuous}
                aria-label={ex ? 'تک‌تمرین' : 'بخش‌به‌بخش'}
                title={ex ? 'تک‌تمرین' : 'بخش‌به‌بخش'}
                onClick={() => changeMode(false)}
              >
                <BookOpenText />
                <span>{ex ? 'تک‌تمرین' : 'بخش‌به‌بخش'}</span>
              </button>
              <button
                aria-pressed={continuous}
                aria-label="پیوسته"
                title="پیوسته"
                onClick={() => changeMode(true)}
              >
                <Rows3 />
                <span>پیوسته</span>
              </button>
            </div>
            {jump && (
              <button className="back" onClick={() => history.back()}>
                <Undo2 />
                بازگشت
              </button>
            )}
            <div className="head-end">
              <span className="meter" aria-label="پیشرفت مطالعه">
                {fa(done.length)} از {fa(all.length)}
                <progress max={all.length} value={done.length} />
              </span>
              <a href={ex ? lesson(block(saved.last?.id ?? '')) : practice()}>
                {ex ? <BookOpen /> : <NotebookPen />}
                {ex ? 'درس‌ها' : 'تمرین‌ها'}
              </a>
            </div>
          </header>
          <nav className="chapter-rail" aria-label={ex ? 'مباحث تمرین' : 'مباحث درس'} inert={wide}>
            {topics.map((t, i) => (
              <a
                key={t.id}
                aria-current={topic === i ? 'location' : undefined}
                href={ex ? practice(exercises.find((e) => e.topicId === t.id)) : lesson(t.blocks[0])}
              >
                <Glyph i={i} />
                <span>{topicNames[i]}</span>
              </a>
            ))}
          </nav>
          {drawer && (
            <Dialog
              drawer
              label="فهرست مباحث"
              close={() => {
                setDrawer(false)
                ref.current?.focus()
              }}
            >
              <h2>{ex ? 'تمرین‌های فرالی' : 'فهرست مباحث'}</h2>
              {topics.map((t, i) => (
                <details key={t.id} open={topic === i}>
                  <summary>
                    <Glyph i={i} />
                    {topicNames[i]}
                  </summary>
                  {ex
                    ? exercises
                        .filter((e) => e.topicId === t.id)
                        .map((e) => (
                          <a
                            key={e.id}
                            href={practice(e)}
                            aria-current={question === e ? 'page' : undefined}
                          >
                            تمرین {fa(e.number)}
                            <Difficulty level={e.difficulty} />
                          </a>
                        ))
                    : t.blocks
                        .filter((b) => !b.parent)
                        .map((b) => (
                          <a key={b.id} href={lesson(b)} aria-current={reading === b ? 'page' : undefined}>
                            {title(b)}
                            {done.includes(b.id) && <Check aria-label="مطالعه شده" />}
                          </a>
                        ))}
                </details>
              ))}
              <a className="switch" href={ex ? lesson(block(saved.last?.id ?? '')) : practice()}>
                <BookOpen />
                {ex ? 'درس‌ها' : 'تمرین‌های فرالی'}
              </a>
            </Dialog>
          )}
          {current && target && (
            <Reader
              key={screen.visit}
              current={current}
              target={target}
              done={done}
              mark={mark}
              continuous={continuous}
              onRead={setReading}
              onWideChange={setWide}
            />
          )}
          {ex && (
            <Exercises
              key={screen.visit}
              ex={ex}
              question={question ?? ex}
              continuous={continuous}
              onRead={setQuestion}
            />
          )}
          {tip && (
            <Dialog close={closeTip} label="یادآوری" anchor={tip.rect}>
              <h3>
                <Inline html={tip.entry.term} />
              </h3>
              <div className="tip-body">
                <Inline html={tip.entry.summary} />
              </div>
              {tip.entry.source && (
                <a data-jump href={href(tip.entry.source)}>
                  مشاهده در درس <ArrowLeft />
                </a>
              )}
            </Dialog>
          )}
        </>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
