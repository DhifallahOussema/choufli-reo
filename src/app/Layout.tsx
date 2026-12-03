import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { NAV, TABS, legacyHashToPath } from '../lib/routes'
import { useTheme } from './useTheme'
import { useToast } from './Toast'
import { displayName, useAuth } from './Auth'
import GateMarkup from '../markup/Gate'
import Rou7iMarkup from '../markup/Rou7i'
import { initStudy } from '../legacy/study'
import { initReobot } from '../legacy/reobot'
import { initRou7i } from '../legacy/rou7i'
import { initEffects } from '../legacy/effects'
import { initReveal, initShell } from '../legacy/shell'
import { initCommunity } from '../features/community/community'

const SUB_BASE: Record<string, string> = { reo: '/reo', rev: '/reviser' }
const IN_APP_BROWSER = /FBAN|FBAV|Instagram|; wv\)/i.test(navigator.userAgent)
let booted = false

export default function Layout({ tabId, children }: { tabId: string; children: ReactNode }) {
  const navigate = useNavigate()
  const { toggle } = useTheme()
  const toast = useToast()
  const { user, signIn, signOut } = useAuth()
  const [gate, setGate] = useState(false)
  const [gErr, setGErr] = useState('')
  const userRef = useRef<string | null>(null)
  userRef.current = user?.id ?? null
  const refreshCommunity = useRef<() => void>(() => {})

  // Ported vanilla modules run once on the always-mounted markup.
  useEffect(() => {
    if (booted) return
    booted = true
    initShell(); initReveal(); import('three').then((T) => initEffects(T)).catch(() => {}); initStudy(); initReobot(); initRou7i()
    refreshCommunity.current = initCommunity({ getUserId: () => userRef.current, openGate: () => setGate(true), toast })
  }, [toast])
  useEffect(() => { refreshCommunity.current() }, [user?.id])
  useEffect(() => { if (user) setGate(false) }, [user])

  useEffect(() => { scrollTo(0, 0) }, [tabId])
  useEffect(() => { document.body.classList.toggle('on-home', tabId === 'accueil') }, [tabId])

  // The ported markup uses data-* attributes and #hash links; route them through React Router.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('#c1')) return // REOBOT routes its own links
      const nav = el.closest<HTMLElement>('[data-nav]')
      if (nav && NAV[nav.dataset.nav!]) { e.preventDefault(); navigate(NAV[nav.dataset.nav!]); return }
      if (el.closest('[data-priv]')) {
        e.preventDefault(); setGate(false); navigate('/a-propos')
        setTimeout(() => { const c = document.getElementById('confidentialite'); c?.scrollIntoView({ block: 'start' }); c?.focus({ preventScroll: true }) }, 200)
        return
      }
      const sub = el.closest<HTMLElement>('.subs [data-p]')
      if (sub) { const base = SUB_BASE[sub.closest<HTMLElement>('.subs')!.dataset.for!]; if (base) navigate(`${base}/${sub.dataset.p}`); return }
      const a = el.closest<HTMLAnchorElement>('a[href^="#"]')
      const to = a && legacyHashToPath(a.getAttribute('href')!)
      if (to) { e.preventDefault(); navigate(to) }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setGate(false) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const google = async () => { setGErr(''); const err = await signIn(); if (err) setGErr(err) }
  const acctLabel = user ? `Salut ${displayName(user)} · Déconnexion` : 'Connexion / S’inscrire'

  return (
    <>
      {gate && (
        <div id="gate" role="dialog" aria-modal="true" aria-labelledby="gt"
          onClick={(e) => {
            const t = e.target as HTMLElement
            if (t.id === 'gate' || t.closest('#gClose')) { setGate(false); setGErr('') }
            else if (t.closest('#gGoogle')) google()
          }}>
          <GateMarkup inApp={IN_APP_BROWSER} error={gErr} onError={setGErr} />
        </div>
      )}
      <header>
        <a className="logo" href="/" aria-label="Choufli Réo, accueil" onClick={(e) => { e.preventDefault(); navigate('/') }}>
          <img src="/logo.png" alt="Choufli Reo" />
        </a>
        <nav id="nav" aria-label="Navigation principale">
          {TABS.map((t) => (
            <span key={t.id} style={{ display: 'contents' }}>
              <button data-t={t.id} aria-current={t.id === tabId ? 'page' : 'false'} onClick={() => navigate(t.path)}>
                <span aria-hidden="true">
                  <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: t.icon }} />
                </span>
                {t.label}
              </button>
              {t.id === 'accueil' && <button className="navlogin" id="acctNav" hidden={!!user} onClick={() => setGate(true)}>Connexion / S’inscrire</button>}
            </span>
          ))}
        </nav>
        <button className={'btn sm alt' + (user ? '' : ' out')} id="acct" onClick={() => (user ? signOut() : setGate(true))}>{acctLabel}</button>
        <button className="btn sm alt" id="th" aria-label="Changer de thème, clair ou sombre" onClick={toggle}>
          <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg>
        </button>
      </header>
      <main lang="ar-TN" dir="rtl">{children}</main>
      <footer className="ft" lang="ar-TN" dir="rtl">Choufli Réo — من طالبة، للطلبة.<br /><a href="#apropos" data-priv lang="fr" dir="ltr">Confidentialité &amp; données</a></footer>
      <button className="fab" id="fb1" aria-expanded="false" title="ابعث سؤال على réo">REOBOT</button>
      <button className="fab" id="fb2" aria-expanded="false" title="Rou7i، مساحة للراحة والتنظيم">Rou7i</button>
      <aside className="chat" id="c1" hidden aria-label="REOBOT"></aside>
      <aside className="chat" id="c2" hidden aria-label="Rou7i"><Rou7iMarkup /></aside>
    </>
  )
}
