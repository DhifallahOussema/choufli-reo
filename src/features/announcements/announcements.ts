import { supabase } from '../../lib/supabase'
import { getPublicData } from '../../lib/publicData'

export type Announcement = {
  id: string; title: string; url: string; source_name: string | null
  published_at: string | null; detected_at: string; status: 'pending' | 'approved' | 'rejected'; matched_keyword: string | null
}
export type Source = {
  id: number; name: string; url: string; active: boolean; last_checked_at: string | null; last_ok_at: string | null
  last_status: number | null; last_error: string | null; fail_count: number; last_found: number
}

const COLS = 'id,title,url,source_name,published_at,detected_at,status,matched_keyword'

/** The date shown for an announcement: the site's own date when known, else when we detected it. */
export const shownDate = (a: Pick<Announcement, 'published_at' | 'detected_at'>) => a.published_at ?? a.detected_at

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-TN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Tunis' })

/** Newest first by shown date. */
export const byNewest = (a: Announcement, b: Announcement) => shownDate(b).localeCompare(shownDate(a))

/** Approved announcements for the public list (RLS only returns approved rows to visitors). */
export async function loadApproved(limit = 12): Promise<Announcement[]> {
  const cached = await getPublicData()
  if (cached) return (cached.announcements as Announcement[]).sort(byNewest).slice(0, limit)
  if (!supabase) return []
  const { data } = await supabase.from('announcements').select(COLS).eq('status', 'approved').order('detected_at', { ascending: false }).limit(50)
  return ((data ?? []) as Announcement[]).sort(byNewest).slice(0, limit)
}

/** Everything an admin needs; RLS returns nothing to non-admins. */
export async function loadAdmin() {
  if (!supabase) return { items: [], sources: [] }
  const [a, s] = await Promise.all([
    supabase.from('announcements').select(COLS).order('detected_at', { ascending: false }).limit(300),
    supabase.from('announcement_sources').select('id,name,url,active,last_checked_at,last_ok_at,last_status,last_error,fail_count,last_found').order('id'),
  ])
  return { items: (a.data ?? []) as Announcement[], sources: (s.data ?? []) as Source[] }
}

export async function setStatus(id: string, status: Announcement['status'], userId: string) {
  return supabase!.from('announcements').update({ status, reviewed_at: new Date().toISOString(), reviewed_by: userId }).eq('id', id)
}

export async function setSourceActive(id: number, active: boolean) {
  return supabase!.from('announcement_sources').update({ active, updated_at: new Date().toISOString() }).eq('id', id)
}

export async function isAdmin(): Promise<boolean> {
  if (!supabase) return false
  const { data } = await supabase.rpc('is_admin')
  return data === true
}

export type Stats = {
  generated_at: string; users_total: number; users_7d: number; users_30d: number; active_7d: number; active_30d: number
  with_study_data: number; signups_by_day: { day: string; n: number }[]
  posts: Record<string, number>; announcements: Record<string, number>
}

/** Aggregate counts only (no personal data). The database refuses non-admins. */
export async function loadStats(): Promise<Stats | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('admin_stats')
  return error ? null : (data as Stats)
}
