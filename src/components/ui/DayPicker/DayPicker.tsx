import { useState } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { addDays, listDays, startOfWeek, today } from '@/utils/dates';
import { useDateFormat } from '@/hooks/useDateFormat';
import { IconButton } from '../IconButton/IconButton';
import './DayPicker.css';

type DayPickerProps = {
  title: string;
  selected: string[];
  onChange: (days: string[]) => void;
  /** Only one day at a time. */
  single?: boolean;
  weeks?: number;
  max?: number;
};

/** Any days, in a row or not. Days already past can't be chosen. */
export function DayPicker({ title, selected, onChange, single = false, weeks = 2, max = 31 }: DayPickerProps) {
  const { t } = useTranslation();
  const { month, longDay, narrowWeekday } = useDateFormat();
  const firstWeek = startOfWeek(today());
  const [start, setStart] = useState(() => (selected.length > 0 ? startOfWeek([...selected].sort()[0]!) : firstWeek));
  const days = listDays(start, weeks * 7);

  const toggle = (day: string) => {
    if (single) onChange([day]);
    else onChange(selected.includes(day) ? selected.filter((item) => item !== day) : [...selected, day].sort());
  };

  return (
    <div className="stack">
      <div className="row-between">
        <h2>{title}</h2>
      </div>
      <div className="row-between">
        <IconButton label={t('earlier')} variant="soft" disabled={start <= firstWeek} onClick={() => setStart(addDays(start, -7 * weeks))}>
          <CaretLeftIcon size={20} weight="bold" />
        </IconButton>
        <b>{month(days[0]!, days.at(-1)!)}</b>
        <IconButton label={t('later')} variant="soft" onClick={() => setStart(addDays(start, 7 * weeks))}>
          <CaretRightIcon size={20} weight="bold" />
        </IconButton>
      </div>
      <div className="day-picker" role="group" aria-label={title}>
        {days.slice(0, 7).map((day) => (
          <span key={day} aria-hidden="true" className="day-picker-weekday">{narrowWeekday(day)}</span>
        ))}
        {days.map((day) => {
          const isSelected = selected.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-label={longDay(day)}
              aria-pressed={isSelected}
              disabled={day < today() || (!single && !isSelected && selected.length >= max)}
              onClick={() => toggle(day)}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
