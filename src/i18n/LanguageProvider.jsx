import { useCallback, useEffect, useMemo, useState } from 'react'
import { LanguageContext } from './useLanguage'
import { translations } from './translations'
import './hindi.css'

const STORAGE_KEY = 'vth-lang'

const readSavedLang = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

/**
 * LANGUAGE PROVIDER
 * English is the default; Hindi is an optional preference stored in
 * localStorage. The <html lang> attribute is the single source of truth for
 * both assistive technology and the Devanagari typography overrides in
 * hindi.css. Completely independent from the theme provider.
 */
export function LanguageProvider({ children }) {
  // index.html resolves the same key before paint; reading it here keeps the
  // first React render identical to what the visitor already sees.
  const [lang, setLangState] = useState(readSavedLang)

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* private mode: language still works for this session */
    }
  }, [lang])

  const setLang = useCallback((next) => {
    setLangState(next === 'hi' ? 'hi' : 'en')
  }, [])

  const value = useMemo(
    () => ({ lang, setLang, t: translations[lang] }),
    [lang, setLang],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}
