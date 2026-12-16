import type { SearchResult, Show } from '../types/show'

const API_BASE = 'https://api.tvmaze.com'
const SHOWS_URL = `${API_BASE}/shows?page=0`
export const SHOWS_LIMIT = 20

const NETWORK_ERROR_MESSAGE =
  'Network error. Please check your internet connection and try again.'

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response

  try {
    response = await fetch(url, { signal })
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

  return response.json()
}

function assertArray(data: unknown): asserts data is unknown[] {
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format')
  }
}

export async function fetchShows(signal?: AbortSignal): Promise<Show[]> {
  const data = await getJson(SHOWS_URL, signal)
  assertArray(data)
  return (data as Show[]).slice(0, SHOWS_LIMIT)
}

export async function searchShows(
  query: string,
  signal?: AbortSignal,
): Promise<Show[]> {
  const url = `${API_BASE}/search/shows?q=${encodeURIComponent(query)}`
  const data = await getJson(url, signal)
  assertArray(data)
  return (data as Partial<SearchResult>[])
    .map((item) => item?.show)
    .filter((show): show is Show => typeof show === 'object' && show !== null)
}
