import { supabase } from '../../lib/supabase'
import type { AdminPost, PostStatus } from './moderation'

const COLS = 'id,kind,body,display_name,rating,status,answer,created_at,moderated_at'

/** Every community post. RLS returns all rows only to admins (policy "admins read all posts"). */
export async function loadPosts(): Promise<{ posts: AdminPost[]; error: boolean }> {
  if (!supabase) return { posts: [], error: true }
  const { data, error } = await supabase.from('community_posts').select(COLS).order('created_at', { ascending: false }).limit(500)
  return { posts: (data ?? []) as AdminPost[], error: !!error }
}

/** Applies an update and checks that a row really changed (RLS silently matches 0 rows for non-admins). */
export async function updatePost(id: string, patch: Partial<Pick<AdminPost, 'status' | 'answer' | 'moderated_at'>> & { status?: PostStatus }) {
  const { data, error } = await supabase!.from('community_posts').update(patch).eq('id', id).select('id')
  return !error && (data?.length ?? 0) > 0
}

export async function deletePost(id: string) {
  const { data, error } = await supabase!.from('community_posts').delete().eq('id', id).select('id')
  return !error && (data?.length ?? 0) > 0
}
