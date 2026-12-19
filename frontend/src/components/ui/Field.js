export default function Field({ label, id, hint, ...inputProps }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <input className="field-input" id={id} {...inputProps} />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}
