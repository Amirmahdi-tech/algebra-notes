import { useState, useLayoutEffect } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  BookOpenCheck,
  ScanEye,
  KeyRound,
  RotateCcw,
  Bookmark,
} from 'lucide-react'
import { exercises, practice, fa, lookup, lesson, all, topics, type Exercise } from './index'
import { Rich, Inline } from './common'
import { Difficulty, Masthead } from './Engraving'
import { visibleSection } from './progress'

const stages = ['سرنخ اول', 'سرنخ دوم', 'پاسخ و تحلیل']
// Keep answers for the current study tab, including visits to glossary sources.
const stagesById: Record<string, number> = { ...history.state?.steps }
function Question({ ex, compact, question }: { ex: Exercise; compact: boolean; question: Exercise }) {
  const [step, advance] = useState<number>(stagesById[ex.id] ?? 0)
  const i = exercises.indexOf(ex)
  const prefix = ex.id + '-step-'
  const topic = topics.findIndex((t) => t.id === ex.topicId)
  function show(value: number) {
    stagesById[ex.id] = value
    history.replaceState({ ...history.state, steps: stagesById }, '')
    advance(value)
    requestAnimationFrame(() => {
      const el = document.getElementById(prefix + value)
      if (el && (el.getBoundingClientRect().bottom > innerHeight - 18 || value === 0))
        el.scrollIntoView({ block: 'start' })
    })
  }
  return (
    <article id={ex.id} data-exercise={ex.id}>
      <Masthead topic={topic} practice compact={compact}>
        <div className="eyeline">
          <span>تمرین‌های فرالی</span> {fa(i + 1)} از {fa(exercises.length)}
        </div>
        <div className="problem-title">
          <h1>
            تمرین <bdi dir="ltr">{fa(ex.number)}</bdi>
          </h1>
          <Difficulty level={ex.difficulty} />
        </div>
        {!compact && (
          <nav className="problem-map" aria-label="تمرین‌های این مبحث">
            {exercises
              .filter((e) => e.topicId === ex.topicId)
              .map((e) => (
                <a
                  key={e.id}
                  aria-label={'تمرین ' + fa(e.number)}
                  aria-current={question === e ? 'page' : undefined}
                  href={practice(e)}
                  dir="ltr"
                >
                  {fa(e.number)}
                </a>
              ))}
          </nav>
        )}
      </Masthead>
      <Rich html={ex.question} />
      <div className="chips">
        <strong>یادآوری</strong>
        {ex.reminders.map((id) => (
          <button key={id} data-reminder={id} aria-haspopup="dialog">
            <Bookmark />
            <Inline html={lookup(id)!.term} />
          </button>
        ))}
      </div>
      <div className="trail" id={prefix + 0} role="group" aria-label={'مراحل حل تمرین ' + fa(ex.number)}>
        {stages.map((s, n) => {
          const Icon = [ScanEye, KeyRound, BookOpenCheck][n]
          return (
            <button
              key={s}
              className={n === step ? 'reveal' : ''}
              disabled={n > step}
              aria-expanded={n < step}
              onClick={() =>
                n === step
                  ? show(n + 1)
                  : document.getElementById(prefix + (n + 1))?.scrollIntoView({ block: 'start' })
              }
            >
              <Icon />
              {s}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {ex.hints.slice(0, step).map((hint, n) => (
          <aside key={n} id={prefix + (n + 1)} className="hint">
            <h3>
              {n ? <KeyRound /> : <ScanEye />}
              {stages[n]}
            </h3>
            <Rich html={hint} />
          </aside>
        ))}
        {step === 3 && (
          <section className="solution" id={prefix + 3}>
            <h2>پاسخ تشریحی</h2>
            <Rich html={ex.solution} />
            <h2>تحلیل</h2>
            <Rich html={ex.analysis} />
          </section>
        )}
      </div>
      {step > 0 && (
        <button className={step === 3 ? 'reveal reset-steps' : 'reset-steps'} onClick={() => show(0)}>
          <RotateCcw />
          {step === 3 ? 'بستن پاسخ و سرنخ‌ها' : 'بستن سرنخ‌ها'}
        </button>
      )}
    </article>
  )
}

export default function Exercises({
  ex,
  question,
  continuous,
  onRead,
}: {
  ex: Exercise
  question: Exercise
  continuous: boolean
  onRead: (item: Exercise) => void
}) {
  const i = exercises.indexOf(ex)
  const next = continuous ? undefined : exercises[i + 1]
  useLayoutEffect(() => {
    const pos = history.state?.exercisePos
    const initial = () => {
      const item = document.getElementById(ex.id)
      if (!item) return
      if (pos?.id === ex.id) scrollBy(0, item.getBoundingClientRect().top - pos.offset)
      else if (continuous) item.scrollIntoView()
      else scrollTo(0, 0)
    }
    let live = true
    let userScrolled = false
    const markUserScroll = () => {
      userScrolled = true
    }
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key))
        userScrolled = true
    }
    function store() {
      if (!live) return
      const id = visibleSection('exercise', ex.id)
      const item = exercises.find((e) => e.id === id)
      const el = document.getElementById(id)
      if (!item || !el) return
      onRead(item)
      const offset = el.getBoundingClientRect().top
      history.replaceState(
        { ...history.state, steps: stagesById, exercisePos: { id, offset } },
        '',
        practice(item),
      )
    }
    initial()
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
      const item = exercises.find((e) => e.id === visibleSection('exercise', ex.id))
      if (item) onRead(item)
    }
    function change() {
      if (!raf) raf = requestAnimationFrame(syncRead)
      clearTimeout(timer)
      timer = window.setTimeout(store, 100)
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
  }, [ex, continuous, onRead])
  return (
    <main className={'lesson-text exercise' + (continuous ? ' continuous' : '')}>
      {(continuous ? exercises : [ex]).map((item, index) => (
        <Question
          key={item.id}
          ex={item}
          compact={continuous && exercises[index - 1]?.topicId === item.topicId}
          question={question}
        />
      ))}
      <nav className="paging">
        <a href={!continuous && i ? practice(exercises[i - 1]) : lesson(all.at(-1))}>
          <ChevronRight />
          {!continuous && i ? 'تمرین قبلی' : 'بازگشت به درس'}
        </a>
        <a className="primary" href={next ? practice(next) : '#'}>
          {next ? 'تمرین بعدی' : 'صفحهٔ اصلی'}
          <ChevronLeft />
        </a>
      </nav>
    </main>
  )
}
