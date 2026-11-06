import { Fragment } from 'react'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/i18n/useLanguage'

const OPTIONS = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिन्दी' },
]

/**
 * LANGUAGE SELECTOR — compact EN | हिन्दी switch for the navbar.
 * Independent from the theme toggle; the active option carries the same
 * champagne hairline the primary nav uses for the current section.
 */
export function LanguageSelector({ className }) {
  const { lang, setLang, t } = useLanguage()
  const ariaName = { en: t.a11y.english, hi: t.a11y.hindi }

  return (
    <div
      role="group"
      aria-label={t.a11y.languageGroup}
      className={cn(
        'flex h-9 shrink-0 items-center rounded-lg border border-neutral-200 px-1 dark:border-neutral-800',
        className,
      )}
    >
      {OPTIONS.map((option, index) => {
        const isActive = lang === option.code
        return (
          <Fragment key={option.code}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="px-0.5 text-[10px] text-neutral-400 dark:text-neutral-600"
              >
                |
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang(option.code)}
              aria-pressed={isActive}
              aria-label={ariaName[option.code]}
              lang={option.code}
              className={cn(
                'relative rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
                isActive
                  ? 'text-champagne'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100',
              )}
            >
              {option.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 -bottom-0.5 h-px bg-champagne"
                />
              )}
            </button>
          </Fragment>
        )
      })}
    </div>
  )
}
