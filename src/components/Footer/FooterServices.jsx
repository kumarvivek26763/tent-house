/**
 * FOOTER — SERVICES LABELS
 * These are informational labels, not links: the Services section is a
 * horizontal reel without per-service anchor ids, so fake deep links would
 * be broken links. Clicking "Services" in the Explore column lands there.
 */
const SERVICE_LABELS = [
  'Wedding Decoration',
  'Tent Decoration',
  'Stage Decoration',
  'Lighting Decoration',
  'Event Arrangements',
]

export default function FooterServices() {
  return (
    <div className="ft__band ft__services">
      <h3 className="ft__heading">Our Services</h3>
      <ul className="ft__link-list" role="list">
        {SERVICE_LABELS.map((label) => (
          <li key={label} className="ft__label">
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
