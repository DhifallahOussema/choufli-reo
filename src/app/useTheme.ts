import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'
const initial = (): Theme => {
  try {
    const t = localStorage.getItem('theme')
    if (t === 'light' || t === 'dark') return t
  } catch { /* ignore */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Light/dark theme stored under the original "theme" key. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial)
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const toggle = () => setTheme((t) => {
    const next = t === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('theme', next) } catch { /* ignore */ }
    return next
  })
  return { theme, toggle }
}
