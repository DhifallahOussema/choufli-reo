/* Rou7i Lite : respiration, journal en mémoire, messages, lien vers Mon Planning. Aucun réseau, aucun stockage, aucune IA. */
export function initRou7i(){
const $=(s,r=document)=>r.querySelector(s),root=$("#c2");if(!root)return;
const fb=$("#fb2"),back=$("#r3k"),V=[...root.querySelectorAll(".r3v")];
const MSG=["خطوة صغيرة اليوم، خير من انتظار اللحظة المثالية.","موش كل تأخير معناه إنك واقف في بلاصتك.","عندك الحق تبدّل رأيك وتعاود تختار.","ركّز على الخطوة الجاية، موش على الطريق الكل.","réo فرصة باش تفهم أكثر شنوّة يناسبك.","القرار الصحيح ما يلزمش يتاخذ في نهار واحد.","كان نهارك ما مشاش كيما حبيت، باقي عندك بكرا.","السؤال «شنوّة يشبهني؟» يستاهل وقت قبل ما تلقى الجواب.","الراحة جزء من القراية، موش عكسها.","ما يلزمش تعرف الكل توّا. يكفي تعرف الخطوة اللي بعدها.","تبدّل الاختصاص ما يمحيش اللي تعلّمتو قبل.","المجهود اللي عملتو ما يضيعش، حتى كان الطريق تبدّل.","تنجم تسأل، تقارن، وتعاود تفكّر. هذا كلّو جزء من الاختيار.","مقارنة روحك بالناس ما تعنيش إنو لازم تمشي في نفس الطريق.","ربع ساعة بتركيز تنجم تبدا بيها وتشوف.","مرات الفضول يوريك الطريق قبل ما تكون عندك خطة.","اشرب ماء وفوّق شوية، وبعد كمّل كان تحب.","كل قرار، حتى كان تبدّل بعد، يعلّمك حاجة على روحك.","تنجم تكتب سؤال واحد على ورقة وتبدا منّو.","الوقت اللي تاخذو باش تختار مليح، موش وقت ضايع.","ساعات تبدا قبل ما تحس بالحماس، والحماس يلحقك بعد."];
let bag=[],last=-1;
function nextMsg(){if(!bag.length){bag=MSG.map((_,i)=>i).sort(()=>Math.random()-.5);if(bag[bag.length-1]===last)bag.unshift(bag.pop())}last=bag.pop();$("#r3m").textContent=MSG[last]}
/* ---- Respiration ---- */
const B={t:0,iv:null,ph:"",na:matchMedia("(prefers-reduced-motion:reduce)").matches},orb=$("#r3o"),lab=$("#r3l"),st=$("#r3s"),b1=$("#r3b1"),b2=$("#r3b2"),b3=$("#r3b3");$("#r3na").checked=B.na;
function ui(){const c=B.t%10,ins=c<4,ph=ins?"Inspire":"Expire",t=ph+" · "+Math.ceil(ins?4-c:10-c)+" s";if(lab.textContent!=t)lab.textContent=t;if(B.ph!=ph){B.ph=ph;st.textContent=ph}orb.style.transform=B.na?"":"scale("+(ins?1+.35*c/4:1.35-.35*(c-4)/6)+")"}
function bStop(){clearInterval(B.iv);B.iv=null;B.t=0;B.ph="";orb.style.transform="";lab.textContent="Prêt";st.textContent="";b1.disabled=false;b2.disabled=true;b3.disabled=true}
b1.onclick=()=>{if(B.iv)return;B.iv=setInterval(()=>{B.t+=.1;ui()},100);ui();b1.disabled=true;b2.disabled=false;b3.disabled=false;b2.focus()};
b2.onclick=()=>{clearInterval(B.iv);B.iv=null;b1.disabled=false;b2.disabled=true;b1.focus()};
b3.onclick=()=>{bStop();b1.focus()};
$("#r3na").onchange=e=>{B.na=e.target.checked;orb.style.transform="";if(B.iv)ui()};
/* ---- Journal : valeur gardée uniquement dans le champ, effacée à la fermeture de la page ---- */
const ta=$("#r3ta");$("#r3cl").onclick=()=>{ta.value="";ta.focus()};addEventListener("pagehide",()=>{ta.value=""});
ta.addEventListener("focus",()=>setTimeout(()=>ta.scrollIntoView({block:"center"}),250));
/* ---- Navigation interne ---- */
function show(v){V.forEach(e=>e.hidden=e.dataset.v!=v);back.hidden=v=="home";if(v!="breath")bStop();if(v=="msg"&&!$("#r3m").textContent)nextMsg();const h=$('[data-v="'+v+'"] .r3t');setTimeout(()=>{try{h.focus({preventScroll:true})}catch(e){}},30)}
root.addEventListener("click",e=>{const g=e.target.closest("[data-r3go]");if(g)show(g.dataset.r3go)});
back.onclick=()=>show("home");$("#r3nx").onclick=nextMsg;
function close(){root.hidden=true;fb?.setAttribute("aria-expanded","false")}
$("#r3go").onclick=()=>{close();location.hash="#reviser";setTimeout(()=>document.querySelector('.subs[data-for="rev"] button[data-p="plan"]')?.click(),80)};
/* ---- Ouverture / fermeture (le bouton flottant et ✕ sont gérés par le script global du site) ---- */
new MutationObserver(()=>{if(root.hidden){bStop();const a=document.activeElement;if(!a||a===document.body||root.contains(a))try{fb.focus()}catch(e){}}else{show("home");fit()}}).observe(root,{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!root.hidden)close()});
root.addEventListener("keydown",e=>{if(e.key!="Tab"||innerWidth>700)return;const f=[...root.querySelectorAll("button,textarea,input")].filter(x=>!x.disabled&&x.offsetParent&&!x.closest("[hidden]")),i=f.indexOf(document.activeElement);if(!f.length)return;if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i==-1||i==f.length-1)){e.preventDefault();f[0].focus()}});
const vv=window.visualViewport;function fit(){if(vv&&innerWidth<=700){root.style.setProperty("--vvh",vv.height+"px");root.style.setProperty("--vvt",vv.offsetTop+"px")}else{root.style.removeProperty("--vvh");root.style.removeProperty("--vvt")}}
vv?.addEventListener("resize",fit);vv?.addEventListener("scroll",fit);addEventListener("resize",fit);
}
