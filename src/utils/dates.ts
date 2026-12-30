// Days are "2027-01-07", as on the server: no time and no time zone, Monday's
// dinner is Monday's wherever the phone is.

const DAY = 24 * 60 * 60 * 1000;

export const toDate = (day: string): Date => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date): string => date.toISOString().slice(0, 10);

export function today(): string {
  const now = new Date();
  return toDay(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export const addDays = (day: string, count: number): string => toDay(new Date(toDate(day).getTime() + count * DAY));

export const listDays = (from: string, count: number): string[] => Array.from({ length: count }, (_, index) => addDays(from, index));

/** 1 is Monday, 7 is Sunday. */
export const weekdayOf = (day: string): number => toDate(day).getUTCDay() || 7;

export const startOfWeek = (day: string): string => addDays(day, 1 - weekdayOf(day));

export const monthOf = (day: string): number => Number(day.slice(5, 7));
