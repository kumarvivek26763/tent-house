import { createContext, useContext } from 'react'
import { en } from './translations/en'

export const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: en,
})

export function useLanguage() {
  return useContext(LanguageContext)
}
