import { useState } from 'react'
import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { SearchBar } from './components/SearchBar'
import { ShowDetailsModal } from './components/ShowDetailsModal'
import { ShowGrid } from './components/ShowGrid'
import { ThemeToggle } from './components/ThemeToggle'
import { useSearchQuery } from './hooks/useSearchQuery'
import { useShows } from './hooks/useShows'
import { useShowSearch } from './hooks/useShowSearch'
import type { Show } from './types/show'

const SEARCH_DEBOUNCE_MS = 400

function App() {
  const { query, searchQuery, changeQuery } = useSearchQuery(SEARCH_DEBOUNCE_MS)
  const [selectedShow, setSelectedShow] = useState<Show | null>(null)

  const catalog = useShows()
  const search = useShowSearch(searchQuery)

  const renderContent = () => {
    if (search.state.status === 'idle') {
      const { state, retry } = catalog
      if (state.status === 'error') {
        return <ErrorMessage message={state.error} onRetry={retry} />
      }
      if (state.status === 'success') {
        return <ShowGrid shows={state.data} onSelect={setSelectedShow} />
      }
      return <Loader />
    }

    const { state, retry } = search
    if (state.status === 'error') {
      return (
        <ErrorMessage
          title="Search failed."
          message={state.error}
          onRetry={retry}
        />
      )
    }
    if (state.status === 'success') {
      if (state.data.length === 0) {
        return (
          <p role="status" className="py-24 text-center text-lg text-slate-600 dark:text-slate-400">
            No TV shows found
          </p>
        )
      }
      return <ShowGrid shows={state.data} onSelect={setSelectedShow} />
    }
    return <Loader label="Searching shows…" />
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          TV Shows Catalog
        </h1>
        <ThemeToggle />
      </header>

      <div className="mb-8">
        <SearchBar value={query} onChange={changeQuery} />
      </div>

      <main>{renderContent()}</main>

      <ShowDetailsModal
        show={selectedShow}
        onClose={() => setSelectedShow(null)}
      />
    </div>
  )
}

export default App
