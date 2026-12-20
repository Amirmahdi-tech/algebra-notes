import { memo, useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" stroke="currentColor" fill="none" strokeWidth="1.45">
      <ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(-40 16 16)" />
      <ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(40 16 16)" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  )
}
export function Glyph({ i }: { i: number }) {
  return (
    <svg
      viewBox="-19 -19 38 38"
      className="glyph"
      stroke="currentColor"
      strokeWidth="1.35"
      fill="none"
      aria-hidden="true"
    >
      {
        [
          <g>
            <circle r="15" />
            <path d="M0-15L10.6 10.6L-15 0L10.6-10.6L0 15L-10.6-10.6L15 0L-10.6 10.6Z" />
          </g>,
          <g>
            <path d="M-9-10L9 10M-9 10L9-10M-9 0H9" />
            {[-11, 11].map((x) =>
              [-12, 0, 12].map((y) => <circle key={x + ',' + y} cx={x} cy={y} r="2.5" />),
            )}
          </g>,
          <g>
            {Array.from({ length: 12 }, (_, j) => (
              <ellipse key={j} rx="16" ry="7" transform={'rotate(' + j * 15 + ')'} />
            ))}
          </g>,
          <g>
            <circle r="15" />
            <circle r="10" />
            <circle r="5" />
            <path d="M0 0L13-7M0 0L0 15M0 0L-13-7" />
          </g>,
          <g>
            <path d="M0-16L15 11H-15ZM0-16V11M-15 11L7.5-2.5M15 11L-7.5-2.5" />
            <circle r="3" />
          </g>,
        ][i]
      }
    </svg>
  )
}
export const Rich = memo(function Rich({ html }: { html: string }) {
  return <div className="rich" dangerouslySetInnerHTML={{ __html: html }} />
})
export function Inline({ html }: { html: string }) {
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
export function Dialog({
  children,
  close,
  label,
  anchor,
  drawer = false,
}: {
  children: ReactNode
  close: () => void
  label: string
  anchor?: DOMRect
  drawer?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    function place() {
      if (!anchor || matchMedia('(max-width: 720px)').matches) {
        el.style.removeProperty('top')
        el.style.removeProperty('left')
        return
      }
      const h = el.offsetHeight
      el.style.left =
        Math.min(
          innerWidth - el.offsetWidth - 16,
          Math.max(16, anchor.left + anchor.width / 2 - el.offsetWidth / 2),
        ) + 'px'
      el.style.top =
        Math.max(
          12,
          Math.min(
            innerHeight - h - 16,
            anchor.bottom + 12 + h < innerHeight ? anchor.bottom + 12 : anchor.top - h - 12,
          ),
        ) + 'px'
    }
    place()
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('resize', place)
      el.close()
    }
  }, [anchor])
  return (
    <dialog
      className={drawer ? 'drawer' : 'popover'}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      aria-label={label}
    >
      <div className="dialog-in">
        <button className="icon close" onClick={close} aria-label="بستن">
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
