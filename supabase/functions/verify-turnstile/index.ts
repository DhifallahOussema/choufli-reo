// verify-turnstile: checks a Cloudflare Turnstile token for the signed-in user and stores a one-time pass
// (captcha_passes, 10 minutes). The community_rate_limit trigger uses it up on the next post when
// security_settings.turnstile_required is on. Secret: TURNSTILE_SECRET_KEY (supabase secrets set ...).
import { createClient } from 'npm:@supabase/supabase-js@2'

const URL_ = Deno.env.get('SUPABASE_URL')!
const db = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
// CORS is convenience only here (the JWT and the Turnstile token are the real checks).
const ALLOWED = /^https:\/\/((www\.)?chouflireo\.com|[a-z0-9-]+\.netlify\.app)$|^http:\/\/localhost:\d+$/

function cors(origin: string | null) {
  return {
    'Access-Control-Allow-Origin': origin && ALLOWED.test(origin) ? origin : 'https://chouflireo.com',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get('origin'))
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } })
  if (req.method === 'OPTIONS') return new Response(null, { headers: h })
  if (req.method !== 'POST') return out(405, { ok: false })

  const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: { user } } = await db.auth.getUser(jwt)
  if (!user) return out(401, { ok: false, error: 'sign-in required' })

  const secret = Deno.env.get('TURNSTILE_SECRET_KEY')
  if (!secret) return out(503, { ok: false, error: 'turnstile not configured' })
  let token = ''
  try { token = String((await req.json()).token ?? '') } catch { /* empty */ }
  if (!token || token.length > 2048) return out(400, { ok: false, error: 'missing token' })

  const form = new FormData()
  form.append('secret', secret)
  form.append('response', token)
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (ip) form.append('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, signal: AbortSignal.timeout(10_000) })
  const v = await res.json().catch(() => ({ success: false }))
  if (!v.success) return out(403, { ok: false, error: 'captcha failed' })

  const { error } = await db.from('captcha_passes').upsert({ user_id: user.id, expires_at: new Date(Date.now() + 10 * 60_000).toISOString() })
  if (error) return out(500, { ok: false })
  return out(200, { ok: true })
})
