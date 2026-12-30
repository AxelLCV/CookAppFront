import { useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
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
  children?: ReactNode;
};

const MIN_LENGTH = 2;

/** Type a few letters, pick one of the results: ingredients, recipes, utensils... */
export function SearchSelect<T>(props: SearchSelectProps<T>) {
  const { label, hideLabel, placeholder, searchKey, search, getKey, getLabel, onSelect, onCreate, createLabel } = props;
  const [text, setText] = useState('');
  const query = useDebouncedValue(text.trim(), 250);
  const { data: results = [] } = useQuery({
    queryKey: ['search', searchKey, query],
    queryFn: () => search(query),
    enabled: query.length >= MIN_LENGTH,
    retry: false,
  });

  const finish = (action: () => void) => {
    action();
    setText('');
  };
  const current = text.trim();
  const shown = current.length >= MIN_LENGTH ? results.slice(0, 8) : [];

  return (
    <div className="search-select">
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
          if (current && onCreate) finish(() => onCreate(current));
        }}
      />
      {current && (shown.length > 0 || onCreate) && (
        <ul className="search-select-results">
          {shown.map((item) => (
            <li key={getKey(item)}>
              <button type="button" onClick={() => finish(() => onSelect(item))}>{getLabel(item)}</button>
            </li>
          ))}
          {onCreate && (
            <li>
              <button type="button" className="search-select-create" onClick={() => finish(() => onCreate(current))}>
                {createLabel?.(current) ?? current}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
