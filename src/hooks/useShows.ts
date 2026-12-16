import { useEffect, useState } from 'react'
import { fetchShows } from '../api/tvmaze'
import type { Show } from '../types/show'

type ShowsState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; shows: Show[] }

export function useShows() {
  const [state, setState] = useState<ShowsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchShows(controller.signal)
      .then((shows) => setState({ status: 'success', shows }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Unknown error'
        setState({ status: 'error', error: message })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  return { state, retry }
}
