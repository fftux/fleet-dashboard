// Date helpers shared by all pages.
//
// Dates are stored as 'YYYY-MM-DD'. Parse them as LOCAL dates: plain
// `new Date('2026-11-04')` treats the string as UTC, which shows the
// previous day in US time zones.

const DAY_MS = 86_400_000;

const parseLocal = (iso: string) => new Date(`${iso}T00:00:00`);

// e.g. "Nov 4, 2026"
export function formatDate(iso: string): string {
  return parseLocal(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function daysSince(iso: string): number {
  return Math.floor((Date.now() - parseLocal(iso).getTime()) / DAY_MS);
}

export function daysUntil(iso: string): number {
  return Math.ceil((parseLocal(iso).getTime() - Date.now()) / DAY_MS);
}
