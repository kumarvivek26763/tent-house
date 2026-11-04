/**
 * FOOTER — COPYRIGHT BAR
 * Year is computed at render, and the only credit is an honest one.
 */
export default function FooterBottom() {
  const year = new Date().getFullYear()

  return (
    <div className="ft__bottom">
      <p>© {year} Vivek Tent House. All Rights Reserved.</p>
      <p className="ft__bottom-note">Designed with care.</p>
    </div>
  )
}
