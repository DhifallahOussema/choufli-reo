import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

/** 3-second status message (#toast). Words like "bravo" or "merci" trigger the confetti, as before. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const toast = useCallback((m: string) => {
    setMsg(m)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 3000)
    if (/bravo|merci|réussi|bienvenue|mis en vente|compte créé/i.test(m)) window.ReoFX?.boom()
  }, [])
  useEffect(() => { window.CR_toast = toast }, [toast])
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toast" id="toast" hidden={!msg} role="status">{msg}</div>
    </ToastCtx.Provider>
  )
}
