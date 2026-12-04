import { useEffect } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Layout from './app/Layout'
import { NAV, TABS, legacyHashToPath } from './lib/routes'
import AccueilMarkup from './markup/Accueil'
import ReoMarkup from './markup/Reo'
import UnivMarkup from './markup/Univ'
import ReviserMarkup from './markup/Reviser'
import MarcheMarkup from './markup/Marche'
import CommunauteMarkup from './markup/Communaute'
import AproposMarkup from './markup/Apropos'
import FilieresExplorer from './features/filieres/FilieresExplorer'

const SUBS: Record<string, { base: string; list: string[] }> = {
  reo: { base: '/reo', list: ['guide', 'proc', 'info', 'pc'] },
  reviser: { base: '/reviser', list: ['home', 'plan', 'timer', 'chk', 'map'] },
}

/** Resolves a pathname to the active tab and sub-tab. */
function resolve(pathname: string) {
  const [, first = '', second] = pathname.split('/')
  const tab = TABS.find((t) => t.path.split('/')[1] === first) ?? (first === '' ? TABS[0] : null)
  if (!tab) return null
  const s = SUBS[tab.id]
  if (s && !s.list.includes(second ?? '')) return { redirect: `${s.base}/${s.list[0]}` }
  return { tab: tab.id, sub: second ?? '' }
}

/**
 * All sections stay mounted (as in the original app) and only the active one is shown,
 * so the Pomodoro timer, sounds and chat panels keep running while you move between tabs.
 */
export default function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const r = resolve(pathname)

  useEffect(() => {
    const fromHash = () => { const to = legacyHashToPath(location.hash); if (to) navigate(to, { replace: true }) }
    window.CR_go = (key: string) => { const to = NAV[key] ?? legacyHashToPath('#' + key); if (to) navigate(to) }
    fromHash()
    addEventListener('hashchange', fromHash)
    return () => removeEventListener('hashchange', fromHash)
  }, [navigate])

  const tab = (r && 'tab' in r && r.tab) || 'accueil'
  useEffect(() => { dispatchEvent(new CustomEvent('cr:route', { detail: tab })) }, [tab, pathname])

  if (!r) return <Navigate to="/" replace />
  if ('redirect' in r) return <Navigate to={r.redirect!} replace />
  const sub = r.sub ?? ""
  return (
    <Layout tabId={tab}>
      <section id="accueil" hidden={tab !== 'accueil'}><AccueilMarkup /></section>
      <section id="reo" hidden={tab !== 'reo'}><ReoMarkup sub={tab === 'reo' ? sub : 'guide'} /></section>
      <section id="reviser" hidden={tab !== 'reviser'}><ReviserMarkup sub={tab === 'reviser' ? sub : 'home'} /></section>
      <section id="marche" hidden={tab !== 'marche'}><MarcheMarkup /></section>
      <section id="communaute" hidden={tab !== 'communaute'}><CommunauteMarkup /></section>
      <section id="univ" hidden={tab !== 'univ'} lang="ar-TN" dir="rtl"><UnivMarkup /></section>
      <section id="filieres" hidden={tab !== 'filieres'} lang="ar-TN" dir="rtl"><FilieresExplorer /></section>
      <section id="apropos" hidden={tab !== 'apropos'}><AproposMarkup /></section>
    </Layout>
  )
}
