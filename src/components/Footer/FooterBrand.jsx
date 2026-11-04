/**
 * FOOTER — BRAND COLUMN
 * Wordmark + tagline + short brand description, and the social row only
 * when real profile URLs are configured (none are yet, so it stays empty —
 * see the SOCIAL_LINKS note in Footer.jsx).
 */
export default function FooterBrand({ socialLinks = [] }) {
  return (
    <div className="ft__band ft__brand">
      <p className="ft__wordmark">Vivek Tent House</p>
      <p className="ft__tagline">
        Creating beautiful spaces. Making celebrations unforgettable.
      </p>
      <p className="ft__description">
        From elegant wedding decorations to grand event setups, we bring
        creativity, quality, and care to every celebration.
      </p>

      {socialLinks.length > 0 && (
        <div className="ft__social">
          {socialLinks.map((social) => (
            <a
              key={social.id}
              className="ft__social-link"
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.label} (opens in a new tab)`}
            >
              <social.Icon className="ft__social-icon" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
