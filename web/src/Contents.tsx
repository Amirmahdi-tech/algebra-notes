import { useEffect, useRef, useState } from 'react'
import { BookOpen, CircleCheck, ChevronDown, NotebookPen, Search, SearchX } from 'lucide-react'
import { Dialog, Glyph } from './common'
import { Difficulty } from './Engraving'
import { topics, topicNames, exercises, lesson, practice, title, fa } from './index'
import { saved } from './progress'

function normalize(text: string) {
  return fa(text.toLowerCase())
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[٠-٩]/g, (digit) => fa(digit.charCodeAt(0) - 0x660))
    .replace(/[٫/]/g, '.')
    .replace(/[\s\u200c\u064b-\u065f]/g, '')
}

type Props = {
  topic: number
  reading?: string
  question?: string
  search: boolean
  close: () => void
}

export default function Contents({ topic, reading, question, search, close }: Props) {
  const [preferredPractice, setPractice] = useState(!!question)
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (search) input.current?.focus()
  }, [search])
  const query = normalize(text)
  const groups = topics.map((t, i) => {
    const match = (name: string) => normalize(topicNames[i] + ' ' + name).includes(query)
    const lessons = t.blocks.filter((b) => !b.parent && match(title(b)))
    const problems = exercises.filter((e) => e.topicId === t.id && match('تمرین ' + e.number))
    return { id: t.id, i, lessons, problems }
  })
  const lessons = groups.reduce((n, g) => n + g.lessons.length, 0)
  const problems = groups.reduce((n, g) => n + g.problems.length, 0)
  // Show the matching category automatically, preserving the selected tab when the search clears.
  const practiceMode = !!lessons === !!problems ? preferredPractice : !!problems
  const empty = !problems && !lessons
  return (
    <Dialog drawer label="فهرست مباحث" close={close}>
      <header>
        <h2>فهرست مباحث</h2>
        <label>
          <Search />
          <input
            type="search"
            ref={input}
            value={text}
            aria-label="جست‌وجو در فهرست"
            placeholder="عنوان درس یا شمارهٔ تمرین"
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div className="categories" role="group" aria-label="نوع محتوا">
          <button disabled={!lessons} aria-pressed={!practiceMode} onClick={() => setPractice(false)}>
            <BookOpen />
            درس‌ها <span>{fa(lessons)}</span>
          </button>
          <button disabled={!problems} aria-pressed={practiceMode} onClick={() => setPractice(true)}>
            <NotebookPen />
            تمرین‌ها <span>{fa(problems)}</span>
          </button>
        </div>
      </header>
      <div className="results" key={String(practiceMode) + query}>
        {groups.map(({ id, i, lessons, problems }) => {
          if (!(practiceMode ? problems : lessons).length) return null
          const completed = lessons.filter((b) => saved.done.includes(b.id)).length
          return (
            <details key={id} open={!!query || i === Math.max(0, topic)}>
              <summary>
                <Glyph i={i} />
                {topicNames[i]}
                {!practiceMode && (
                  <span className="tally" aria-label={fa(completed) + ' بخش مطالعه شده'}>
                    {fa(completed)} از {fa(lessons.length)}
                  </span>
                )}
                <ChevronDown aria-hidden="true" />
              </summary>
              {practiceMode
                ? problems.map((e) => (
                    <a key={e.id} href={practice(e)} aria-current={question === e.id ? 'page' : undefined}>
                      <span>
                        تمرین <bdi dir="ltr">{fa(e.number)}</bdi>
                      </span>
                      <Difficulty level={e.difficulty} />
                    </a>
                  ))
                : lessons.map((b) => (
                    <a key={b.id} href={lesson(b)} aria-current={reading === b.id ? 'page' : undefined}>
                      {title(b)}
                      {saved.done.includes(b.id) && <CircleCheck aria-label="مطالعه شده" />}
                    </a>
                  ))}
            </details>
          )
        })}
        {empty && (
          <div role="status">
            <SearchX />
            نتیجه‌ای پیدا نشد.
            <button
              onClick={() => {
                setText('')
                input.current?.focus()
              }}
            >
              پاک کردن جست‌وجو
            </button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
