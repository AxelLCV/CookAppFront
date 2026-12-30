import { useEffect, useRef } from 'react';
import { useDateFormat } from '@/hooks/useDateFormat';
import './DayStrip.css';

type DayStripProps = { label: string; days: string[]; value: string; onChange: (day: string) => void };

/** One line of days that slides sideways, one of them open. */
export function DayStrip({ label, days, value, onChange }: DayStripProps) {
  const { shortWeekday, longDay } = useDateFormat();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = ref.current;
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && active) strip.scrollLeft = active.offsetLeft - strip.offsetLeft;
  }, [value]);

  return (
    <div ref={ref} role="group" aria-label={label} className="day-strip">
      {days.map((day) => (
        <button key={day} type="button" aria-label={longDay(day)} aria-pressed={day === value} onClick={() => onChange(day)}>
          <span>{shortWeekday(day)}</span>
          {Number(day.slice(8))}
        </button>
      ))}
    </div>
  );
}
