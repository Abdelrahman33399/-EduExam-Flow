import { useId } from 'react';

export default function Field({ label, hint, numeric = false, ...inputProps }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className={`input${numeric ? ' input--num' : ''}`} {...inputProps} />
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}
