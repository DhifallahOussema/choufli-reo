/* Generated from choufli_reo_production_1.html. Static markup only. */
import type React from 'react'
export default function ReviserMarkup({ sub }: { sub: string }) {
  return (<>

<div className="sj" dir="ltr">
 <div className="subs" data-for="rev"><button data-p="home" aria-pressed={sub === "home"}>Accueil</button><button data-p="plan" aria-pressed={sub === "plan"}>Mon Planning</button><button data-p="timer" aria-pressed={sub === "timer"}>Espace Focus</button><button data-p="chk" aria-pressed={sub === "chk"}>Mes Tâches</button><button data-p="map" aria-pressed={sub === "map"}>Mon Évolution</button></div>

 <div className="sp" data-g="rev" id="rev-home" hidden={sub !== "home"}>
  <div className="sj-hero">
   <div>
    <p className="h-kick" dir="ltr">RÉVISER · CHOUFLI RÉO</p>
    <h2 className="sj-t">Ton espace, ton rythme.</h2>
    <p className="sj-ar" lang="ar-TN" dir="rtl">ما يلزمكش تعمل كل شيء اليوم. ابدأ بخطوة واحدة.</p>
    <p className="sj-lead">Organise tes révisions, avance à ton rythme et garde une trace de tes efforts.</p>
    <p className="sj-ar2" lang="ar-TN" dir="rtl">كل نهار عندو خطوة، وكل خطوة تقرّبك لهدفك.</p>
   </div>
   <svg className="sj-ill" viewBox="0 0 260 190" role="img" aria-label="Un bureau avec un carnet, des livres, un stylo et une lampe">
    <circle cx="206" cy="62" r="54" fill="var(--h-jn)" opacity=".3" />
    <path d="M206 18v30M190 48h32l8 32h-48z" fill="var(--h-bx)" /><path d="M206 80v66M184 148h44" stroke="var(--h-bx)" strokeWidth="5" strokeLinecap="round" />
    <rect x="12" y="148" width="236" height="8" rx="4" fill="var(--h-bx)" />
    <rect x="18" y="134" width="92" height="14" rx="3" fill="var(--h-bx)" /><rect x="26" y="120" width="80" height="14" rx="3" fill="var(--h-ac)" /><rect x="22" y="106" width="86" height="14" rx="3" fill="var(--h-jn)" />
    <path d="M122 146l4-36 38 7-4 36z" fill="var(--h-cr)" stroke="var(--h-bx)" strokeWidth="2" /><path d="M164 117l34-7 4 36-34 7z" fill="var(--h-cr)" stroke="var(--h-bx)" strokeWidth="2" />
    <path d="M134 124l22 4M134 134l22 4M172 128l18-4M172 138l18-4" stroke="var(--h-ac)" strokeWidth="2" strokeLinecap="round" />
    <path d="M142 150l46-52" stroke="var(--h-bx)" strokeWidth="4" strokeLinecap="round" transform="translate(-14 -6)" />
   </svg>
  </div>
  <div className="card sj-next"><h3>À venir</h3><div id="nextC"></div>
   <p className="sj-btns"><button className="btn" id="goPlan">Ouvrir Mon Planning</button> <button className="btn alt" id="goFocus">Commencer une session</button></p></div>
 </div>

 <div className="sp" data-g="rev" id="rev-plan" hidden={sub !== "plan"}>
  <div className="sj-ph"><h3>Mon Planning</h3><p>Organise tes journées et repère tes créneaux de travail.</p></div>
  <div className="card sj-cal">
   <div className="cal-bar"><button className="btn sm alt" id="cPrev">Semaine précédente</button><button className="btn sm alt" id="cToday">Aujourd’hui</button><button className="btn sm alt" id="cNext">Semaine suivante</button><b id="cLab"></b></div>
   <div className="cal-chips" id="cChips"></div>
   <div className="cal-wrap"><div className="cal" id="cal"></div></div>
   <p className="cap">Clique sur un créneau libre pour ajouter une activité, ou sur une activité pour la modifier ou la supprimer. Sur ordinateur, glisse-la pour la déplacer.</p>
  </div>
  <dialog id="evD" className="sj-dlg"><form id="fEv"><h3 id="evH">Nouvelle activité</h3>
   <label htmlFor="evT">Matière ou activité</label><input id="evT" required maxLength={50} placeholder="Mathématiques" />
   <label htmlFor="evO">Objectif</label><input id="evO" maxLength={80} placeholder="Réviser les fonctions" />
   <div className="row"><div><label htmlFor="evDt">Date</label><input id="evDt" type="date" required /></div><div><label htmlFor="evTy">Type</label><select id="evTy"><option value="rev">Révision</option><option value="ex">Exercices</option><option value="pa">Pause</option><option value="bl">Examen blanc</option><option value="au">Autre</option></select></div></div>
   <div className="row"><div><label htmlFor="evS">Début</label><input id="evS" type="time" min="08:00" max="21:45" step="900" required /></div><div><label htmlFor="evE">Fin</label><input id="evE" type="time" min="08:15" max="22:00" step="900" required /></div></div>
   <label className="sj-chk"><input type="checkbox" id="evK" /> Terminé</label>
   <p className="sj-err" id="evErr" role="alert"></p>
   <p className="sj-btns"><button className="btn" id="evSv">Enregistrer</button> <button type="button" className="btn alt" id="evX">Annuler</button> <button type="button" className="btn alt" id="evDel" hidden>Supprimer</button></p></form></dialog>
 </div>

 <div className="sp" data-g="rev" id="rev-timer" hidden={sub !== "timer"}>
  <div className="sj-ph"><h3>Espace Focus</h3><p>25 minutes de concentration, 5 minutes de pause.</p></div>
  <div className="card sj-focus" id="fr">
   <p className="sj-mode" id="modeP">Focus</p>
   <div className="sj-ring"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="98" className="r0" /><circle cx="110" cy="110" r="98" className="r1" id="ring" pathLength="1" transform="rotate(-90 110 110)" /></svg><div className="tm" id="tm" aria-live="off">25:00</div></div>
   <p className="cap" id="tmState">Prêt</p><p className="sj-tip" id="tip"></p>
   
   <p className="sj-btns"><button className="btn" id="tgo">Start</button> <button className="btn alt" id="trs">Reset</button></p>
   <div className="row"><div><label htmlFor="wk">Focus (min)</label><input id="wk" type="number" min="1" max="90" defaultValue="25" /></div><div><label htmlFor="pz">Pause (min)</label><input id="pz" type="number" min="1" max="30" defaultValue="5" /></div></div>
   <p>Sessions terminées : <b id="ses">0</b></p>
  </div>
  <div className="card"><h3>Ambiance sonore</h3><div className="sj-moods" id="sndMoods"><button data-m="silence" aria-pressed="true">Silence</button><button data-m="rain" aria-pressed="false">Pluie</button><button data-m="music" aria-pressed="false">Musique douce</button><button data-m="focus" aria-pressed="false">Ambiance focus</button></div>
   <p className="sj-msg" id="moodS" role="status"></p>
   <label htmlFor="vol">Volume</label><input id="vol" type="range" min="0" max="1" step="0.05" defaultValue="0.4" />
   <p className="cap">Aucun son ne démarre tout seul : clique sur une ambiance pour la lancer. Les sons sont générés dans ton navigateur.</p></div>
  <div className="card"><h3>Ta propre musique</h3>
   <label htmlFor="yt">Colle un lien YouTube</label><div className="row"><input id="yt" placeholder="https://www.youtube.com/watch?v=…" /><button className="btn sm" id="ytgo">Charger</button></div><div id="ytbox"></div></div>
 </div>

 <div className="sp" data-g="rev" id="rev-chk" hidden={sub !== "chk"}>
  <div className="sj-ph"><h3>Mes Tâches</h3><p>Ce que tu as à accomplir, une chose après l’autre.</p></div>
  <form id="fWin" className="card"><label htmlFor="lwT">Nouvelle tâche</label><div className="row"><input id="lwT" required maxLength={80} placeholder="Refaire une série d’exercices" /><button className="btn sm" id="lwB">Ajouter</button><button type="button" className="btn sm alt" id="lwX" hidden>Annuler</button></div></form>
  <div className="card"><div className="bar"><i id="lwP" style={{"width":"0"} as React.CSSProperties}></i></div><p id="lwC"></p><p className="sj-msg" id="lwM" role="status"></p><div id="lwL" className="sj-wins sj-win-g"></div></div>
 </div>

 <div className="sp" data-g="rev" id="rev-map" hidden={sub !== "map"}>
  <div className="sj-ph"><h3>Mon parcours</h3><p>Chaque session Focus terminée te fait avancer d’une étape. Sans pression, à ton rythme.</p></div>
  <div className="sj-stats" aria-live="polite"><div><b id="stS">0</b><span>sessions terminées</span></div><div><b id="stT">0 min</b><span>de concentration<small id="stTn" className="sj-est"></small></span></div><div><b id="stD">0</b><span>jours avec une session</span></div></div>
  <div className="card sj-map"><div id="mapBox"></div>
   <div className="sj-now"><div><span>Étape actuelle</span><b id="nwC"></b></div><div><span>Prochaine étape</span><b id="nwN"></b></div><div><span>Sessions restantes</span><b id="nwR"></b></div></div>
   <div className="sj-info" id="mapInfo"></div><p className="sj-msg" id="mapMsg" role="status"></p></div>
 </div>

 <p className="sj-q" lang="fr">Tu n’as pas besoin d’aller vite, juste d’avancer.</p>
</div>

  </>)
}
