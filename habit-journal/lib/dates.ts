// All dates in the DB are stored as 'YYYY-MM-DD' in the user's local timezone.
// Keep this file as the single source of truth for date math.

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function today(): string {
  return toISODate(new Date());
}

// Returns an array of the last `count` dates ending today, oldest first.
// e.g. lastNDates(7) → [..., yesterday, today]
export function lastNDates(count: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out.push(toISODate(d));
  }
  return out;
}

// Short label like "Mon 5" for column headers.
export function shortDayLabel(iso: string): { weekday: string; day: string } {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = date.toLocaleDateString(undefined, { weekday: "short" });
  return { weekday, day: String(d) };
}

export function isToday(iso: string): boolean {
  return iso === today();
}
