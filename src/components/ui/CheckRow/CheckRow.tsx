import type { ReactNode } from 'react';
import './CheckRow.css';

type CheckRowProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  /** Below the label. */
  hint?: ReactNode;
  /** On the right, e.g. a quantity. */
  detail?: ReactNode;
  /** Crosses the line out once ticked, as on a shopping list. */
  strikes?: boolean;
  disabled?: boolean;
  action?: ReactNode;
};

export function CheckRow({ checked, onChange, label, hint, detail, strikes = false, disabled, action }: CheckRowProps) {
  return (
    <div className="check-row">
      <label className={strikes && checked ? 'check-row-done' : undefined}>
        <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        <span className="grow">
          <span className="check-row-label">{label}</span>
          {hint && <span className="check-row-hint">{hint}</span>}
        </span>
        {detail && <b>{detail}</b>}
      </label>
      {action}
    </div>
  );
}
