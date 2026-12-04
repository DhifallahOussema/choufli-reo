import type { RawSection, RawUniversity } from '../../content/filieres.ts'

export type Test = { subject: string; coef?: number }
export type Row = { name: string; inst?: string; code?: string; tests: Test[] }
export type Section = { title: string; rows: Row[] }
export type University = { id: string; ar: string; fr: string; notes: string[]; sections: Section[] }

/** "Matière 2 · Autre 1" → [{subject, coef}] ; the trailing number is the coefficient. */
export function parseTests(spec: string): Test[] {
  return spec.split('·').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = s.match(/^(.*\S)\s+(\d+)$/)
    return m ? { subject: m[1], coef: Number(m[2]) } : { subject: s }
  })
}

/** See the format described at the top of src/content/filieres.ts. */
export function parseSection([title, defaults, lines]: RawSection): Section {
  let inst: string | undefined
  const rows: Row[] = []
  for (const raw of lines.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('@')) { inst = line.slice(1).trim(); continue }
    const [name, tests = '', code = ''] = line.split('|').map((p) => p.trim())
    rows.push({ name, inst, code: code || undefined, tests: parseTests(tests || defaults) })
  }
  return { title, rows }
}

export const parseUniversity = (u: RawUniversity): University =>
  ({ id: u.id, ar: u.ar, fr: u.fr, notes: u.notes ?? [], sections: u.sections.map(parseSection) })

/** Accent-, case- and Arabic-letter-variant-insensitive form used for search. */
export const fold = (t: string) =>
  t.normalize('NFD').replace(/[̀-ًͯ-ٰٟ]/g, '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ـ/g, '')

/** Keeps only rows matching every word of the query (in specialty, institution, subjects, code or section). */
export function filterUniversities(list: University[], query: string, uniId = ''): University[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  return list
    .filter((u) => !uniId || u.id === uniId)
    .map((u) => ({
      ...u,
      sections: u.sections
        .map((s) => ({
          ...s,
          rows: s.rows.filter((r) => {
            const hay = fold([u.ar, u.fr, s.title, r.name, r.inst ?? '', r.code ?? '', ...r.tests.map((t) => t.subject)].join(' '))
            return words.every((w) => hay.includes(w))
          }),
        }))
        .filter((s) => s.rows.length > 0),
    }))
    .filter((u) => u.sections.length > 0)
}

export const countRows = (list: University[]) => list.reduce((n, u) => n + u.sections.reduce((m, s) => m + s.rows.length, 0), 0)
