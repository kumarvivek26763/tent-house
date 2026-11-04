/**
 * CONTACT ITEM
 * One row: ringed icon + small label + value content (links, <address>,
 * whatever the caller passes). Keeps the left column list visually even.
 */
export default function ContactItem({ icon: Icon, label, children }) {
  return (
    <div className="cb__contact-item">
      <span aria-hidden="true" className="cb__contact-icon">
        <Icon className="cb__contact-icon-svg" strokeWidth={1.25} />
      </span>
      <div className="cb__contact-body">
        <span className="cb__contact-label">{label}</span>
        <div className="cb__contact-value">{children}</div>
      </div>
    </div>
  )
}
