import type { Show } from '../types/show'
import { PosterPlaceholder } from './PosterPlaceholder'

interface ShowCardProps {
  show: Show
  onSelect: (show: Show) => void
}

export function ShowCard({ show, onSelect }: ShowCardProps) {
  const name = show.name?.trim() || 'Untitled'
  const posterUrl = show.image?.medium
  const year = show.premiered?.slice(0, 4) || 'N/A'
  const genres = Array.isArray(show.genres) ? show.genres : []
  const rating = show.rating?.average
  const ratingText = typeof rating === 'number' ? rating.toFixed(1) : 'N/A'

  return (
    <article className="relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg transition-colors hover:border-amber-600 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-2 has-[button:focus-visible]:outline-amber-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-400 dark:has-[button:focus-visible]:outline-amber-400">
      <div className="aspect-[2/3] w-full bg-slate-100 dark:bg-slate-800">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <PosterPlaceholder />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold leading-tight">
            {/* The ::after layer stretches the button over the whole card.
                The clamp is on the button: a clamp on <h2> does not cut the
                text inside an inline-block button. */}
            <button
              type="button"
              onClick={() => onSelect(show)}
              aria-haspopup="dialog"
              data-show-id={show.id}
              className="line-clamp-2 cursor-pointer text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {name}
            </button>
          </h2>
          <span
            className="shrink-0 font-semibold text-amber-700 dark:text-amber-400"
            aria-label={`Rating: ${ratingText}`}
          >
            ★ {ratingText}
          </span>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400">{year}</p>

        {genres.length > 0 ? (
          <ul className="mt-auto flex flex-wrap gap-2" aria-label="Genres">
            {genres.map((genre) => (
              <li
                key={genre}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {genre}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-auto text-xs text-slate-500">No genres</p>
        )}
      </div>
    </article>
  )
}
