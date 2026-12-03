/* Generated from choufli_reo_production_1.html. Static markup only. */
import type React from 'react'
import { GoogleButton } from '../app/Auth'
export default function GateMarkup({ inApp, error, onError }: { inApp: boolean; error: string; onError: (m: string) => void }) {
  return (<>
<div className="gcard"><button type="button" className="btn sm alt gx" id="gClose">Fermer</button><img id="gimg" src="/logo.png" alt="Choufli Reo" /><h2 id="gt">Ahla bik ! Connecte-toi pour entrer</h2>
 <GoogleButton onError={onError} fallback={<button className="btn gb" id="gGoogle" style={{"background":"#fff","color":"#3B1420","borderColor":"var(--bd)"} as React.CSSProperties}>Continuer avec Google</button>} />
 <p className="cap" id="gIn" hidden={!inApp}>Tu es dans un navigateur intégré (Instagram, Facebook…) : Google peut refuser la connexion. Ouvre le site dans Chrome ou Safari.</p>
 <p id="gErr" role="alert" hidden={!error} style={{"fontWeight":"700"} as React.CSSProperties}>{error}</p><p className="cap" dir="auto">Ce que Google et notre base de données (Supabase) traitent : <a href="#apropos" data-priv>Confidentialité</a>.</p></div>
  </>)
}
