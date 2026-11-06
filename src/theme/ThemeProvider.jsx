import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ThemeContext } from './useTheme'
import './theme.css'

const STORAGE_KEY = 'vth-theme'
const TRANSITION_MS = 420

const readSavedTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ThemeProvider({ children }) {
  // The pre-paint script in index.html has already resolved data-theme from
  // localStorage; reading the same source here keeps React and the DOM in
  // agreement without a flash.
  const [theme, setTheme] = useState(readSavedTheme)
  const prevTheme = useRef(null)
  const transitionTimer = useRef(null)

  // Root state sync: one attribute is the single source of truth for CSS.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)

    // On an actual user toggle (not mount), run a short color-transition
    // window. Reduced motion skips it entirely; photographs and the hero's
    // pointer transforms are never animated by this gate (colors only).
    if (prevTheme.current && prevTheme.current !== theme) {
      if (!prefersReducedMotion()) {
        root.classList.add('theme-transition')
        clearTimeout(transitionTimer.current)
        transitionTimer.current = setTimeout(() => {
          root.classList.remove('theme-transition')
        }, TRANSITION_MS)
      }
    }
    prevTheme.current = theme

    return () => {
      if (transitionTimer.current) {
        clearTimeout(transitionTimer.current)
      }
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* private mode: theme still works for this session */
      }
      return next
    })
  }, [])

  const value = { theme, toggleTheme }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
