import { Suspense, lazy, useState } from 'react'
import { ArrowLeft, BookOpen, ListTree, NotebookPen, Pause, Play, Search } from 'lucide-react'
import { Logo, Glyph } from './common'
import { all, topics, topicOf, topicNames, block, lesson, practice, title, page, fa } from './index'
import { saved } from './progress'

const Cover = lazy(() => import('./figures/Space').then((m) => ({ default: m.Cover })))

// Fine-line variations of the five symbols used in the reader's chapter rail.
function ChapterArt({ index }: { index: number }) {
  const repeat = (n: number, draw: (i: number) => React.ReactNode) =>
    Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>)
  return (
    <svg
      className="glyph"
      viewBox="-36 -36 72 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      {index === 0 &&
        repeat(16, (i) => (
          <g transform={`rotate(${i * 22.5})`}>
            <path d="M0 -30L21.21 21.21" />
            <circle cy="-30" r="1.7" fill="currentColor" />
          </g>
        ))}
      {index === 1 &&
        repeat(9, (i) => {
          const y = (i - 4) * 6.4
          return (
            <>
              <path d={`M-25 ${y}C-6 ${y} 6 ${-y} 25 ${-y}`} />
              <circle cx="-27" cy={y} r="1.7" />
              <circle cx="27" cy={-y} r="1.7" />
            </>
          )
        })}
      {index === 2 && repeat(20, (i) => <ellipse rx="32" ry="14" transform={`rotate(${i * 9})`} />)}
      {index === 3 &&
        repeat(3, (i) => (
          <g transform={`rotate(${i * 120})`}>
            {repeat(7, (j) => (
              <circle cy="-12" r={4 + j * 2.55} />
            ))}
          </g>
        ))}
      {index === 4 &&
        repeat(13, (i) => (
          <path d="M0 -34L29.45 17H-29.45Z" transform={`rotate(${i * 4}) scale(${1 - i * 0.051})`} />
        ))}
    </svg>
  )
}

function Orbit() {
  const [paused, setPaused] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <div className="orbit">
      <svg className="construction" viewBox="-320 -240 640 480" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth=".8">
          <circle r="208" opacity=".28" />
          <circle r="216" strokeDasharray="1 6.54" opacity=".6" />
          <path d="M-306 0H306M0 -232V232" opacity=".28" strokeDasharray="4 6" />
          <ellipse rx="308" ry="142" transform="rotate(-24)" opacity=".55" strokeDasharray="2 6" />
          <path d="M-242-138h14m-7-7v14M239 133h14m-7-7v14M-5-208H5M-5 208H5" stroke="var(--amber)" />
        </g>
        <g fill="var(--amber)">
          <circle cx="-150" cy="-144" r="2.6" />
          <circle cx="150" cy="144" r="2.6" />
        </g>
      </svg>
      <Suspense fallback={<Glyph i={2} />}>
        <Cover paused={paused} />
      </Suspense>
      <button
        className="icon pause"
        aria-label={paused ? 'حرکت چنبره' : 'توقف حرکت'}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
      <span className="identity" dir="ltr">
        𝕋² ≅ S¹ × S¹
      </span>
    </div>
  )
}

export default function Home({ openIndex }: { openIndex: (search: boolean) => void }) {
  const last = block(saved.last?.id ?? '')
  return (
    <main className="home">
      <div className="cover">
        <header>
          <strong>
            <Logo />
            بخش سوم
          </strong>
          <nav aria-label="راهنمای جزوه">
            <a href={lesson()}>
              <BookOpen />
              درس‌ها
            </a>
            <a href={practice()}>
              <NotebookPen />
              <span>
                تمرین‌ها<span className="author">ی فرالی</span>
              </span>
            </a>
            <button
              className="find"
              aria-label="جست‌وجو"
              aria-haspopup="dialog"
              onClick={() => openIndex(true)}
            >
              <Search />
              <span>جست‌وجو</span>
              <kbd dir="ltr">Ctrl K</kbd>
            </button>
          </nav>
        </header>
        <section className="hero">
          <article>
            <h1>مبانی جبر</h1>
            <p>از گروه‌های دوری تا گروه‌های خارج‌قسمتی</p>
            <div className="actions">
              <a className="primary" data-resume={!!last} href={lesson(last)}>
                {last ? 'ادامهٔ مطالعه' : 'شروع مطالعه'}
                <ArrowLeft />
              </a>
              <button className="browse" aria-haspopup="dialog" onClick={() => openIndex(false)}>
                <ListTree />
                فهرست مباحث
              </button>
            </div>
            {last && (
              <small>
                {topicNames[topicOf(last)]} ‌ /‌ {title(last)} ‌ / صفحهٔ {page(last)}
              </small>
            )}
          </article>
          <Orbit />
        </section>
        <section className="syllabus" aria-label="مسیر مطالعه">
          <div className="path-heading">
            <h2>مسیر مطالعه</h2>
            <span>
              {fa(saved.done.length)} از {fa(all.length)} بخش
              <progress aria-label="پیشرفت مطالعه" max={all.length} value={saved.done.length} />
            </span>
          </div>
          <footer>
            {topics.map((t, i) => {
              const parts = t.blocks.filter((b) => !b.parent)
              const read = parts.filter((b) => saved.done.includes(b.id)).length
              return (
                <a key={t.id} href={lesson(t.blocks[0])} className="chapter">
                  <ChapterArt index={i} />
                  <span>
                    {topicNames[i]}
                    <small>
                      {read === parts.length
                        ? 'مطالعه شد'
                        : read
                          ? fa(read) + ' از ' + fa(parts.length) + ' بخش'
                          : fa(parts.length) + ' بخش'}
                    </small>
                  </span>
                </a>
              )
            })}
          </footer>
        </section>
      </div>
    </main>
  )
}
