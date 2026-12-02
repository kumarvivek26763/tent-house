/**
 * BOOKING FORM FIELD
 * Label + control slot + inline validation message. The error id pairs with
 * the control's aria-describedby (wired in BookingForm), so screen readers
 * announce the message with the input.
 */
export default function BookingFormField({
  id,
  label,
  required,
  optionalLabel,
  error,
  isGroup = false,
  children,
}) {
  const labelContent = (
    <>
      {label}
      {!required && (
        <span className="cb__label-optional">{optionalLabel}</span>
      )}
    </>
  )

  return (
    <div className={`cb__field${error ? ' has-error' : ''}`}>
      {isGroup ? (
        <span id={`${id}-label`} className="cb__label">
          {labelContent}
        </span>
      ) : (
        <label className="cb__label" htmlFor={id}>
          {labelContent}
        </label>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="cb__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
