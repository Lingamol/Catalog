import { useEffect, useRef, useState } from 'react'

/**
 * Holds the text in the search field and the query to search for.
 * `searchQuery` is the single source of truth for the search: it changes
 * only here, after `delayMs` of no typing, or at once when the field
 * becomes empty, so an old query can never come back.
 */
export function useSearchQuery(delayMs: number) {
  const [query, setQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const changeQuery = (value: string) => {
    setQuery(value)
    clearTimeout(timerRef.current)

    const trimmed = value.trim()
    if (trimmed === '') {
      setSearchQuery('')
      return
    }
    timerRef.current = setTimeout(() => setSearchQuery(trimmed), delayMs)
  }

  return { query, searchQuery, changeQuery }
}
