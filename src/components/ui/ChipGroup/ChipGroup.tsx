import { PlusIcon } from '@phosphor-icons/react';
import './ChipGroup.css';

type ChipGroupProps<T extends string | number> = {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onChange: (selected: T[]) => void;
  /** Only one at a time; pressing it again clears it. */
  single?: boolean;
  /** A last chip that adds an option which doesn't exist yet. */
  onAdd?: () => void;
  addLabel?: string;
};

export function ChipGroup<T extends string | number>({ label, options, selected, onChange, single = false, onAdd, addLabel }: ChipGroupProps<T>) {
  const toggle = (value: T) => {
    if (selected.includes(value)) onChange(selected.filter((item) => item !== value));
    else onChange(single ? [value] : [...selected, value]);
  };
  return (
    <div role="group" aria-label={label} className="wrap">
      {options.map((option) => (
        <button key={option.value} type="button" className="chip" aria-pressed={selected.includes(option.value)} onClick={() => toggle(option.value)}>
          {option.label}
        </button>
      ))}
      {onAdd && (
        <button type="button" className="chip chip-add" onClick={onAdd}>
          <PlusIcon size={18} weight="bold" />
          {addLabel}
        </button>
      )}
    </div>
  );
}
