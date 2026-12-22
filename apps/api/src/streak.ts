// Dates are YYYY-MM-DD strings in the user's timezone.
export const localDate = (at: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);

export const previousDate = (date: string) => new Date(Date.parse(date) - 86_400_000).toISOString().slice(0, 10);

// Recomputed from every met day, so a late result can fill a gap.
export function computeStreak(metDates: string[]) {
  let current = 0;
  let longest = 0;
  let last: string | null = null;
  for (const date of [...new Set(metDates)].sort()) {
    current = last === previousDate(date) ? current + 1 : 1;
    longest = Math.max(longest, current);
    last = date;
  }
  return { current, longest, lastGoalDate: last };
}

export const visibleStreak = (s: { current: number; lastGoalDate: string | null }, today: string) =>
  s.lastGoalDate && s.lastGoalDate >= previousDate(today) ? s.current : 0;
