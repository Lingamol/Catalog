import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { ShowGrid } from './components/ShowGrid'
import { useShows } from './hooks/useShows'

function App() {
  const { state, retry } = useShows()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          TV Shows Catalog
        </h1>
      </header>

      <main>
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && (
          <ErrorMessage message={state.error} onRetry={retry} />
        )}
        {state.status === 'success' && <ShowGrid shows={state.shows} />}
      </main>
    </div>
  )
}

export default App
