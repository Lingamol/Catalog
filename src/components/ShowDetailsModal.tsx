import { useEffect, useId, useRef } from 'react'
import type { MouseEvent } from 'react'
import type { Show } from '../types/show'
import { PosterPlaceholder } from './PosterPlaceholder'

interface ShowDetailsModalProps {
  show: Show | null
  onClose: () => void
}

const premieredFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

function toText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * The API summary is HTML (p, b, i, br). Returns its text as paragraphs.
 * DOMParser does not run scripts and the text is rendered as text,
 * so no HTML from the API ever reaches the page.
 */
function toPlainParagraphs(html: unknown): string[] {
  const source = toText(html)
  if (source === '') return []
  const withBreaks = source.replace(/<br\s*\/?>|<\/p>/gi, '\n')
  const text =
    new DOMParser().parseFromString(withBreaks, 'text/html').body.textContent ?? ''
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
}

function formatPremiered(value: unknown): string {
  const source = toText(value)
  if (source === '') return ''
  const date = new Date(source)
  return Number.isNaN(date.getTime()) ? '' : premieredFormat.format(date)
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function getRuntime(show: Show): string {
  const minutes = isPositiveNumber(show.runtime)
    ? show.runtime
    : isPositiveNumber(show.averageRuntime)
      ? show.averageRuntime
      : null
  return minutes === null ? '' : `${minutes} min`
}

/**
 * The dialog returns focus to the element that opened it. If a new search
 * result replaced the grid while the dialog was open, that element is gone
 * and focus falls to <body>. Then focus the card of the same show, or else
 * the search field.
 */
function restoreFocus(opener: Element | null, showId: number | undefined) {
  if (opener?.isConnected) return
  const target =
    (showId !== undefined &&
      document.querySelector<HTMLElement>(`[data-show-id="${showId}"]`)) ||
    document.querySelector<HTMLElement>('input[type="search"]')
  target?.focus()
}

export function ShowDetailsModal({ show, onClose }: ShowDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<Element | null>(null)
  const pressStartedOnBackdrop = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (show && dialog && !dialog.open) {
      openerRef.current = document.activeElement
      dialog.showModal()
    }
  }, [show])

  const close = () => dialogRef.current?.close()

  const handleClose = () => {
    restoreFocus(openerRef.current, show?.id)
    openerRef.current = null
    onClose()
  }

  // A click closes the dialog only if it both started and ended on the
  // backdrop, so selecting text and releasing outside does not close it.
  const handleMouseDown = (event: MouseEvent<HTMLDialogElement>) => {
    pressStartedOnBackdrop.current = event.target === event.currentTarget
  }
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (pressStartedOnBackdrop.current && event.target === event.currentTarget) {
      close()
    }
    pressStartedOnBackdrop.current = false
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      // The <dialog> box has no border, padding or scrollbar of its own: the
      // panel inside fills it. So a click whose target is the dialog itself
      // can only be a click on the backdrop.
      className="m-auto max-h-none w-[calc(100%-2rem)] max-w-3xl overflow-visible border-0 bg-transparent p-0 text-slate-900 backdrop:bg-slate-950/60 dark:text-slate-100"
    >
      {show && <ShowDetails show={show} titleId={titleId} onClose={close} />}
    </dialog>
  )
}

interface ShowDetailsProps {
  show: Show
  titleId: string
  onClose: () => void
}

function ShowDetails({ show, titleId, onClose }: ShowDetailsProps) {
  const name = toText(show.name) || 'Untitled'
  const posterUrl = show.image?.medium || show.image?.original
  const genres = Array.isArray(show.genres)
    ? show.genres.filter((genre) => toText(genre) !== '')
    : []
  const rating = show.rating?.average
  const ratingText =
    typeof rating === 'number' && Number.isFinite(rating) ? rating.toFixed(1) : ''
  const summary = toPlainParagraphs(show.summary)

  const facts = [
    { label: 'Premiered', value: formatPremiered(show.premiered) },
    { label: 'Status', value: toText(show.status) },
    { label: 'Language', value: toText(show.language) },
    { label: 'Runtime', value: getRuntime(show) },
  ].filter((fact) => fact.value !== '')

  return (
    <div className="relative grid max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-2xl sm:grid-cols-[200px_1fr] dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-amber-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 dark:focus-visible:outline-amber-400"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>

      <div className="mx-auto aspect-[2/3] w-full max-w-[200px] overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
        {posterUrl ? (
          <img src={posterUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <PosterPlaceholder />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pr-10">
          <h2 id={titleId} className="text-2xl font-bold leading-tight">
            {name}
          </h2>
          {ratingText !== '' && (
            <span
              className="font-semibold text-amber-700 dark:text-amber-400"
              aria-label={`Rating: ${ratingText}`}
            >
              ★ {ratingText}
            </span>
          )}
        </div>

        {genres.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Genres">
            {genres.map((genre) => (
              <li
                key={genre}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {genre}
              </li>
            ))}
          </ul>
        )}

        {facts.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {facts.map((fact) => (
              <div key={fact.label} className="contents">
                <dt className="text-slate-600 dark:text-slate-400">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {summary.length > 0 && (
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {summary.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
