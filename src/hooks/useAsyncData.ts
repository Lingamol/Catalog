import { useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }

type SettledState<T> = Extract<AsyncState<T>, { status: 'error' | 'success' }>

interface StoredResult<T> {
  requestId: string
  state: SettledState<T>
}

/**
 * Loads data for `key` and cancels the previous request when `key` changes.
 * `key === null` means "do not load" (idle).
 * `load` must be stable (a module-level function).
 */
export function useAsyncData<T>(
  key: string | null,
  load: (key: string, signal: AbortSignal) => Promise<T>,
) {
  const [result, setResult] = useState<StoredResult<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [resultKey, setResultKey] = useState(key)

  // A stored result belongs only to the key it was loaded for. Drop it when
  // the key changes, so coming back to the same key later never shows an old
  // result. (Adjusting state during render, as the React docs recommend.)
  if (resultKey !== key) {
    setResultKey(key)
    setResult(null)
  }

  useEffect(() => {
    if (key === null) return

    const requestId = `${attempt}:${key}`
    const controller = new AbortController()

    load(key, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setResult({ requestId, state: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : 'Unknown error'
        setResult({ requestId, state: { status: 'error', error: message } })
      })

    return () => controller.abort()
  }, [key, attempt, load])

  // A result counts only if it belongs to the current request,
  // so a stale response can never be shown as the current one.
  let state: AsyncState<T>
  if (key === null) {
    state = { status: 'idle' }
  } else if (result?.requestId === `${attempt}:${key}`) {
    state = result.state
  } else {
    state = { status: 'loading' }
  }

  const retry = () => setAttempt((value) => value + 1)

  return { state, retry }
}
