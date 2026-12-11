export type PlanKind = 'Timetable entry' | 'Study task';
export type PlanDraft = {
  kind: PlanKind;
  title: string;
  date: string;
  start: string;
  end: string;
};
export type PlanItem = PlanDraft & { id: number };

export function localDate(date: Date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dayLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'full' });
}

export function monthOffset(date: string, months: number) {
  const [year, month] = date.split('-').map(Number);
  const target = new Date(year, month - 1 + months, 1, 12);
  if (target.getFullYear() >= 1000 && target.getFullYear() <= 9999) return localDate(target);
}

export function calendarWeeks(date: string) {
  const [year, month] = date.split('-').map(Number);
  const first = new Date(year, month - 1, 1, 12);
  const days = new Date(year, month, 0, 12).getDate();
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, column) => {
      const day = week * 7 + column - offset + 1;
      return day >= 1 && day <= days ? localDate(new Date(year, month - 1, day, 12)) : null;
    }),
  );
}

const clockTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function validatePlan(draft: PlanDraft): string | undefined {
  if (!draft.title.trim()) return 'Enter a title.';
  const date = new Date(`${draft.date}T12:00:00Z`);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(draft.date) ||
      Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== draft.date) {
    return 'Enter a valid day in YYYY-MM-DD format.';
  }
  if (!clockTime.test(draft.start) || !clockTime.test(draft.end)) {
    return 'Enter start and end times in 24-hour HH:MM format.';
  }
  if (draft.start >= draft.end) return 'End time must be after start time on the same day.';
}

export function plannedMinutes({ start, end }: Pick<PlanDraft, 'start' | 'end'>) {
  const [startHour, startMinute] = start.split(':').map(Number);
  const [endHour, endMinute] = end.split(':').map(Number);
  return (endHour - startHour) * 60 + endMinute - startMinute;
}

export function groupAgenda(items: readonly PlanItem[]) {
  const days = new Map<string, PlanItem[]>();
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  for (const item of sorted) {
    const day = days.get(item.date) ?? [];
    day.push(item);
    days.set(item.date, day);
  }
  return days;
}

export function overlaps(item: PlanItem, day: readonly PlanItem[]) {
  return day.some(other =>
    item.id !== other.id && item.date === other.date && item.start < other.end && other.start < item.end,
  );
}
