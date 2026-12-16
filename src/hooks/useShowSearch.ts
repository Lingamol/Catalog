import { searchShows } from '../api/tvmaze'
import { useAsyncData } from './useAsyncData'

export function useShowSearch(query: string) {
  return useAsyncData(query === '' ? null : query, searchShows)
}
