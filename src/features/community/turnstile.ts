import { supabase } from '../../lib/supabase'

/**
 * Cloudflare Turnstile (free) on the community forms, next to the honeypot.
 * Off when VITE_TURNSTILE_SITE_KEY is empty. The widget only shows itself when Cloudflare wants an interaction.
 * The token is checked server-side by the `verify-turnstile` Edge Function, which grants a one-time pass
 * that the database requires for the next post once security_settings.turnstile_required is on.
 */
type TS = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id: string) => void; getResponse: (id: string) => string | undefined }
declare global { interface Window { turnstile?: TS } }

export const SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || ''
const widgets = new Map<HTMLFormElement, string>()
let loading: Promise<TS | null> | null = null

function loadScript(): Promise<TS | null> {
  loading ??= new Promise((resolve) => {
    if (window.turnstile) return resolve(window.turnstile)
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = () => resolve(window.turnstile ?? null)
    s.onerror = () => resolve(null)
    document.head.appendChild(s)
  })
  return loading
}

/** Adds an (interaction-only) widget just above each form's submit button. */
export async function mountTurnstile(forms: HTMLFormElement[]) {
  if (!SITE_KEY) return
  const ts = await loadScript()
  if (!ts) return
  for (const f of forms) {
    if (widgets.has(f)) continue
    const box = document.createElement('div')
    box.className = 'cf-ts'
    f.querySelector('button')?.before(box)
    widgets.set(f, ts.render(box, { sitekey: SITE_KEY, appearance: 'interaction-only', theme: 'auto', language: 'fr', action: 'community' }))
  }
}

/**
 * 'ok' when the post may go ahead, 'wait' while Cloudflare is still checking, 'fail' when the check failed.
 * If the widget could not load (blocked script), we let the post through and the database decides.
 */
export async function passTurnstile(f: HTMLFormElement): Promise<'ok' | 'wait' | 'fail'> {
  if (!SITE_KEY || !supabase) return 'ok'
  const id = widgets.get(f)
  const ts = window.turnstile
  if (!id || !ts) return 'ok'
  const token = ts.getResponse(id)
  if (!token) return 'wait'
  const { data, error } = await supabase.functions.invoke('verify-turnstile', { body: { token } })
  ts.reset(id) // tokens are single-use
  if (data?.ok) return 'ok'
  const status = (error as { context?: Response } | null)?.context?.status
  return status === 403 || status === 400 ? 'fail' : 'ok'
}
