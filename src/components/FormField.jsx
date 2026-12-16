// FormField: one labelled input with its error message underneath.
// Accessibility:
//  - <label htmlFor> is linked to the input id (visible label)
//  - the error <p> has an id, and the input points to it with aria-describedby
//  - aria-invalid tells screen readers the field has a problem
export default function FormField({ id, label, error, hint, children, ...inputProps }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <div className="field__control">
        <input
          id={id}
          className="field__input"
          aria-invalid={error ? 'true' : 'false'}
          aria-required="true"
          aria-describedby={describedBy}
          {...inputProps}
        />
        {/* Optional extra content inside the box, e.g. the card badge */}
        {children}
      </div>
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        // aria-live="polite": screen readers read the error without interrupting typing
        <p id={errorId} className="field__error" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
}
