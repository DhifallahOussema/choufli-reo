import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { syncStudyData } from '../lib/storage'

type AuthCtx = { user: User | null; ready: boolean; signIn: () => Promise<string | null>; signOut: () => Promise<void> }
const Ctx = createContext<AuthCtx>({ user: null, ready: true, signIn: async () => null, signOut: async () => {} })
export const useAuth = () => useContext(Ctx)

export const displayName = (u: User) => (u.user_metadata?.full_name as string) || (u.user_metadata?.name as string) || u.email || ''

/** Google sign-in through Supabase Auth (replaces Firebase). Signing in syncs Réviser data to the account. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!supabase)
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setReady(true); syncStudyData(data.session?.user.id ?? null) })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') syncStudyData(session?.user.id ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  const signIn = async () => {
    if (!supabase) return 'La connexion n’est pas disponible pour le moment. Réessaie plus tard.'
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } })
    return error ? 'Oups, une erreur est survenue. Réessaie.' : null
  }
  const signOut = async () => { await supabase?.auth.signOut() }
  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>
}
