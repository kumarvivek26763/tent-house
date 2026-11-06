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
  children,
}) {
  return (
    <div className={`cb__field${error ? ' has-error' : ''}`}>
      <label className="cb__label" htmlFor={id}>
        {label}
        {!required && (
          <span className="cb__label-optional">{optionalLabel}</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="cb__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
