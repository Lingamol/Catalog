import { fetchShows } from '../api/tvmaze'
import { useAsyncData } from './useAsyncData'

const CATALOG_KEY = 'catalog'

const loadCatalog = (_key: string, signal: AbortSignal) => fetchShows(signal)

export function useShows() {
  return useAsyncData(CATALOG_KEY, loadCatalog)
}
