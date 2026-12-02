export default function PortfolioNotice({
  title,
  message,
  actionLabel,
  onAction,
  role = 'status',
}) {
  return (
    <div className="portfolio__state" role={role}>
      <span className="portfolio__state-mark" aria-hidden="true" />
      <p className="portfolio__state-title">{title}</p>
      {message && <p className="portfolio__state-copy">{message}</p>}
      {onAction && (
        <button
          type="button"
          className="portfolio__state-action"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
