import { supabase } from './supabase'

/**
 * Same keys as the single-file app (prefix "cr_"), so existing device data keeps working.
 * Study keys are also mirrored to Supabase (table user_data) when the user is signed in.
 */
const SYNCED = new Set(['cal', 'wins', 'ses', 'mdur', 'seslog', 'lastEnd', 'tmcfg', 'mood', 'shownSes', 'mapSeen', 'pour', 'contre'])
const TS_KEY = 'cr__ts'
let userId: string | null = null
const pending = new Set<string>()
let flushTimer: number | undefined

const readRaw = (k: string) => localStorage.getItem('cr_' + k)
const stamps = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(TS_KEY) || '{}') } catch { return {} } }
const stamp = (k: string, t: number) => { try { localStorage.setItem(TS_KEY, JSON.stringify({ ...stamps(), [k]: t })) } catch { /* ignore */ } }

async function flush() {
  if (!supabase || !userId || !pending.size) return
  const ts = stamps()
  const rows = [...pending].map((key) => ({ user_id: userId!, key, value: JSON.parse(readRaw(key) ?? 'null'), updated_at: new Date(ts[key] || Date.now()).toISOString() }))
  pending.clear()
  const { error } = await supabase.from('user_data').upsert(rows)
  if (error) { rows.forEach((r) => pending.add(r.key)); console.warn('Sync failed', error.message) }
}

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = readRaw(key)
      return raw === null ? fallback : (JSON.parse(raw) ?? fallback)
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown) {
    try { localStorage.setItem('cr_' + key, JSON.stringify(value)) } catch { return }
    if (!SYNCED.has(key)) return
    stamp(key, Date.now())
    if (userId) { pending.add(key); window.clearTimeout(flushTimer); flushTimer = window.setTimeout(flush, 800) }
  },
}

/** Called on sign-in / sign-out. Newest copy of each key wins; device data without a timestamp yields to the account. */
export async function syncStudyData(uid: string | null) {
  userId = uid
  if (!supabase || !uid) return
  const { data, error } = await supabase.from('user_data').select('key,value,updated_at')
  if (error) { console.warn('Sync failed', error.message); return }
  const ts = stamps()
  let changed = false
  const remote = new Set<string>()
  for (const r of data ?? []) {
    remote.add(r.key)
    const t = Date.parse(r.updated_at)
    if (SYNCED.has(r.key) && t > (ts[r.key] || 0)) {
      try { localStorage.setItem('cr_' + r.key, JSON.stringify(r.value)) } catch { /* ignore */ }
      stamp(r.key, t); changed = true
    }
  }
  for (const k of SYNCED) {
    if (readRaw(k) !== null && (!remote.has(k) || (ts[k] || 0) > Date.parse(data!.find((r) => r.key === k)?.updated_at ?? '0'))) pending.add(k)
  }
  await flush()
  if (changed) window.CR_refreshStudy?.()
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
