import { Suspense, lazy, useState } from 'react'
import { ArrowLeft, Pause, Play } from 'lucide-react'
import { Logo, Glyph } from './common'
import { topics, topicOf, topicNames, block, lesson, practice, title, page } from './index'
import { saved } from './progress'
const Cover = lazy(() => import('./figures/Space').then((m) => ({ default: m.Cover })))
export default function Home() {
  const last = block(saved.last?.id ?? '')
  const [paused, setPaused] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <main className="home">
      <div className="cover">
        <header>
          <strong>
            <Logo />
            بخش سوم
          </strong>
          <nav>
            <a href={lesson()}>درس‌ها</a>
            <a href={practice()}>تمرین‌های فرالی</a>
          </nav>
        </header>
        <section className="hero">
          <article>
            <h1>مبانی جبر</h1>
            <p>از گروه‌های دوری تا گروه‌های خارج‌قسمتی</p>
            <a className="primary" data-resume={!!last} href={lesson(last)}>
              {last ? 'ادامهٔ مطالعه' : 'شروع مطالعه'}
              <ArrowLeft />
            </a>
            {last && (
              <small>
                {topicNames[topicOf(last)]} ‌ /‌ {title(last)} ‌ / صفحهٔ {page(last)}
              </small>
            )}
          </article>
          <div className="orbit">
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
          </div>
        </section>
        <footer>
          {topics.map((t, i) => (
            <a key={t.id} href={lesson(t.blocks[0])}>
              <Glyph i={i} />
              {topicNames[i]}
            </a>
          ))}
        </footer>
      </div>
    </main>
  )
}
