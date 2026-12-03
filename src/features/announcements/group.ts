/** Pure helpers that sort announcements into the upcoming Réo session and earlier sessions. */

type Dated = { title: string; url: string; published_at: string | null; detected_at: string }

/**
 * The Réo session students are preparing for on a given date. Sessions run in spring and summer,
 * so from September onward the next one is in the following year.
 */
export function currentSessionYear(now: Date = new Date()): number {
  return now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear()
}

/** The session year an announcement is about: the latest year written in its title or URL, else the year it was published or found. */
export function sessionYearOf(a: Dated): number {
  let url = a.url
  try { url = decodeURIComponent(a.url) } catch { /* keep raw */ }
  const years = `${a.title} ${url}`.match(/(?<!\d)20[2-4]\d(?!\d)/g)?.map(Number) ?? []
  // "2026-2027" names an academic year; the Réo session of that year is the later one.
  return years.length ? Math.max(...years) : new Date(a.published_at ?? a.detected_at).getFullYear()
}

/** Splits into the current session and earlier sessions (grouped by year, newest year first). */
export function splitBySession<T extends Dated>(items: T[], now: Date = new Date()) {
  const cur = currentSessionYear(now)
  const current = items.filter((a) => sessionYearOf(a) >= cur)
  const earlier = new Map<number, T[]>()
  for (const a of items) {
    const y = sessionYearOf(a)
    if (y < cur) earlier.set(y, [...(earlier.get(y) ?? []), a])
  }
  return { sessionYear: cur, current, earlier: [...earlier.entries()].sort((a, b) => b[0] - a[0]) }
}
