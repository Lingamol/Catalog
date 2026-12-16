import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

/** Must match the key read by the inline script in index.html. */
const THEME_STORAGE_KEY = 'theme'

/**
 * The inline script in index.html adds `.dark` to <html> before React
 * starts, from the saved theme. Reading the class here keeps the parsing
 * of localStorage in one place. Without a saved theme the page is light.
 */
function readInitialTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  }

  return { theme, toggleTheme }
}
