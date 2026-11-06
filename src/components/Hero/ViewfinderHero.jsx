import { ArrowDown } from 'lucide-react'
import { useLanguage } from '@/i18n/useLanguage'
import ViewfinderImage from './ViewfinderImage.jsx'
import './ViewfinderHero.css'

/**
 * HERO — camera viewfinder hero for Vivek Tent House.
 * Quiet editorial left column; all the flourish lives in the interactive
 * viewfinder photograph on the right. Grid areas keep the mobile stack
 * (image directly under the headline) and the desktop two-column layout in
 * one source of truth.
 */
export default function ViewfinderHero() {
  const { t } = useLanguage()
  const c = t.hero
  return (
    <section className="vf" aria-label={c.sectionAria}>
      <div className="vf__inner">
        <p className="vf__eyebrow">{c.eyebrow}</p>

        <h1 className="vf__heading">
          {c.headingLead} <em>{c.headingAccent}</em>
        </h1>

        <div className="vf__stage">
          <ViewfinderImage />
        </div>

        <div className="vf__copy">
          <p>{c.description}</p>
        </div>

        <div className="vf__ctas">
          <a className="vf__cta vf__cta--solid" href={c.primaryCta.href}>
            {c.primaryCta.label}
          </a>
          <a className="vf__cta vf__cta--ghost" href={c.secondaryCta.href}>
            {c.secondaryCta.label}
          </a>
        </div>

        <ul className="vf__labels" aria-label={c.labelsAria}>
          {c.labels.map((label) => (
            <li key={label} className="vf__label">
              {label}
            </li>
          ))}
        </ul>

        <a className="vf__scroll" href="#about">
          <span>{c.scroll}</span>
          <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
