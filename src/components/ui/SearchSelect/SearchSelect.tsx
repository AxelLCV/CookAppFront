import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { normalize } from '@/utils/text';
import { TextField } from '../Field/Field';
import './SearchSelect.css';

type SearchSelectProps<T> = {
  label: string;
  hideLabel?: boolean;
  placeholder?: string;
  /** Names this kind of search, for the cache. */
  searchKey: string;
  search: (text: string) => Promise<T[]>;
  getKey: (item: T) => string | number;
  getLabel: (item: T) => string;
  onSelect: (item: T) => void;
  /** Offered below the results: what to do with a text that isn't in the list. */
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => string;
  createHint?: string;
  /** Doesn't offer to create a name that is already in the results. */
  isCreateForNewOnly?: boolean;
  /** Shows the whole list before anything is typed: for short lists. */
  showsAll?: boolean;
  /** Leaves out some of the results. */
  isHidden?: (item: T) => boolean;
  /** Said when nothing matches. */
  emptyLabel?: string;
};

const MIN_LENGTH = 2;

/** Type a few letters, pick one of the results: ingredients, recipes, utensils... */
export function SearchSelect<T>(props: SearchSelectProps<T>) {
  const { label, hideLabel, placeholder, searchKey, search, getKey, getLabel, onSelect, onCreate, createLabel, createHint } = props;
  const { isCreateForNewOnly = false, showsAll = false, isHidden, emptyLabel } = props;
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const current = text.trim();
  const query = useDebouncedValue(current, 250);
  const minLength = showsAll ? 0 : MIN_LENGTH;
  const { data: results, isFetching } = useQuery({
    queryKey: ['search', searchKey, query],
    queryFn: () => search(query),
    enabled: isOpen && query.length >= minLength,
    retry: false,
  });

  const finish = (action: () => void) => {
    action();
    setText('');
  };
  const isUpToDate = results !== undefined && !isFetching && query === current;
  const shown = current.length >= minLength ? (results ?? []).filter((item) => !isHidden?.(item)).slice(0, showsAll ? undefined : 8) : [];
  const exact = isCreateForNewOnly ? results?.find((item) => normalize(getLabel(item)) === normalize(current)) : undefined;
  // With isCreateForNewOnly, only once it is sure that the name is new.
  const canCreate = Boolean(current && onCreate && (!isCreateForNewOnly || (isUpToDate && !exact) || (current.length < minLength)));
  const isEmpty = Boolean(emptyLabel && current.length >= minLength && isUpToDate && shown.length === 0);

  return (
    <div className="search-select" onFocus={() => setIsOpen(true)} onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)}>
      <TextField
        label={label}
        hideLabel={hideLabel}
        placeholder={placeholder}
        value={text}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          if (exact && isUpToDate) finish(() => onSelect(exact));
          else if (canCreate) finish(() => onCreate!(current));
        }}
      />
      {isOpen && (shown.length > 0 || isEmpty || canCreate) && (
        // Pressing a result must not close the list before the press counts.
        <ul className="search-select-results" onMouseDown={(event) => event.preventDefault()}>
          {shown.map((item) => (
            <li key={getKey(item)}>
              <button type="button" onClick={() => finish(() => onSelect(item))}>{getLabel(item)}</button>
            </li>
          ))}
          {isEmpty && <li className="search-select-empty">{emptyLabel}</li>}
          {canCreate && (
            <li>
              <button type="button" className="search-select-create" onClick={() => finish(() => onCreate!(current))}>
                {createLabel?.(current) ?? current}
                {createHint && <span className="search-select-hint">{createHint}</span>}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
