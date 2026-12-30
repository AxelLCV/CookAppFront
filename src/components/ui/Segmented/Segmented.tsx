import './Segmented.css';

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** What it stands on, so that the other choices stay visible. */
  on?: 'accent' | 'white';
};

/** A few choices side by side, one at a time. */
export function Segmented<T extends string>({ label, value, options, onChange, on = 'accent' }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={`segmented segmented-on-${on}`}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
