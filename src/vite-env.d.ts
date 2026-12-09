/// <reference types="vite/client" />
interface Window {
  CR_toast?: (m: string) => void
  CR_go?: (navKey: string) => void
  CR_refreshStudy?: () => void
  REO_KB?: [RegExp, string][]
  REO_LOCAL?: { filiere: (q: string) => import('./features/reobot/retrieve').Hit | null; guide: (q: string) => import('./features/reobot/retrieve').Hit | null }
  ReoFX?: { boom: (el?: Element) => void; page: (name: string) => void }
}
declare module 'three'
