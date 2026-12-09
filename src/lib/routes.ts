/** Tabs of the original app. `id` is the old hash (#reviser) and the CSS section id. */
export const TABS = [
  { id: 'accueil', path: '/', label: 'Accueil', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
  { id: 'reo', path: '/reo/guide', label: 'Guide Réorientation', icon: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>' },
  { id: 'univ', path: '/universites', label: 'Universités & Anciens Avis', icon: '<path d="M3 21h18M5 21V10m14 11V10M9 21V10m6 11V10M2 10l10-6 10 6z"/>' },
  { id: 'filieres', path: '/filieres', label: 'Filières & Épreuves', icon: '<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/><path d="m20.5 18.5 2 2"/>' },
  { id: 'reviser', path: '/reviser/home', label: 'Révision', icon: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>' },
  { id: 'marche', path: '/marche', label: 'Marché', icon: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { id: 'communaute', path: '/communaute', label: 'Communauté', icon: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>' },
  { id: 'apropos', path: '/a-propos', label: 'À propos', icon: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
] as const

export const pathForId = (id: string) => TABS.find((t) => t.id === id)?.path ?? '/'

/** Tab id of the page at `pathname` (accueil, reo, univ, filieres, reviser…): the page context REOBOT sends along. */
export function pageIdForPath(pathname: string): string {
  const first = (path: string) => '/' + (path.split('/')[1] ?? '')
  return TABS.find((t) => t.path === pathname || first(t.path) === first(pathname))?.id ?? 'accueil'
}

/** data-nav shortcuts used on the home page and in REOBOT (from home-js). */
export const NAV: Record<string, string> = {
  fil: '/universites',
  univ: '/universites',
  proc: '/reo/proc',
  guide: '/reo/guide',
  rev: '/reviser/home',
  timer: '/reviser/timer',
  plan: '/reviser/plan',
  com: '/communaute',
}

/** Old links like https://site/#reviser keep working. */
export const legacyHashToPath = (hash: string) => {
  const id = hash.replace(/^#/, '')
  return TABS.some((t) => t.id === id) ? pathForId(id) : null
}
