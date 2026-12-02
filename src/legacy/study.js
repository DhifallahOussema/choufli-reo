/* Ported verbatim from the production single-file app (planning, focus, tasks, journey map, sounds, pour/contre).
   Runs once on the always-mounted Réviser/Réo markup. Data goes through the synced store (localStorage + Supabase). */
import { store } from "../lib/storage";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>window.CR_toast&&window.CR_toast(m);
export function initStudy(){
const UNIS=["Carthage","Tunis","Tunis El Manar","Manouba","Sousse","Monastir","Sfax","Kairouan","Gabès","Gafsa","Jendouba"];
$("#unis").innerHTML=UNIS.map(u=>`<a class="btn sm alt" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent("Université de "+u+" site officiel")}">${u}</a>`).join("");
const EC="Français, physique et SVT (programme bac sciences), épreuves communes. En 2025, concours unifié organisé par l’Université de Tunis El Manar.";
const QUOTES=["Chaque petit pas compte, même un pas de fourmi.","Mazel ma fatch el wa9t : kol nhar yetsama.","Tu n’es pas en retard, tu es en route.","Ghalta 9bal ma tkoun khibra : kamel, w yaatik essaha.","Respire, révise un peu, bois un café, recommence."];
$("#citation").textContent=QUOTES[Math.floor(Math.random()*QUOTES.length)];
function renderPC(){const p=store.get("pour",[]),c=store.get("contre",[]);const li=(a,k)=>a.map((x,i)=>`<li>${esc(x)} <button class="btn sm alt" data-del="${k}:${i}" aria-label="Supprimer">✕</button></li>`).join("");$("#lPour").innerHTML=li(p,"pour");$("#lContre").innerHTML=li(c,"contre");const n=p.length+c.length;if(!n){$("#pct").textContent="–";$("#pbar").style.width="0";$("#conseil").textContent="Ajoute tes pour et tes contre, on fait le calcul.";return}const pp=Math.round(p.length/n*100);$("#pct").textContent=`${pp} % pour / ${100-pp} % contre`;$("#pbar").style.width=pp+"%";$("#conseil").textContent=c.length>p.length?"La réo vaut le coup d’être tentée.":p.length>c.length?"Peut-être que ta filière te va.":"Parle-en à quelqu’un de confiance."}
["Pour","Contre"].forEach(k=>$("#f"+k).onsubmit=e=>{e.preventDefault();const v=$("#i"+k).value.trim();if(!v)return;const key=k.toLowerCase();store.set(key,[...store.get(key,[]),v]);$("#i"+k).value="";renderPC()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(!b)return;const[k,i]=b.dataset.del.split(":");const a=store.get(k,[]);a.splice(+i,1);store.set(k,a);renderPC()});

/* ====== RÉVISER ====== */
/* ====== RÉVISER : Study Journey ====== */
const TH=[0,4,8,12,16],LAB={done:"Atteinte",here:"En cours",lock:"À venir"},mdur=()=>store.get("mdur",[]),legacy=()=>Math.max(0,sessions()-mdur().length),estMin=()=>legacy()*(+(store.get("tmcfg",{w:25}).w)||25),fmin=()=>mdur().reduce((a,b)=>a+b,0)/60+estMin(),fT=m=>m<60?Math.round(m)+" min":Math.floor(m/60)+" h "+pad(Math.round(m%60)),daysAct=()=>new Set(store.get("seslog",[]).map(ld0)).size;
const DEST=[["Premier pas","كل رحلة تبدأ بخطوة."],["Prendre son rythme","خطوة أخرى نحو التركيز."],["Garder le cap","كل session تزيدك معرفة."],["Progresser régulièrement","واصلت؟ راك تتقدّم."],["Atteindre son objectif","وصلت لمرحلة جديدة!"]];
const sessions=()=>store.get("ses",0),stageOf=S=>TH.reduce((a,t,i)=>S>=t?i:a,0);
const stState=(i,S)=>{const g=stageOf(S);return i<g||(i===4&&S>=TH[4])?"done":i===g?"here":"lock"};
const pad=n=>String(n).padStart(2,"0"),ld=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
/* décors : tous dessinés autour d'un point d'ancrage, dans un seul paysage continu */
const tree=(x,y,s=1,c="var(--h-ac)")=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-14" width="6" height="16" rx="2" fill="var(--h-bx)"/><circle cy="-26" r="15" fill="${c}"/><circle cx="-9" cy="-18" r="9" fill="${c}"/><circle cx="9" cy="-19" r="9" fill="${c}"/></g>`;
const pine=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-46l15 30h-8l11 20H-18l11-20h-8z" fill="var(--h-bx)" opacity=".55"/>`;
const flo=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0v-9" stroke="var(--h-bx)" stroke-width="1.5"/><circle cy="-11" r="4" fill="${c}"/></g>`;
const SC={
0:(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-34" width="52" height="34" rx="4" fill="var(--h-cr)" stroke="var(--h-bx)" stroke-width="2"/><path d="M-32-34L0-62l32 28z" fill="var(--h-bx)"/><rect x="-6" y="-20" width="12" height="20" rx="3" fill="var(--h-jn)"/><rect x="12" y="-28" width="9" height="9" fill="var(--h-ac)"/><path d="M52-4V-34" stroke="var(--h-bx)" stroke-width="2.5"/><path d="M52-34h22l-6 7 6 7H52z" fill="var(--h-jn)"/></g>${tree(x-70*s,y+8*s,.8*s)}`,
1:(x,y,s)=>`${tree(x-60*s,y,1.1*s)}${tree(x+66*s,y+4*s,.9*s,"var(--h-rose)")}${[-34,-18,0,16,34,50].map((d,i)=>flo(x+d*s,y+(i%2?10:0)*s,i%2?"var(--h-jn)":"var(--h-ac)")).join("")}<path d="M${x-44*s} ${y+14*s}h88" stroke="var(--h-bx)" stroke-width="2" stroke-dasharray="2 6" opacity=".5"/>`,
2:(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="14" width="140" height="22" rx="11" fill="var(--h-ac)" opacity=".55"/><path d="M-30 6a30 22 0 0 1 60 0" fill="none" stroke="var(--h-bx)" stroke-width="5"/><rect x="-34" y="-52" width="68" height="46" rx="3" fill="var(--h-cr)" stroke="var(--h-bx)" stroke-width="2"/><path d="M-40-52L0-80l40 28z" fill="var(--h-bx)"/>${[-22,-8,6,20].map(a=>`<rect x="${a-3}" y="-46" width="6" height="40" fill="var(--h-rose)"/>`).join("")}<rect x="-14" y="-20" width="12" height="14" fill="var(--h-jn)"/><rect x="2" y="-26" width="10" height="20" fill="var(--h-ac)"/></g>`,
3:(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 6Q-50-70-6 6z" fill="var(--h-rose)"/><path d="M-30 6Q20-86 80 6z" fill="var(--h-bei)" stroke="var(--h-bx)" stroke-opacity=".25" stroke-width="2"/><path d="M40 6Q80-40 110 6z" fill="var(--h-ac)" opacity=".7"/></g>${pine(x-70*s,y+6*s,.9*s)}${pine(x+84*s,y+8*s,.75*s)}${pine(x-46*s,y+10*s,.6*s)}`,
4:(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 6Q0-36 70 6z" fill="var(--h-rose)"/><rect x="-46" y="-66" width="22" height="70" rx="3" fill="var(--h-bei)" stroke="var(--h-bx)" stroke-width="2"/><rect x="24" y="-66" width="22" height="70" rx="3" fill="var(--h-bei)" stroke="var(--h-bx)" stroke-width="2"/><rect x="-26" y="-44" width="52" height="48" fill="var(--h-cr)" stroke="var(--h-bx)" stroke-width="2"/><rect x="-14" y="-96" width="28" height="52" rx="3" fill="var(--h-bei)" stroke="var(--h-bx)" stroke-width="2"/><path d="M-52-66l17-24 17 24zM18-66l17-24 17 24zM-20-96l20-28 20 28z" fill="var(--h-bx)"/><path d="M-6 4V-14a6 6 0 0 1 12 0V4z" fill="var(--h-jn)"/><path d="M0-124v-16h22l-6 6 6 6H0" fill="var(--h-jn)"/></g>`};
function cr(P){let d=`M${P[0][0]} ${P[0][1]}`;for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],e=P[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d}
const LAYOUT=v=>v?{W:380,H:1000,s:.78,D:[[90,880],[270,720],[100,560],[270,390],[190,250]],X:[[190,930],[40,800],[200,640],[60,480],[300,300],[130,280]]}:{W:1000,H:520,s:1,D:[[110,430],[300,310],[500,420],[700,290],[860,245]],X:[[40,450],[210,350],[400,330],[600,350],[790,230],[960,200]]};
const forest=(x,y,n,k=1)=>Array.from({length:n},(_,i)=>pine(x+i*22*k+(i%2?6:0),y+(i%2?12:0),.7*k+(i%3)*.08)).join("");
const cloud=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="var(--h-cr)" opacity=".75"><ellipse rx="34" ry="11"/><ellipse cx="-14" cy="-8" rx="16" ry="11"/><ellipse cx="10" cy="-11" rx="19" ry="13"/></g>`;
const bird=(x,y)=>`<path d="M${x} ${y}q6-7 12 0q6-7 12 0" fill="none" stroke="var(--h-bx)" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
let PATH=null,NL=[],TL=0,curL=0,chrEl=null,selD=null,walking=false,LY=null;
const lenFor=S=>{const g=stageOf(S);return g>=4?NL[4]:NL[g]+(S-TH[g])/(TH[g+1]-TH[g])*(NL[g+1]-NL[g])};
function placeChar(L){const q=PATH.getPointAtLength(L),a=PATH.getPointAtLength(Math.max(0,L-3)),b=PATH.getPointAtLength(Math.min(TL,L+3));chrEl.style.transform=`translate(${q.x}px,${q.y}px)`;if(Math.abs(b.x-a.x)>.3)chrEl.querySelector(".flp").setAttribute("transform",b.x<a.x?"scale(-1 1)":"scale(1 1)");const t=$("#trv");if(t)t.setAttribute("stroke-dasharray",`${L} ${TL}`)}
function drawMap(){const v=matchMedia("(max-width:700px)").matches,Y=LAYOUT(v),{W,H,s}=Y;LY=Y;const P=[...Y.X.slice(0,1),...Y.D.flatMap((p,i)=>i<4?[p,[(p[0]+Y.D[i+1][0])/2+(v?0:0),(p[1]+Y.D[i+1][1])/2+(i%2?-30:30)]]:[p])];
const d=cr(P),S=sessions(),shown=store.get("shownSes",S);
let h=`<svg class="sj-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Paysage illustré : un petit voyageur marche vers le château"><defs><linearGradient id="sk" ${v?'x1="0" y1="1" x2="0" y2="0"':'x1="0" y1="0" x2="1" y2="0"'}><stop offset="0" stop-color="var(--h-jn)" stop-opacity=".45"/><stop offset=".5" stop-color="var(--h-rose)"/><stop offset="1" stop-color="var(--h-ac)" stop-opacity=".7"/></linearGradient></defs><rect width="${W}" height="${H}" rx="30" fill="var(--h-bei)"/><rect width="${W}" height="${H}" rx="30" fill="url(#sk)"/><circle cx="${v?60:120}" cy="${v?940:70}" r="30" fill="var(--h-jn)"/>`;
h+=`<path d="M0 ${H*.55}Q${W*.2} ${H*.4} ${W*.4} ${H*.52}T${W*.8} ${H*.45}T${W} ${H*.5}V${H}H0z" fill="var(--h-ac)" opacity=".35"/><path d="M0 ${H*.72}Q${W*.25} ${H*.6} ${W*.5} ${H*.72}T${W} ${H*.66}V${H}H0z" fill="var(--h-rose)" opacity=".8"/><path d="M0 ${H*.88}Q${W*.3} ${H*.8} ${W*.6} ${H*.9}T${W} ${H*.86}V${H}H0z" fill="var(--h-bei)"/>`;
if(!v)h+=`<path d="M0 ${H*.93}Q${W*.2} ${H*.86} ${W*.4} ${H*.93}T${W*.8} ${H*.9}T${W} ${H*.94}" fill="none" stroke="var(--h-ac)" stroke-width="10" opacity=".5"/>`;
{const mx=(Y.D[2][0]+Y.D[3][0])/2+20,my=(Y.D[2][1]+Y.D[3][1])/2+30;
if(!v)h+=cloud(330,70,1.1)+cloud(620,105,.9)+cloud(760,55,1.2)+bird(450,60)+bird(480,80)+forest(20,330,3)+forest(395,250,3)+forest(640,215,2,.9)+forest(930,330,2);
else h+=cloud(300,110,1.1)+cloud(70,300,1)+cloud(320,610,.9)+bird(110,90)+forest(310,800,2)+forest(12,700,2)+forest(300,520,2)+forest(10,430,2)+forest(24,270,2);
h+=`<path d="M${mx-60} ${my+190}Q${mx+50} ${my+20} ${mx-6} ${my-170}" fill="none" stroke="var(--p)" stroke-opacity=".22" stroke-width="40" stroke-linecap="round"/><path d="M${mx-60} ${my+190}Q${mx+50} ${my+20} ${mx-6} ${my-170}" fill="none" stroke="var(--h-cr)" stroke-width="3" stroke-dasharray="3 22" stroke-linecap="round" opacity=".9" transform="translate(5 0)"/>`}
Y.D.forEach((p,i)=>{const o=v?[0,-34]:[0,-30];h+=SC[i](p[0]+(i===2?(v?0:-10):0),p[1]+(v?-46:-52),s*(i===4?(v?.85:.95):1))});
h+=`<path d="${d}" fill="none" stroke="var(--h-bx)" stroke-opacity=".25" stroke-width="30" stroke-linecap="round"/><path id="pth" d="${d}" fill="none" stroke="var(--h-cr)" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--lk)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round" opacity=".5"/><path id="trv" d="${d}" fill="none" stroke="var(--p)" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 9999"/>`;
h+=`<g id="brg"></g><g id="stp"></g><g id="nds"></g><g id="chr"><g class="flp"><g transform="scale(1.5)"><ellipse cy="3" rx="16" ry="4" fill="#000" opacity=".15"/><g class="bob"><path class="l1" d="M-4-14v14" /><path class="l2" d="M4-14v14"/><rect x="-17" y="-38" width="13" height="19" rx="5" fill="var(--h-bx)"/><rect x="-9" y="-40" width="18" height="27" rx="8" fill="var(--h-jn)" stroke="var(--h-bx)" stroke-width="1.5"/><rect x="-9" y="-33" width="18" height="5" fill="var(--h-ac)"/><circle cy="-50" r="10" fill="#EBC3A5" stroke="var(--h-bx)" stroke-width="1.5"/><path d="M-10-51a10 10 0 0 1 20 0c-4-4-15-4-20 0z" fill="var(--h-bx)"/><circle cx="4" cy="-49" r="1.4" fill="var(--h-ink)"/><path d="M-8-40q8 5 16 0" fill="none" stroke="var(--h-bx)" stroke-width="3" stroke-linecap="round"/><path d="M12-30L17 1" stroke="var(--h-bx)" stroke-width="2.5" stroke-linecap="round"/></g></g></g></g></svg>`;
$("#mapBox").innerHTML=h;PATH=$("#pth");TL=PATH.getTotalLength();chrEl=$("#chr");chrEl.style.transform="translate(0,0)";
{const L=(NL.length?0:0);}
const smp=[];for(let l=0;l<=TL;l+=4)smp.push([l,PATH.getPointAtLength(l)]);NL=Y.D.map(p=>smp.reduce((b,c)=>Math.hypot(c[1].x-p[0],c[1].y-p[1])<b[1]?[c[0],Math.hypot(c[1].x-p[0],c[1].y-p[1])]:b,[0,1e9])[0]);
{const Lb=(NL[2]+NL[3])/2+ (v?0:0),q=PATH.getPointAtLength(Lb),a=PATH.getPointAtLength(Lb-4),b=PATH.getPointAtLength(Lb+4),ang=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
$("#brg").innerHTML=`<g transform="translate(${q.x} ${q.y}) rotate(${ang})"><rect x="-34" y="-17" width="68" height="34" rx="7" fill="var(--h-bei)" stroke="var(--h-bx)" stroke-width="2.5"/>${[-22,-11,0,11,22].map(x=>`<path d="M${x} -17v34" stroke="var(--h-bx)" stroke-opacity=".35" stroke-width="2"/>`).join("")}<path d="M-34-17h68M-34 17h68" stroke="var(--h-bx)" stroke-width="5" stroke-linecap="round"/><path d="M-28-17v-8M0-17v-8M28-17v-8M-28 17v8M0 17v8M28 17v8" stroke="var(--h-bx)" stroke-width="3" stroke-linecap="round"/></g>`}
let st="";for(let k=1;k<=16;k++){if(TH.includes(k))continue;const q=PATH.getPointAtLength(lenFor(k));st+=`<circle cx="${q.x}" cy="${q.y}" r="4.5" class="sp-d${k<=shown?" on":""}" data-k="${k}"/>`}$("#stp").innerHTML=st;
$("#nds").innerHTML=Y.D.map((p,i)=>{const t=stState(i,S);return `<g class="mp-n ${t}${i===selD?" sel":""}" data-i="${i}" tabindex="0" role="button" aria-label="${DEST[i][0]} : ${LAB[t]}" transform="translate(${p[0]} ${p[1]})"><circle r="19" class="nb"/><text y="6" class="nn">${i+1}</text>${t==="lock"?'<g transform="translate(15 -15)"><circle r="8" class="lkb"/><path d="M-3.5 0h7v5h-7zM-2-0.5v-2a2 2 0 0 1 4 0v2" class="lkp"/></g>':""}<text y="${v?-30:36}" class="nt">${DEST[i][0]}</text></g>`}).join("");
placeChar(lenFor(Math.min(shown,S)));wireMap();updateMapInfo(S)}
function wireMap(){const g=$("#nds");g.onclick=e=>{const n=e.target.closest(".mp-n");if(n)selectDest(+n.dataset.i)};g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){const n=e.target.closest(".mp-n");if(n){e.preventDefault();selectDest(+n.dataset.i)}}}}
function selectDest(i){selD=i;$$("#nds .mp-n").forEach(n=>n.classList.toggle("sel",+n.dataset.i===i));updateMapInfo(sessions())}
function updateMapInfo(S){const g=stageOf(S),i=selD===null?g:selD,t=stState(i,S),d=DEST[i],nx=g<4?TH[g+1]-S:0;
$("#nwC").textContent=DEST[g][0];$("#nwN").textContent=g<4?DEST[g+1][0]:"Objectif atteint 🎉";$("#nwR").textContent=g<4?nx+" session"+(nx>1?"s":""):"—";
$("#mapInfo").innerHTML=`<p class="h-kick" dir="ltr">0${i+1} · ${LAB[t]}</p><h3>${d[0]}</h3><p class="sj-ar2" lang="ar-TN" dir="rtl">${d[1]}</p><p class="cap">${t==="lock"?`Se débloque à ${TH[i]} sessions : encore ${TH[i]-S}.`:t==="done"?"Déjà découverte, elle reste accessible.":(i===4?"Tu es arrivé(e) au bout du voyage. Bravo !":S===0?"Tu es au départ. Termine une session Focus complète pour avancer.":"Tu es ici.")}</p>`;
$("#stS").textContent=S;$("#stD").textContent=daysAct();$("#stT").textContent=(legacy()?"≈ ":"")+fT(fmin());{const m=mdur().length,l=legacy();$("#stTn").textContent=!S?"":l&&m?`dont ${fT(estMin())} estimées`:l?"Durée estimée":"Durée enregistrée"}}
function syncMap(){if(walking||$("#rev-map").hidden||!PATH)return;const S=sessions(),sh=store.get("shownSes",S);if(sh>=S){return}
const L0=lenFor(sh),L1=lenFor(S),ms=matchMedia("(prefers-reduced-motion:reduce)").matches?0:Math.min(4200,1400+(S-sh)*500);walking=true;chrEl.classList.add("walk");const t0=performance.now();
(function f(t){const k=ms?Math.min(1,(t-t0)/ms):1,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;curL=L0+(L1-L0)*e;placeChar(curL);$$("#stp .sp-d").forEach(c=>{if(+c.dataset.k<=S&&lenFor(+c.dataset.k)<=curL+1)c.classList.add("on")});
if(k<1)requestAnimationFrame(f);else{walking=false;chrEl.classList.remove("walk");store.set("shownSes",S);drawMap();const g=stageOf(S),seen=store.get("mapSeen",0);
if(g>seen){store.set("mapSeen",g);selD=g;$("#mapMsg").textContent=`Bravo ! Tu as atteint ${DEST[g][0]}. ${DEST[g][1]}`;toast("Nouvelle étape : "+DEST[g][0]+" 🎉");const n=$(`#nds .mp-n[data-i="${g}"]`);n&&n.classList.add("new")}
renderRev()}})(t0)}
$("#goPlan").onclick=()=>$('.subs[data-for="rev"] button[data-p="plan"]').click();$("#goFocus").onclick=()=>$('.subs[data-for="rev"] button[data-p="timer"]').click();
matchMedia("(max-width:700px)").addEventListener("change",()=>{if(!walking)drawMap()});
$('.subs[data-for="rev"]').addEventListener("click",()=>setTimeout(syncMap,80));addEventListener("cr:route",()=>setTimeout(syncMap,300));

/* ---- Focus Room ---- */
const FTIPS=["Bois un verre d’eau.","Étire ton dos et tes épaules.","Regarde au loin pendant 20 secondes.","Respire profondément trois fois.","Lève-toi et marche un peu."],MNm={w:"Focus",s:"Break"};
const cfg=store.get("tmcfg",{w:25,s:5});$("#wk").value=cfg.w;$("#pz").value=cfg.s;
const dur=m=>Math.max(1,+$({w:"#wk",s:"#pz"}[m]).value||1)*60;
const fmt=s=>pad(Math.floor(s/60))+":"+pad(s%60);
let T={mode:"w",left:dur("w"),end:0,run:false,started:false,cyc:0},iv=null;
function draw(){const tot=dur(T.mode),fr=1-T.left/tot;$("#tm").textContent=fmt(T.left);$("#ring").style.strokeDasharray=fr+" 1";$("#ring").style.opacity=fr>.001?1:0;
$("#modeP").textContent=MNm[T.mode];$("#fr").dataset.mode=T.mode;$("#tmState").textContent=T.run?"En cours":T.started?"En pause":"Prêt";$("#tgo").textContent=T.run?"Pause":T.started?"Reprendre":"Start";
$("#tip").textContent=T.mode==="w"?"":FTIPS[T.cyc%FTIPS.length]}
function tick(){T.left=Math.max(0,Math.round((T.end-Date.now())/1000));if(T.left<=0)finish();draw()}
function finish(){clearInterval(iv);T.run=false;T.started=false;
if(T.mode==="w"){if(store.get("lastEnd",0)!==T.end){store.set("lastEnd",T.end);store.set("mdur",[...mdur(),T.plan||dur("w")]);store.set("ses",sessions()+1);store.set("seslog",[...store.get("seslog",[]),Date.now()]);T.cyc++;T.mode="s";$("#ses").textContent=sessions();toast("Session terminée, bravo ! Ton voyageur va avancer d’un pas.");updateMapInfo(sessions());syncMap()}}
else{T.mode="w";toast("Pause terminée. Prêt(e) pour la suite ?")}
T.left=dur(T.mode);renderRev()}
$("#tgo").onclick=()=>{if(T.run){clearInterval(iv);T.left=Math.max(1,Math.round((T.end-Date.now())/1000));T.run=false}else{if(!T.started&&T.mode==="w")T.plan=T.left;T.end=Date.now()+T.left*1000;T.run=true;T.started=true;iv=setInterval(tick,500)}draw()};
$("#trs").onclick=()=>{clearInterval(iv);T.run=false;T.started=false;T.mode="w";T.cyc=0;T.left=dur("w");draw()};
["#wk","#pz"].forEach(s=>$(s).onchange=()=>{store.set("tmcfg",{w:+$("#wk").value||25,s:+$("#pz").value||5});if(!T.started){T.left=dur(T.mode);draw()}});
document.addEventListener("visibilitychange",()=>{if(T.run)tick()});$("#ses").textContent=sessions();

/* ---- My Calendar ---- */
const FINE=matchMedia("(hover:hover) and (pointer:fine)").matches,HH=56,H0=8,H1=22,DN=["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],TY={rev:"Révision",ex:"Exercices",pa:"Pause",bl:"Examen blanc",au:"Autre"},MS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const tmn=s=>{const[a,b]=s.split(":");return +a*60+ +b},hm=m=>pad(Math.floor(m/60))+":"+pad(m%60),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const mondayOf=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
let wkStart=mondayOf(new Date()),curDay=(new Date().getDay()+6)%7,editId=null;
const evs=()=>store.get("cal",[]),clash=(o,ign)=>evs().find(x=>x.id!==ign&&x.date===o.date&&tmn(x.s)<tmn(o.e)&&tmn(x.e)>tmn(o.s));
function renderCal(){const days=[...Array(7)].map((_,i)=>{const d=new Date(wkStart);d.setDate(d.getDate()+i);return d}),dts=days.map(ld),E=evs().filter(x=>dts.includes(x.date)),t=ld(new Date());
const a=days[0],b=days[6];$("#cLab").textContent=`${a.getDate()} ${MS[a.getMonth()]} – ${b.getDate()} ${MS[b.getMonth()]} ${b.getFullYear()}`;
const mins=E.reduce((s,x)=>s+tmn(x.e)-tmn(x.s),0),rv=E.filter(x=>["rev","ex","bl"].includes(x.type)).reduce((s,x)=>s+tmn(x.e)-tmn(x.s),0),free=(H1-H0)*7*60-mins,f1=m=>(Math.round(m/6)/10)+" h";
$("#cChips").innerHTML=days.map((d,i)=>`<button data-cd="${i}" aria-pressed="${i===curDay}">${DN[i]} ${d.getDate()}</button>`).join("");
{const c=$("#cChips"),o=c.querySelector("[aria-pressed=true]");if(o)c.scrollLeft=o.offsetLeft-(c.clientWidth-o.offsetWidth)/2}
let h=`<div class="cal-h"></div>`+days.map((d,i)=>`<div class="cal-h${dts[i]===t?" td":""}${i===curDay?" on":""}">${DN[i]}<b>${d.getDate()}</b></div>`).join("");
h+=`<div class="cal-tm">${[...Array(H1-H0)].map((_,i)=>`<i>${pad(H0+i)}:00</i>`).join("")}</div>`;
h+=days.map((d,i)=>`<div class="cal-c${dts[i]===t?" td":""}${i===curDay?" on":""}" data-date="${dts[i]}">${E.filter(x=>x.date===dts[i]).map((x,_,A)=>{const n=A.filter(y=>y!==x&&tmn(y.s)<tmn(x.e)&&tmn(y.e)>tmn(x.s)&&(tmn(y.s)<tmn(x.s)||(tmn(y.s)===tmn(x.s)&&y.id<x.id))).length,mm=A.filter(y=>y!==x&&tmn(y.s)<tmn(x.e)&&tmn(y.e)>tmn(x.s)).length+1,top=(tmn(x.s)-H0*60)/60*HH,ht=(tmn(x.e)-tmn(x.s))/60*HH-2;return `<div class="cal-e ty-${x.type}${x.done?" ok":""}" draggable="${FINE}" data-id="${x.id}" tabindex="0" role="button" style="top:${top}px;height:${ht}px;${innerWidth>=1100?`width:calc((100% - 6px)/${mm});margin-inline-start:calc(${n}*(100% - 6px)/${mm})`:`width:calc(100% - 6px - ${(mm-1)*14}px);margin-inline-start:${n*14}px`}"><b>${x.done?"✓ ":""}${esc(x.t)}</b>${ht>44?`<small>${x.s}–${x.e}</small>`:""}${ht>64&&x.o?`<small>${esc(x.o)}</small>`:""}</div>`}).join("")}</div>`).join("");
$("#cal").innerHTML=h}
function openEv(o){editId=o.id||null;$("#evH").textContent=editId?"Modifier l’activité":"Nouvelle activité";$("#evT").value=o.t||"";$("#evO").value=o.o||"";$("#evDt").value=o.date;$("#evS").value=o.s;$("#evE").value=o.e;$("#evTy").value=o.type||"rev";$("#evK").checked=!!o.done;$("#evErr").textContent="";$("#evDel").hidden=!editId;$("#evD").showModal();$("#evT").focus()}
$("#cal").addEventListener("click",e=>{const ev=e.target.closest(".cal-e");if(ev){const x=evs().find(y=>y.id===ev.dataset.id);if(x)openEv(x);return}const c=e.target.closest(".cal-c");if(!c)return;const r=c.getBoundingClientRect(),m=H0*60+Math.floor((e.clientY-r.top)/HH)*60;openEv({date:c.dataset.date,s:hm(m),e:hm(Math.min(H1*60,m+60))})});
$("#cal").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("cal-e"))e.target.click()});
let dragOff=0;$("#cal").addEventListener("dragstart",e=>{const ev=e.target.closest(".cal-e");if(!ev)return;dragOff=e.clientY-ev.getBoundingClientRect().top;e.dataTransfer.setData("text/plain",ev.dataset.id);e.dataTransfer.effectAllowed="move"});
$("#cal").addEventListener("dragover",e=>{if(e.target.closest(".cal-c"))e.preventDefault()});
$("#cal").addEventListener("drop",e=>{const c=e.target.closest(".cal-c");if(!c)return;e.preventDefault();const a=evs(),x=a.find(y=>y.id===e.dataTransfer.getData("text/plain"));if(!x)return;const L=tmn(x.e)-tmn(x.s),r=c.getBoundingClientRect();let s=H0*60+Math.round((e.clientY-dragOff-r.top)/HH*2)*30;s=Math.max(H0*60,Math.min(H1*60-L,s));const n={...x,date:c.dataset.date,s:hm(s),e:hm(s+L)},k=clash(n,x.id);if(k){toast(`Chevauchement avec « ${k.t} » (${k.s}–${k.e}). Déplacement annulé.`);return}Object.assign(x,n);store.set("cal",a);renderRev()});
let warned="";$("#fEv").onsubmit=e=>{e.preventDefault();const o={t:$("#evT").value.trim(),o:$("#evO").value.trim(),date:$("#evDt").value,s:$("#evS").value,e:$("#evE").value,type:$("#evTy").value,done:$("#evK").checked},er=$("#evErr");
if(!o.t||!o.date||!o.s||!o.e)return;if(tmn(o.e)<=tmn(o.s)){er.textContent="L’heure de fin doit être après l’heure de début.";return}if(tmn(o.s)<H0*60||tmn(o.e)>H1*60){er.textContent="Les créneaux vont de 08:00 à 22:00.";return}
const k=clash(o,editId),key=[o.date,o.s,o.e,editId].join();if(k&&warned!==key){warned=key;er.textContent=`Attention : ce créneau chevauche « ${k.t} » (${k.s}–${k.e}). Clique à nouveau sur Enregistrer pour confirmer.`;return}
const a=evs();if(editId){Object.assign(a.find(x=>x.id===editId)||{},o)}else a.push({id:uid(),...o});store.set("cal",a);$("#evD").close();const d=new Date(o.date+"T00:00:00");wkStart=mondayOf(d);curDay=(d.getDay()+6)%7;renderRev()};
$("#evX").onclick=()=>$("#evD").close();$("#evDel").onclick=()=>{store.set("cal",evs().filter(x=>x.id!==editId));$("#evD").close();renderRev()};
$("#cPrev").onclick=()=>{wkStart.setDate(wkStart.getDate()-7);renderCal()};$("#cNext").onclick=()=>{wkStart.setDate(wkStart.getDate()+7);renderCal()};$("#cToday").onclick=()=>{wkStart=mondayOf(new Date());curDay=(new Date().getDay()+6)%7;renderCal()};
$("#cChips").onclick=e=>{const b=e.target.closest("[data-cd]");if(b){curDay=+b.dataset.cd;renderCal()}};

/* ---- Little Wins ---- */
const WM=["Une étape de plus !","Bien joué, tu avances !","Petit à petit, ça avance."];let lwE=null,wi=0;
function renderWins(){const a=store.get("wins",[]),dn=a.filter(x=>x.done).length;
const R=x=>`<div class="sj-win${x.done?" ok":""}"><label><input type="checkbox" data-wc="${x.id}" ${x.done?"checked":""}> <span>${esc(x.t)}</span></label><span class="sj-ac"><button class="btn sm alt" data-we="${x.id}" aria-label="Modifier">✎</button><button class="btn sm alt" data-wd="${x.id}" aria-label="Supprimer">✕</button></span></div>`;const td=a.filter(x=>!x.done),fn=a.filter(x=>x.done);$("#lwL").innerHTML=a.length?(td.length?"<h4>À faire ("+td.length+")</h4>"+td.map(R).join(""):'<p class="cap">Tout est fait pour le moment. Bravo !</p>')+(fn.length?"<h4>Terminées ("+fn.length+")</h4>"+fn.map(R).join(""):""):'<p class="cap">Aucune tâche pour l’instant. Commence par une toute petite.</p>';
$("#lwP").style.width=(a.length?dn/a.length*100:0)+"%";$("#lwC").textContent=`${dn} accomplie${dn>1?"s":""} · ${a.length-dn} restante${a.length-dn>1?"s":""}`}
$("#fWin").onsubmit=e=>{e.preventDefault();const a=store.get("wins",[]),t=$("#lwT").value.trim();if(!t)return;if(lwE){const x=a.find(y=>y.id===lwE);if(x)x.t=t}else a.push({id:uid(),t,done:false});store.set("wins",a);lwE=null;$("#lwB").textContent="Ajouter";$("#lwX").hidden=true;$("#lwT").value="";renderRev()};
$("#lwX").onclick=()=>{lwE=null;$("#lwB").textContent="Ajouter";$("#lwX").hidden=true;$("#lwT").value=""};
$("#lwL").onclick=e=>{const a=store.get("wins",[]),d=e.target.closest("[data-wd]"),ed=e.target.closest("[data-we]");
if(d){store.set("wins",a.filter(x=>x.id!==d.dataset.wd));renderRev()}else if(ed){const x=a.find(y=>y.id===ed.dataset.we);if(x){lwE=x.id;$("#lwT").value=x.t;$("#lwB").textContent="Enregistrer";$("#lwX").hidden=false;$("#lwT").focus()}}};
$("#lwL").onchange=e=>{const c=e.target.closest("[data-wc]");if(!c)return;const a=store.get("wins",[]),x=a.find(y=>y.id===c.dataset.wc);if(x){x.done=c.checked;store.set("wins",a);renderRev();$("#lwM").textContent=c.checked?WM[wi++%3]:""}};

const ld0=t=>ld(new Date(t));
function renderNext(){const n=new Date(),nw=ld(n)+" "+hm(n.getHours()*60+n.getMinutes()),all=evs(),L=all.filter(x=>!x.done&&x.date+" "+x.s>=nw).sort((p,q)=>(p.date+p.s).localeCompare(q.date+q.s))[0];
$("#nextC").innerHTML=L?`<b>${esc(L.t)}</b><span>${new Date(L.date+"T00:00:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})} · ${L.s}–${L.e} · ${TY[L.type]||""}</span>${L.o?`<span>${esc(L.o)}</span>`:""}`:`<p>${all.length?"Aucune activité à venir. Ajoute-en une dans Mon Planning.":"Ton planning est encore vide. C’est le bon moment pour organiser ta semaine."}</p>`}
function renderRev(){updateMapInfo(sessions());renderCal();renderWins();renderNext()}
function initRev(){const S=sessions();if(store.get("mapSeen",null)===null)store.set("mapSeen",stageOf(S));if(store.get("shownSes",null)===null)store.set("shownSes",S);drawMap();renderCal();renderWins();renderNext();setMoodUI(store.get("mood","silence"),false)}

/* ---- Mood (audio généré, démarre seulement au clic) ---- */
const MOODN={silence:"Silence",rain:"Pluie",music:"Musique douce",focus:"Ambiance focus"};let AC=null,MG=null,MN2=[];
function setMoodUI(k,play){$$("#sndMoods button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===k));$("#moodS").textContent=k==="silence"?"Ambiance : Silence":`Ambiance : ${MOODN[k]} · ${play?"en lecture":"clique dessus pour la lancer"}`}
function setMood(k){MN2.forEach(n=>{try{n.stop()}catch{}});MN2=[];store.set("mood",k);setMoodUI(k,k!=="silence");if(k==="silence")return;
AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();if(!MG){MG=AC.createGain();MG.connect(AC.destination)}MG.gain.value=+$("#vol").value*.5;
const noise=(t,f,q,gn)=>{const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=b;s.loop=true;const fl=AC.createBiquadFilter();fl.type=t;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=gn;s.connect(fl);fl.connect(g);g.connect(MG);s.start();MN2.push(s)};
if(k==="rain"){noise("bandpass",3200,.5,.9);noise("lowpass",600,.7,.5)}
else if(k==="focus")noise("lowpass",320,.7,1.2);
else[196,246.94,293.66,392].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=f;o.detune.value=i*3;g.gain.value=.12;o.connect(g);g.connect(MG);o.start();MN2.push(o)})}
$("#sndMoods").onclick=e=>{const b=e.target.closest("button");if(b)setMood(b.dataset.m)};
$("#vol").oninput=()=>{if(MG)MG.gain.value=+$("#vol").value*.5};
$("#ytgo").onclick=()=>{const m=$("#yt").value.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);$("#ytbox").innerHTML=m?`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Lecteur YouTube" allow="encrypted-media" allowfullscreen></iframe>`:"<p>Ce lien YouTube n’a pas l’air valide. Vérifie-le et réessaie.</p>"};


renderPC();draw();initRev();
window.CR_refreshStudy=()=>{const c=store.get("tmcfg",{w:25,s:5});$("#wk").value=c.w;$("#pz").value=c.s;$("#ses").textContent=sessions();if(!T.started){T.left=dur(T.mode);draw()}renderPC();drawMap();renderRev()};
}
