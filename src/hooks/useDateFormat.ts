import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toDate } from '@/utils/dates';

/** Days written in the language of the app. */
export function useDateFormat() {
  const { i18n } = useTranslation();
  return useMemo(() => {
    const make = (options: Intl.DateTimeFormatOptions) => {
      const format = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : i18n.language, { ...options, timeZone: 'UTC' });
      return (day: string) => {
        const text = format.format(toDate(day));
        return text.charAt(0).toUpperCase() + text.slice(1);
      };
    };
    const rangeFormat = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-GB' : i18n.language, { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const monthOnly = make({ month: 'long' });
    return {
      /** Thursday 7 */
      dayTitle: make({ weekday: 'long', day: 'numeric' }),
      /** Thursday 7 January */
      longDay: make({ weekday: 'long', day: 'numeric', month: 'long' }),
      weekday: make({ weekday: 'long' }),
      shortWeekday: (day: string) => make({ weekday: 'short' })(day).replace('.', ''),
      narrowWeekday: (day: string) => make({ weekday: 'short' })(day).replace('.', ''),
      /** January, or January – February */
      month: (from: string, to: string) => (from.slice(0, 7) === to.slice(0, 7) ? monthOnly(from) : `${monthOnly(from)} – ${monthOnly(to)}`),
      /** 7–12 January */
      range: (from: string, to: string) =>
        // Over New Year the years would be written too: not needed for so few days.
        from.slice(0, 4) === to.slice(0, 4)
          ? rangeFormat.formatRange(toDate(from), toDate(to))
          : `${rangeFormat.format(toDate(from))} – ${rangeFormat.format(toDate(to))}`,
    };
  }, [i18n.language]);
}
