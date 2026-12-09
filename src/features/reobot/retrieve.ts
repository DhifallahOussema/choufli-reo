/**
 * REOBOT local answers, no AI and no server: finds the best passage in the site's own content.
 * Pure functions (tested in tests/reobot-retrieve.test.ts). Used by src/legacy/reobot.js after small talk
 * and before the generic "je ne sais pas" answer.
 */
import { fold, type University } from '../filieres/parse.ts'

export type Docs = { faq: { q: string; a: string }[]; chapters: { title: string; body: string }[] }
/** t: answer (markdown), s: source line, l: REOBOT link keys. */
export type Hit = { t: string; s: string; l: string[]; score?: number; hits?: number }

/** Folded words, Arabic article and clitics removed, short and very common words dropped. */
const STOP = new Set(('le la les un une des du de d l est et en a au aux pour par sur dans avec que qui quoi quel quelle quels ' +
  'je tu il on nous vous mon ma mes ton ta tes ce cette ces pas plus ou comment pourquoi combien est-ce ' +
  'c j m n s t y ca faire fait peux peut veux dois doit il-y ' +
  'chnoua chnowa chnia chniya kifech kifach ena enti nheb n7eb fama famma w el l ya mta3 ta3 bech bach ' +
  'في من على الى عن او و هل شنوه شنيه كيفاش باش اللي هذا هذه هاذي هاذا انا انت نحب فما ما مع كان ولا متاع').split(' '))

export function words(s: string): string[] {
  return fold(s)
    .replace(/[ـً-ٟ]/g, '')
    .replace(/[^a-z0-9ء-ي\s]/g, ' ')
    .split(/\s+/)
    .flatMap((w) => {
      if (!/^[ء-ي]/.test(w)) return [w]
      const a = w.replace(/^(?:و|ف|ب|ل|ك)?(?:ال)/, '')
      // "لأكثر", "وتسجيل": also keep the word without its one-letter prefix
      return a === w && w.length >= 5 && /^[وفبلك]/.test(w) ? [w, w.slice(1)] : [a]
    })
    .filter((w) => w.length > 1 && !STOP.has(w))
}

/* ---------- Filières & épreuves (session 2026 data) ---------- */

/** French / arabizi names → folded Arabic stems used in the filières data. */
const FIELD: [RegExp, string[]][] = [
  [/informati|\binfo\b|i3lemia|\bia\b|intelligence artificielle|إعلامي|اعلامي/, ['اعلامي']],
  [/\bmaths?\b|mathemati|riyadh?iyat/, ['رياضيات']],
  [/physique|fizya/, ['فيزياء']],
  [/chimie|kimya/, ['كيمياء']],
  [/anglais|english|ingli?z/, ['انقليزي', 'انجليزي']],
  [/francais|fran[cs]ai?s/, ['فرنسي']],
  [/\barabe\b|3arbi/, ['عربي']],
  [/allemand|german/, ['الماني']],
  [/italien/, ['ايطالي']],
  [/espagnol/, ['اسباني']],
  [/gestion|management|tasarrof/, ['تصرف']],
  [/\bdroit\b|juridique|7o?ko?u?k/, ['حقوق', 'قانون']],
  [/biolog|\bsvt\b|sciences? de la vie/, ['احياء', 'علوم الحياه']],
  [/econom|\beco\b/, ['اقتصاد']],
  [/histoire|tarikh|tari5/, ['تاريخ']],
  [/geograph|\bgeo\b/, ['جغرافيا']],
  [/philo/, ['فلسفه']],
  [/psycho/, ['علم النفس']],
  [/socio/, ['علم الاجتماع']],
  [/business|commerce|affaires/, ['اعمال', 'تجاره']],
  [/finance/, ['ماليه', 'مالي']],
  [/comptab/, ['محاسبه']],
  [/marketing/, ['تسويق']],
  [/electroni|electrique|electrotech/, ['الكترونيك', 'كهرباء', 'كهروتقني']],
  [/mecani/, ['ميكانيك']],
  [/genie civil/, ['هندسه مدنيه']],
  [/architect/, ['هندسه معماريه']],
  [/touris/, ['سياح']],
  [/design/, ['تصميم']],
  [/musique|musiq/, ['موسيق']],
  [/\bsport/, ['رياضه', 'بدني']],
  [/infirmi|sante|paramedic/, ['تمريض', 'صحه']],
  [/agro|agricult/, ['فلاح', 'زراع']],
  [/journalis|communication|media\b/, ['صحاف', 'اتصال', 'اعلام ']],
  [/multimedia/, ['ملتيميديا', 'وسائط']],
  [/patrimoine/, ['تراث', 'ممتلكات']],
  [/geomati/, ['جيوماتيك']],
  [/energie/, ['طاقه']],
]
const FIL_INTENT = /fili|epreuve|matiere|examen|concours|licence|specialit|programme|coef|mawad|madd?a|imti7an|imtihan|ta5as|takhas|ijaza|اجازه|ماده|مواد|امتحان|اختبار|تخصص|اختصاص|مناظره|ضارب/

function fieldStems(q: string): string[] {
  const f = fold(q)
  const stems = FIELD.filter(([re]) => re.test(f)).flatMap(([, s]) => s)
  // Arabic words typed directly (e.g. "الفيزياء", "تمريض")
  for (const w of words(q)) if (/^[؀-ۿ]{4,}$/.test(w) && !GENERIC_AR.has(w)) stems.push(w.replace(/(?:يه|ه)$/, ''))
  return [...new Set(stems)]
}
const GENERIC_AR = new Set('اجازه اجازة علوم ماده مواد امتحان امتحانات اختبار اختبارات تخصص اختصاص اختصاصات مناظره شعبه جامعه كليه معهد ريو توجيه اعاده تسجيل نعدي نقرا'.split(' '))

export function findFilieres(query: string, unis: University[]): Hit | null {
  const f = fold(query)
  const stems = fieldStems(query)
  if (!stems.length) return null
  if (!FIL_INTENT.test(f) && words(query).length > 3) return null

  type G = { name: string; tests: string; places: string[] }
  const groups = new Map<string, G>()
  for (const u of unis) for (const s of u.sections) for (const r of s.rows) {
    const name = fold(r.name)
    if (!stems.some((st) => name.includes(st))) continue
    const tests = r.tests.map((t) => t.subject + (t.coef ? ` (coef ${t.coef})` : '')).join(' · ')
    const key = r.name + '|' + tests
    const g = groups.get(key) ?? { name: r.name, tests, places: [] }
    const place = u.fr.replace(/ —.*$/, '')
    if (!g.places.includes(place)) g.places.push(place)
    groups.set(key, g)
  }
  if (!groups.size) return null
  const list = [...groups.values()].sort((a, b) => b.places.length - a.places.length)
  const shown = list.slice(0, 4)
  const lines = shown.map((g) =>
    `**${g.name}**\n- Épreuves : ${g.tests || 'non précisées dans l’avis'}\n- Où : ${g.places.slice(0, 4).join(', ')}${g.places.length > 4 ? ` (+${g.places.length - 4})` : ''}`)
  const more = list.length > shown.length ? `\n\n${list.length - shown.length} autre(s) spécialité(s) proche(s) : vois Filières & Épreuves.` : ''
  return {
    t: `D’après les avis de la **session 2026** (référence, à revérifier dès la publication des avis 2027) :\n\n${lines.join('\n\n')}${more}`,
    s: 'Filières & épreuves, avis de la session 2026 (à vérifier sur mes.tn et le site de l’université).',
    l: ['filieres', 'univ'],
  }
}

/* ---------- Guide (FAQ + chapitres) ---------- */

/** Extra words for common French / arabizi questions, so they meet the Darija text of the guide. */
const BRIDGE: [RegExp, string][] = [
  [/inscri|tasjil|nsajel|nsajjel/, 'تسجيل نسجل'],
  [/document|dossier|papier|wath?a?[yi]e?k|wthay|wathi9/, 'الوثائق ملف'],
  [/concours|mounadhra|mona?thra/, 'المناظرة'],
  [/candidat|postul|tarach/, 'نترشّح'],
  [/i?kh?tis?s?as|i5tisas|specialit/, 'اختصاص'],
  [/premiere annee|1ere annee|awel 3am|awwel 3am/, 'أول عام'],
  [/plusieurs|plus d.?une|barcha|akther/, 'أكثر من'],
  [/frais|prix|flous|ma3loum/, 'معلوم'],
  [/admis|accept|9bol|qbol|resultat/, 'القبول'],
  [/prepar|reviser|nhadher|n7adher|n9ra/, 'تتحضّر'],
  [/anciens? sujets?|annales/, 'Anciens sujets'],
  [/reussi|nja7|nnja7|apres/, 'تنجح'],
  [/garanti|place|blasa|bla9a/, 'بلاصة'],
  [/qui peut|condition|chkoun ynajem|eligib/, 'شكون ينجم يشارك شروط'],
  [/changer|nbadel|tbadel/, 'نبدّل'],
  [/date|wa9tech|imta|quand/, 'موعد'],
  [/c.?est quoi|definition|chnoua hiya/, 'شنوّة هي'],
]

type Doc = { w: Set<string>; title: Set<string>; text: string }
export function buildGuideIndex(d: Docs): Doc[] {
  const faq = d.faq.map((x) => ({ w: new Set(words(x.q + ' ' + x.a)), title: new Set(words(x.q)), text: `**${x.q}**\n\n${x.a}` }))
  const ch = d.chapters.map((c) => {
    const body = c.body.trim()
    const short = body.length > 900 ? body.slice(0, body.lastIndexOf('\n', 900) > 300 ? body.lastIndexOf('\n', 900) : 900) + '\n\n…' : body
    return { w: new Set(words(c.title + ' ' + body)), title: new Set(words(c.title)), text: `**${c.title.trim()}**\n\n${short}` }
  })
  return [...faq, ...ch]
}

export function searchGuide(query: string, index: Doc[]): Hit | null {
  const f = fold(query)
  const extra = BRIDGE.filter(([re]) => re.test(f)).map(([, w]) => w).join(' ')
  const q = [...new Set(words(query + ' ' + extra))]
  if (!q.length || !index.length) return null
  const df = (w: string) => index.filter((d) => d.w.has(w)).length
  const idf = new Map(q.map((w) => [w, Math.log(1 + index.length / (1 + df(w)))]))
  let best: { d: Doc; score: number; hits: number } | null = null
  for (const d of index) {
    let score = 0, hits = 0
    for (const w of q) if (d.w.has(w)) { score += idf.get(w)! * (d.title.has(w) ? 2 : 1); hits++ }
    if (!best || score > best.score) best = { d, score, hits }
  }
  if (!best || best.score < 2.5 || (best.hits < 2 && ![...best.d.title].some((w) => q.includes(w)))) return null
  return { score: best.score, hits: best.hits, t: best.d.text, s: 'Guide Réorientation de Choufli Réo (à vérifier sur mes.tn).', l: ['guide'] }
}
