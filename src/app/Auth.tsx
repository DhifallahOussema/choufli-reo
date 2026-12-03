import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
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
    return error ? ERR : null
  }
  const signOut = async () => { await supabase?.auth.signOut() }
  return <Ctx.Provider value={{ user, ready, signIn, signOut }}>{children}</Ctx.Provider>
}

/** Google OAuth web client ID. When set, sign-in uses Google Identity Services on our own origin,
 *  so Google's screen names this site instead of the Supabase project. Unset = old redirect flow. */
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const ERR = 'Oups, une erreur est survenue. Réessaie.'

type Gis = {
  initialize: (o: { client_id: string; nonce: string; callback: (r: { credential: string }) => void; ux_mode?: string; context?: string }) => void
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
}
let gisLoad: Promise<Gis> | null = null
function loadGis(): Promise<Gis> {
  const ready = () => (window as unknown as { google?: { accounts?: { id?: Gis } } }).google?.accounts?.id
  gisLoad ??= new Promise<Gis>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => { const g = ready(); if (g) resolve(g); else reject(new Error('gis')) }
    s.onerror = () => { gisLoad = null; s.remove(); reject(new Error('gis')) }
    document.head.appendChild(s)
  })
  return gisLoad
}

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Google's official button. Shows `fallback` (the old redirect-flow button) when GIS is not configured or cannot load. */
export function GoogleButton({ fallback, onError }: { fallback: ReactNode; onError?: (msg: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const onErr = useRef(onError)
  useEffect(() => { onErr.current = onError })
  const [failed, setFailed] = useState(!GOOGLE_CLIENT_ID || !supabase)
  useEffect(() => {
    if (failed) return
    let off = false
    ;(async () => {
      try {
        const gis = await loadGis()
        const nonce = crypto.randomUUID()
        const hashed = await sha256Hex(nonce)
        const el = ref.current
        if (off || !el) return
        gis.initialize({
          client_id: GOOGLE_CLIENT_ID!, nonce: hashed, ux_mode: 'popup', context: 'signin',
          callback: async ({ credential }) => {
            onErr.current?.('')
            const { error } = await supabase!.auth.signInWithIdToken({ provider: 'google', token: credential, nonce })
            if (error) onErr.current?.(ERR)
          },
        })
        gis.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'fr', width: Math.max(200, Math.min(el.offsetWidth || 320, 400)) })
      } catch { if (!off) setFailed(true) }
    })()
    return () => { off = true }
  }, [failed])
  return failed ? <>{fallback}</> : <div ref={ref} className="gsi" style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
}
