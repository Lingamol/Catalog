import type { Show } from '../types/show'

const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'
export const SHOWS_LIMIT = 20

const NETWORK_ERROR_MESSAGE =
  'Network error. Please check your internet connection and try again.'

export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
  let response: Response

  try {
    response = await fetch(SHOWS_URL, { signal })
  } catch (error) {
    // fetch rejects with TypeError on network failures (offline, DNS, CORS).
    // AbortError is a DOMException, so it is rethrown unchanged.
    if (error instanceof TypeError) {
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error })
    }
    throw error
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const data: unknown = await response.json()

  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format')
  }

  return (data as Show[]).slice(0, SHOWS_LIMIT)
}
