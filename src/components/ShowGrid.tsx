import type { Show } from '../types/show'
import { ShowCard } from './ShowCard'

interface ShowGridProps {
  shows: Show[]
  onSelect: (show: Show) => void
}

export function ShowGrid({ shows, onSelect }: ShowGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {shows.map((show) => (
        <li key={show.id}>
          <ShowCard show={show} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}
