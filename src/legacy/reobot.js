/* REOBOT v2, ported verbatim. Knowledge base comes from window.REO_KB (Supabase table reobot_kb, bundled fallback). */

/* REOBOT v2 */
import { pageIdForPath } from "../lib/routes"
export function initReobot(){
const $=(s,r=document)=>r.querySelector(s),H=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const CFG={endpoint:import.meta.env.VITE_REOBOT_ENDPOINT||"",docEndpoint:import.meta.env.VITE_REOBOT_DOC_ENDPOINT||""}; /* endpoint = URL du proxy serveur (voir reobot-proxy.js). Vide = mode local */
const KEY="reobot.convs.v1",MAX=30;
const ROUTES={fil:["#univ","","Universités & Anciens Avis"],proc:["#reo","proc","Procédure"],guide:["#reo","guide","Guide A à Z"],rev:["#reviser","home","Réviser"],univ:["#univ","","Universités & Anciens Avis"],filieres:["/filieres","","Filières & Épreuves"]};
const CATS=[["🧭","Comprendre la Réo","Explique-moi les étapes de la réorientation."],["🎓","Explorer les filières","Aide-moi à découvrir les filières disponibles."],["📝","Comprendre les épreuves","Quelles matières dois-je préparer pour cette filière ?"],["📄","Décrypter un document","Un communiqué difficile à comprendre ? Ajoute ton document pour en extraire les informations importantes."],["🗓️","Organiser mes révisions","Aide-moi à préparer un programme de révision."]];
const SUG={proc:["Quelles sont les dates à vérifier ?","Où trouver le communiqué officiel ?"],fil:["Quelles épreuves pour cette filière ?","Où voir les anciens avis des universités ?"],rev:["Fais-moi un planning de révision","C'est quoi la méthode Pomodoro ?"],def:["Explique-moi la procédure","Comment choisir une filière ?"]};
const AV='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6B1D3A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 4v3M20.5 5.5h-3"/></svg>';
const WELCOME="أهلاً بيك! أنا REOBOT، مساعدك في رحلة réorientation. اسألني على أي حاجة تخصّ réو، ونحاولو نفهموها مع بعضنا خطوة بخطوة.";
const UNSURE="ما عنديش معلومة مؤكدة على النقطة هاذي حالياً. الأفضل نتثبتوا من البلاغ الرسمي قبل ما نعطيوك إجابة نهائية.";
const root=$("#c1");if(!root)return;
root.innerHTML=`<div class="rh"><span class="rb-av">${AV}</span><div><h3>REOBOT</h3><small>Ton copilote de réorientation.</small></div><span class="sp"></span><button id="rH" type="button">Historique</button><button id="rN" type="button">Nouveau</button><button type="button" data-close="c1" aria-label="Fermer">✕</button></div>
<div class="hist" id="rHist" hidden></div><div class="rbody" id="rBody" aria-live="polite"></div>
<div class="mode" id="rMode"></div>
<form id="rF"><input id="rI" placeholder="Écris en français ou en tounsi..." aria-label="Ta question" autocomplete="off"><button aria-label="Envoyer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form>`;
const body=$("#rBody"),inp=$("#rI"),btn=$("#rF button");
let convs=[];try{convs=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){}
let cur=null,busy=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(convs.slice(0,MAX)))}catch(e){}};
$("#rMode").textContent=CFG.endpoint?"Réponses générées par IA via serveur. Vérifie toujours les infos importantes sur mes.tn.":"Mode hors ligne : réponses limitées à une base locale (pas de modèle IA connecté). Historique enregistré sur cet appareil uniquement.";
/* rendu markdown sûr */
function md(t){const L=String(t).split("\n");let h="",lt=null,tb=[];const cl=()=>{if(lt){h+=`</${lt}>`;lt=null}};
const tbl=()=>{if(tb.length){const r=tb.filter(x=>!/^\|?\s*:?-+/.test(x)).map(x=>x.replace(/^\||\|$/g,"").split("|").map(c=>inl(c.trim())));h+='<div class="tw"><table><tr>'+r[0].map(c=>`<th>${c}</th>`).join("")+"</tr>"+r.slice(1).map(x=>"<tr>"+x.map(c=>`<td>${c}</td>`).join("")+"</tr>").join("")+"</table></div>";tb=[]}};
for(const raw of L){const x=raw.trim();if(x.startsWith("|")){cl();tb.push(x);continue}tbl();if(!x){cl();continue}let m;
if(m=x.match(/^#{1,4}\s+(.*)/)){cl();h+=`<h4>${inl(m[1])}</h4>`}else if(m=x.match(/^[-*•]\s+(.*)/)){if(lt!="ul"){cl();h+="<ul>";lt="ul"}h+=`<li>${inl(m[1])}</li>`}else if(m=x.match(/^\d+[.)]\s+(.*)/)){if(lt!="ol"){cl();h+="<ol>";lt="ol"}h+=`<li>${inl(m[1])}</li>`}else{cl();h+=`<p>${inl(x)}</p>`}}
cl();tbl();return h}
function inl(s){return H(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/(^|\s)(https?:\/\/[^\s<)]+)/g,'$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')}
const dir=t=>/[\u0600-\u06FF]/.test(t)?"rtl":"auto";
function links(txt){const k=[],t=txt.toLowerCase();if(/fili[èe]re|[ée]preuve|m[ée]decine|informatique|ihec|tbs|فيلار|مادة/.test(t))k.push("filieres");if(/proc[ée]dure|inscri|dossier|date|frais|[ée]tape|session/.test(t))k.push("proc");if(/guide|a [àa] z|comprendre/.test(t))k.push("guide");if(/r[ée]vis|planning|exercice|pomodoro/.test(t))k.push("rev");if(/universit|fac\b|avis|iset/.test(t))k.push("univ");return k.slice(0,2)}
function sugg(k){return SUG[k[0]=="filieres"?"fil":k[0]]||SUG.def}
function render(){if(D){renderDoc();return}body.innerHTML="";if(!cur||!cur.m.length){body.innerHTML=`<div class="hero"><h2>Comment je peux t'aider aujourd'hui ?</h2><p>Pose ta question ou choisis un sujet pour commencer.</p></div><div class="cats">${CATS.map((c,i)=>c[1]=="Décrypter un document"?"":`<button type="button" class="cat" data-c="${i}"><i>${c[0]}</i><div><b>${c[1]}</b><span>${c[2]}</span></div></button>`).join("")}</div><p style="margin:1rem 0 0;font-size:.82rem;color:var(--h-mut,#6E5560)" dir="rtl">${WELCOME}</p>`;return}
cur.m.forEach((m,i)=>body.append(bubble(m,i===cur.m.length-1)));body.scrollTop=1e6}
function bubble(m,last){const d=document.createElement("div");d.className="m "+(m.r=="u"?"u":m.err?"err":"b");
if(m.r=="u"){d.innerHTML=`<div class="bub" dir="${dir(m.t)}">${H(m.t)}</div>`;return d}
const lk=(m.l||[]).map(k=>`<a class="lk" href="${ROUTES[k][0]}" data-nav="${k}">${ROUTES[k][2]} →</a>`).join(" ");
d.innerHTML=`<div style="max-width:92%"><div class="bub" dir="${dir(m.t)}">${m.err?H(m.t):md(m.t)}${m.s?`<div class="src">${H(m.s)}</div>`:""}${lk?`<div class="acts">${lk}</div>`:""}</div><div class="acts">${m.err?'<button type="button" data-a="retry">Réessayer</button>':'<button type="button" data-a="copy">Copier</button>'}</div>${last&&!m.err&&m.q?`<div class="chips">${m.q.map(q=>`<button type="button" data-q="${H(q)}">${H(q)}</button>`).join("")}</div>`:""}</div>`;return d}
function typing(){const d=document.createElement("div");d.className="m b";d.id="rTy";d.innerHTML='<div class="bub"><span class="dots"><i></i><i></i><i></i></span></div>';body.append(d);body.scrollTop=1e6}
const XKB=[[/universit|anciens avis/i,"Les universités et les anciens avis des étudiants sont dans la section Universités & Anciens Avis du site. Chaque fac publie ses propres conditions : vérifie sur son site officiel ou mes.tn."],[/r[ée]vision|planning/i,"Pour organiser tes révisions : 1) liste les matières de ta filière, 2) répartis-les sur les semaines restantes, 3) alterne cours et exercices, 4) garde 1 jour de marge par semaine. Utilise Réviser > Mon Planning. (Aucune garantie de résultat, juste une méthode.)"],[/communiqu[ée]|document|pdf/i,"Les communiqués officiels sont publiés sur mes.tn et sur les sites des universités (voir Universités & Anciens Avis). Je ne peux pas lire ni expliquer un document : consulte-le directement."],[/[ée]tape|r[ée]orientation|r[ée]o\b/i,"Le principe : le ministère publie les règles (circulaire), puis chaque université ou la DGET annonce son concours (inscription, dossier, épreuves, résultats). Le site propose un calendrier prévisionnel, non confirmé officiellement, dans La Réo > Procédure ; seules les dates des communiqués officiels font foi."]];
/* ===== Tounsi / français / arabizi : normalisation, intentions, petites discussions ===== */
const nrm=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[\u060c\u061b\u061f]/g," ").replace(/(.)\1{2,}/g,"$1$1").replace(/['’\-]/g," ").replace(/\.(?![a-z])/g," ").replace(/[^a-z0-9\u0600-\u06ff.\s]/g," ").replace(/\s+/g," ").trim();
const GX=(lat,ar,kw)=>[new RegExp("(?:^|\\s)(?:"+lat+")(?=\\s|$)"+(ar?"|"+ar:"")),kw];
/* mots tounsi / arabizi / arabes -> mots-clés français que la base locale comprend */
const EXP=[
GX("(?:fl|fo?ul)[ou]+s+|taman|thaman|tarif|prix|frais|dt|dinars?|payer|paiement|n(?:kh|5|7)all?[ae]s+|khlas|5las|ma5lous|makhlous","فلوس|معلوم|معاليم|دينار|ثمن|نخلص|خلاص","frais prix dt payer"),
GX("w[ae]?[9q]t(?:ec?h|ach|eh)?|[ie]mta|quand|dates?|calendrier|deadline|tari[k5]h|ta2rikh","وقتاش|امتى|متى|تاريخ|اجال","date quand calendrier"),
GX("procedure|inscription|inscrire|inscris|n?[st]?sajj?el|n?sajl|tasjil|dossier|demande|etapes?|marhala|marahel|kh?otwa|5otwa|kh?otowet|5otowet","تسجيل|نسجل|ملف|خطوات|خطوة|مرحلة|مراحل|اجراءات","procédure inscription dossier étape"),
GX("re+o|reorientation|orientation|nbadd?el|nbadl|tbadd?el|nbadlou|taw[9g]ih|tawjih|concours","توجيه|نبدل|تبديل|كونكور","réorientation étape"),
GX("imtih[ae]ns?|imtihenet|devoirs?|mati[eè]res?|mawad|madda|ma[9q]es|ma[9q]is|epreuves?|exams?|examens?|programme","امتحان|امتحانات|مادة|مواد|ماتيار|ديفوار","épreuve programme"),
GX("revisions?|reviser|revise|nrevis[iy]|nraj[ae]+[3a]?|nraji3|n9ra|nkra|n(?:e|o)?dros|planning|exercices?|tamr?[iu]ne?|tmarin|methode","مراجعه|مراجعة|نراجع|تمرين|تمارين|نقرا|ندرس|بلانينغ","révision planning"),
GX("filieres?|fili|fil|t(?:a|e)?(?:kh|5|7)a?ss?[oe]s+|specialites?|ch[oa]+ba|sho3ba|ihec|tbs|medecine|med|info|informatique|ingenieur|gestion|droit|pharmacie|dentaire","تخصص|شعبه|شعبة|فيلار|فيليار|طب|هندسه|هندسة","filière"),
GX("facs?|facultes?|universites?|jem3a|jem3et|koul?leya|avis|anciens?","جامعه|جامعة|كليه|كلية|راي|اراء|ارا","université avis"),
GX("communiques?|balagh|bela8|bla8|pdf|documents?|wath?ika|wtheka","بلاغ|وثيقه|وثيقة|وثايق","communiqué document pdf"),
GX("session|dawr[ae]t?","دوره|دورة","session"),
GX("unifie|unifi|mouwahad|mwa7ed","موحد","unifié")
];
function expand(v){const n=nrm(v),e=EXP.filter(x=>x[0].test(n)).map(x=>x[1]);return{n,hit:e.length>0,q:v+" "+e.join(" ")}}
/* langue de réponse : français si le message est clairement en français, sinon tounsi */
const FRH=/(?:^|\s)(?:bonjour|bonsoir|bjr|bsr|merci|ca va|comment|hello|hi+|hey+|bye+|au revoir|oui|non|d accord|parfait|super|qui es tu|tu es|tu fais|help|aide moi|thanks?|thank|cest|c est|le|la|les|un|une|des|du|de|est|que|quoi|pourquoi|quel|quelle|je|tu|il|pour|avec|sur|dans|mon|ma|mes|ce|cette|peux|peut|veux|puis|combien)(?=\s|$)|[éèàçù]/;
const ARH=/[\u0600-\u06ff]|(?:^|\s)(?:ahla+n?|a?3?slema+|marh?ba+|mar7ba|labe?s+|beh[iy]+|barcha|yaser|chou?kra?n+|chn\w+|enti|inti|nti|bslema|mrigel|sbe7|sba7|salam|msa|slm|kifech|3awenni|t3awenni|tnaj?e?m|el|w|ya|ta3|mta3|chkoun)(?=\s|$)/;
const isFr=n=>FRH.test(n)&&!ARH.test(n);
const GR=/^(?:sa+lu+t+|slt|sala+m|sle+m|slm|ahla+n?|ahle+n|ahli+n|marh?ba+|marhaba|mar7ba|bonjour|bonsoir|bjr|bsr|hello|hllo|helo|hi+|hey+|hola|coucou|cc|yo+|a?3?sle+ma+|asslema|assalam|sbe7|sba7|sbah|msa|اهلا|اهلين|سلام|السلام|مرحبا|صباح|مساء|عسلامه|عسلامة)$/;
const ACK=/^(?:ok+|okay|oki|okey|d|accord|daccord|dac+|behi+|bahi+|beh|behy|barcha|yaser|yasser|mrigel|mriguel|top|parfait|super|nice|cool|waw+|wow+|bravo|tamem|tmam|mzyan|yezzi|ماشي|باهي|برشا|ياسر|تمام|اوكي|مليح|ممتاز|oui|ouais|eyh|ey|iyeh|ih|yes|non|nn|la|mdr|lol|haha+|hh+|xd|ههه+)$/;
const FILL=new Set("el al l w wa ya sahla wsahla bik bikom alaykom 3alaykom aleykom 3likom alikom 5ir khir kheir el5ir elkhir rahmet rahmat allah reobot bot reo ami sahbi sahby 5ouya khouya frere cher tout le monde tous tawa taw bark barka الله بيك بيكم عليكم و سهلا الخير خير".split(" "));
const HOW=/(?:^|\s)(?:l[ae]b[ae]s+|ca va|cava|cv|comment (?:ca va|vas tu|allez vous)|kifech (?:enti|nti|inti)|kif (?:halek|enti)|kifek|kifak|chn\w*\s?(?:a?7|a?h)?welek|(?:a7|ah|7)welek)(?=\s|$)|لاباس|لباس|احوالك|كيف حالك|كيفاش حالك/;
const THX=/(?:^|\s)(?:merci+|mrc|mersi+|thanks?|thx|thank you|chou?kra?n+e?|shukran|shokran|barak\w*|ya3?tik\w*|yaatik\w*|3aychek|aychek|3ayshek)(?=\s|$)|شكرا|يعطيك|مشكور|بارك/;
const BYE=/(?:^|\s)(?:bye+|au revoir|aurevoir|bslema|besslema|bessalama|bsalama|bsalem|ciao|a bientot|abientot|a plus|a demain|nchoufek|ntla9aw)(?=\s|$)|بالسلامه|بالسلامة|الى اللقاء|باي/;
const WHO=/(?:^|\s)(?:(?:chkoun|chkon|shkoun|chkoune)\s+(?:enti|inti|nti|ent)|chn\w*\s+(?:enti|inti|nti|reobot)|qui es tu|tu es qui|tes qui|tu es quoi|who are you|c est quoi (?:reo ?bot|ca)|reo ?bot c est quoi|tu fais quoi|tu peux faire quoi|what can you do|t3awenni|ta3awenni|3awenni|3awnni|aide moi|aidez moi|help|sa3edni|sa3dni|(?:chn\w*\s+)?tnaj?e?m\s+t(?:a3mel|3awenni|3awnni|sa3edni|sa3dni))(?=\s|$)|شكون انت|شنوة انت|عاوني|ساعدني|تنجم/;
const ST_AR={g:"أهلاً بيك! 👋",how:"لاباس الحمدلله، وإنت؟",th:"العفو! 😊",by:"بالسلامة، وبالتوفيق في réo 🍀",ok:"باهي 👍",who:"أنا REOBOT، مساعدك في رحلة réorientation 🤖.",cta:"نجّم نعاونك في: الإجراءات، الفيلار والامتحانات، frais والتواريخ، والمراجعة. شنوة تحب تعرف؟"};
const ST_FR={g:"Salut ! 👋",how:"Ça va très bien, merci ! Et toi ?",th:"Avec plaisir ! 😊",by:"À bientôt, bon courage pour la réo ! 🍀",ok:"D'accord 👍",who:"Je suis REOBOT, ton copilote pour la réorientation 🤖.",cta:"Je peux t'aider sur : la procédure, les filières et épreuves, les frais et dates, et les révisions. Que veux-tu savoir ?"};
const OFFT_AR="ما فهمتش سؤالك مليح، ولا هو خارج اختصاصي 😅 أنا REOBOT نجاوب برك على الحاجات المتعلقة بréorientation: الإجراءات، الفيلار، الامتحانات، frais، التواريخ والمراجعة.\n\nجرّب مثلاً: «شنوة هي الإجراءات؟» ولا «wa9tech el concours ?»";
const OFFT_FR="Je n'ai pas bien compris, ou la question sort de mon domaine 😅 Je réponds uniquement sur la réorientation : procédure, filières, épreuves, frais, dates et révisions.\n\nEssaie par exemple : « Quelles sont les étapes ? » ou « Combien coûtent les frais ? »";
const offT=v=>isFr(nrm(v))?OFFT_FR:OFFT_AR;
/* petites discussions (salut, ça va, merci, au revoir, c'est qui...) : réponse immédiate, sans serveur */
function chat(v){const X=expand(v),n=X.n,t=n.split(" ").filter(Boolean);
if(!t.length||t.length>8||X.hit)return null;
if([...(window.REO_KB||[]),...XKB].some(x=>x[0].test(X.q)))return null;
const hasG=t.some(w=>GR.test(w)),rest=t.filter(w=>!GR.test(w)&&!FILL.has(w)&&!ACK.test(w)),
f={how:HOW.test(n),th:THX.test(n),by:BYE.test(n),who:WHO.test(n)},
other=f.how||f.th||f.by||f.who,
gr=hasG&&(rest.length<=1||other),
ack=!hasG&&!other&&t.length<=5&&t.some(w=>ACK.test(w))&&t.every(w=>ACK.test(w)||FILL.has(w));
if(!(gr||ack||other))return null;
if(other&&!f.who&&t.length>6)return null;
const S=isFr(n)?ST_FR:ST_AR,p=[];
if(gr)p.push(S.g);if(f.how)p.push(S.how);if(f.th)p.push(S.th);if(f.by)p.push(S.by);if(ack)p.push(S.ok);if(f.who)p.push(S.who);
const end=f.by&&!gr&&!f.how&&!f.th&&!f.who;
return{t:p.join(" ")+(end?"":"\n\n"+S.cta),s:"",nl:1}}
/* Réponses locales enrichies (src/features/reobot/retrieve.ts) : filières 2026, FAQ et chapitres du guide. Aucune IA, aucun serveur. */
function local(v){const R=window.REO_LOCAL,fh=R&&R.filiere(v);if(fh)return fh;
const raw=(window.REO_KB||[]).find(x=>!/programme/.test(x[0].source)&&x[0].test(v));if(raw)return{t:raw[1],s:"Base locale de Choufli Réo (à vérifier sur mes.tn)."};
const gh=R&&R.guide(v);if(gh&&gh.score>=4.3)return gh;
const X=expand(v),kb=[...(window.REO_KB||[]).filter(x=>!/programme/.test(x[0].source)),...XKB,...(window.REO_KB||[]).filter(x=>/programme/.test(x[0].source))],k=kb.find(x=>x[0].test(X.q));
if(k)return{t:k[1],s:"Base locale de Choufli Réo (à vérifier sur mes.tn)."};
if(gh)return gh;
if(X.hit)return{t:UNSURE+"\n\nTu peux reformuler, ou consulter les pages du site ci-dessous."};
return{t:offT(v),nl:1}}
async function ask(){const msgs=cur.m.filter(x=>!x.err).slice(-12).map(x=>({role:x.r=="u"?"user":"assistant",content:x.t}));
const sm=chat(msgs[msgs.length-1].content);if(sm){await new Promise(r=>setTimeout(r,350));return sm}
if(!CFG.endpoint){await new Promise(r=>setTimeout(r,450));const q=msgs[msgs.length-1].content;return local(q)}
const c=new AbortController(),to=setTimeout(()=>c.abort(),30000);
try{const r=await fetch(CFG.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:msgs,page:pageIdForPath(location.pathname)}),signal:c.signal});
if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json();if(!j.reply)throw new Error("vide");return{t:j.reply,s:j.source||""}}finally{clearTimeout(to)}}
async function run(){busy=true;btn.disabled=true;render();typing();let r;
try{r=await ask();const k=r.nl?[]:r.l||links(cur.m[cur.m.length-1].t+" "+r.t);cur.m.push({r:"b",t:r.t,s:r.s,l:k,q:sugg(k)})}
catch(e){cur.m.push({r:"b",err:1,t:"Connexion impossible pour le moment. Vérifie ta connexion puis réessaie."})}
busy=false;btn.disabled=false;save();render()}
function send(t){t=t.trim();if(!t||busy)return;if(D){if(D.step=="result")askDoc(t);return}if(!cur||!convs.includes(cur)){cur={id:Date.now(),t:t.slice(0,48),m:[]};convs.unshift(cur)}cur.m.push({r:"u",t});inp.value="";run()}
$("#rF").onsubmit=e=>{e.preventDefault();send(inp.value)};
body.onclick=e=>{const c=e.target.closest(".cat"),q=e.target.closest("[data-q]"),a=e.target.closest("[data-a]"),n=e.target.closest("[data-nav]");
if(c){CATS[c.dataset.c][1]=="Décrypter un document"?openDoc():send(CATS[c.dataset.c][2])}else if(q)send(q.dataset.q);
else if(a&&a.dataset.a=="copy"){const t=cur.m[[...body.children].indexOf(a.closest(".m"))]?.t||"";navigator.clipboard?.writeText(t).then(()=>{a.textContent="Copié ✓"},()=>{a.textContent="Copie impossible"})}
else if(a&&a.dataset.a=="retry"&&!busy){cur.m=cur.m.filter(x=>!x.err);run()}
else if(n){e.preventDefault();const R=ROUTES[n.dataset.nav];window.CR_go&&window.CR_go(n.dataset.nav);root.hidden=true;$("#fb1")?.setAttribute("aria-expanded","false")}};
$("#rN").onclick=()=>{D=null;cur=null;$("#rHist").hidden=true;render()};
$("#rH").onclick=()=>{const h=$("#rHist");h.hidden=!h.hidden;h.innerHTML=convs.length?convs.map((c,i)=>`<button type="button" data-i="${i}">${H(c.t)}</button>`).join("")+'<button type="button" data-clear="1" style="color:#b3261e">Effacer l\'historique</button>':'<p style="color:var(--h-mut)">Aucune conversation enregistrée.</p>'};
$("#rHist").onclick=e=>{D=null;const b=e.target.closest("button");if(!b)return;if(b.dataset.clear){convs=[];cur=null;save()}else cur=convs[b.dataset.i];$("#rHist").hidden=true;render()};
/* ===== Ouverture/fermeture robustes (indépendantes du script principal) ===== */
const openBot=()=>{root.hidden=false;const c2=$("#c2");if(c2)c2.hidden=true;$("#fb1")?.setAttribute("aria-expanded","true");$("#fb2")?.setAttribute("aria-expanded","false");setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},60)};
const closeBot=()=>{root.hidden=true;const f=$("#fb1");f?.setAttribute("aria-expanded","false");try{f?.focus()}catch(e){}};
window.REOBOT={open:openBot,close:closeBot};
document.addEventListener("click",e=>{const f=e.target.closest("#fb1,[data-bot]");if(f){e.preventDefault();e.stopPropagation();f.id=="fb1"&&!root.hidden?closeBot():openBot();return}if(e.target.closest("#c1 [data-close]")){e.stopPropagation();closeBot()}},true);
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!root.hidden)closeBot()});
/* ===== Décrypter un document : actif uniquement si REOBOT_CONFIG.docEndpoint est défini ===== */
const DOC=CFG.docEndpoint||"",OKT={"application/pdf":"PDF","image/png":"Image PNG","image/jpeg":"Image JPEG","image/webp":"Image WebP"},MAXB=10*1048576;
const SEC=[["summary","Résumé général"],["dates","Dates importantes"],["conditions","Conditions et critères"],["documents","Documents demandés"],["steps","Étapes à suivre"],["checks","Points à vérifier"],["unclear","Passages ambigus ou illisibles"]];
const ST={explicit:"Écrit dans le document",interpretation:"Interprétation de REOBOT",unclear:"Ambigu ou illisible"};
let D=null;
const sz=b=>b<1048576?Math.max(1,Math.round(b/1024))+" Ko":(b/1048576).toFixed(1)+" Mo";
function openDoc(){D={step:"pick",qa:[]};inp.placeholder="Écris en français ou en tounsi...";render()}
function closeDoc(){D=null;inp.placeholder="Écris en français ou en tounsi...";render()}
function renderDoc(){const top='<button type="button" class="dback" data-d="back">← Retour</button><h4 style="margin:.6rem 0 .2rem">Décrypter un document</h4>';let h=top;
if(!DOC){h+='<div class="dnote"><b>Fonctionnalité en préparation.</b><p>Un communiqué difficile à comprendre ? Ajoute ton document pour en extraire les informations importantes.</p><p>Aucun service d\'analyse n\'est connecté pour le moment : il n\'est donc pas possible d\'ajouter un document. Rien n\'est envoyé ni analysé.</p></div><p style="font-size:.85rem">En attendant, copie un passage dans le chat pour une explication, ou consulte le communiqué sur mes.tn.</p>'}
else if(D.step=="pick"||D.step=="error"){h+=`<p style="font-size:.9rem">Un communiqué difficile à comprendre ? Ajoute ton document pour en extraire les informations importantes.</p>${D.err?`<div class="dnote err">${H(D.err)}</div>`:""}<label class="dpick"><input type="file" id="dF" accept="application/pdf,image/png,image/jpeg,image/webp"><span>Choisir un PDF ou une image</span><small>PDF, PNG, JPEG ou WebP · 10 Mo max</small></label>`}
else if(D.step=="consent"){h+=`<div class="dnote"><b>${H(D.file.name)}</b><br>${OKT[D.file.type]} · ${sz(D.file.size)}</div><p style="font-size:.9rem">Pour l'analyser, REOBOT doit envoyer ce fichier à un <b>service externe d'analyse</b>. Choufli Réo ne le conserve pas ; le service applique ses propres règles. Évite les documents contenant des données personnelles sensibles (CIN, adresse, etc.). <b>Sans ton accord, rien n'est envoyé.</b></p><div class="acts"><button type="button" class="lk" data-d="ok">J'accepte l'envoi</button><button type="button" data-d="cancel">Annuler</button></div>`}
else if(D.step=="busy"){h+=`<div class="dnote"><b>${H(D.file.name)}</b><br>Analyse en cours… <span class="dots"><i></i><i></i><i></i></span></div>`}
else if(D.step=="result"){h+=`<div class="dnote"><b>${H(D.file.name)}</b> · ${OKT[D.file.type]}<br><small>Analyse automatique, non officielle. Vérifie sur le document original et mes.tn.</small></div>`+SEC.map(([k,l])=>{const a=D.res[k]||[];return`<h4>${l}</h4>`+(a.length?a.map(i=>`<div class="ditem"><p>${H(i.text)}</p>${i.quote?`<blockquote>« ${H(i.quote)} »</blockquote>`:""}<span class="st ${H(i.status)}">${ST[i.status]}</span></div>`).join(""):'<p style="color:var(--h-mut,#6E5560);font-size:.85rem">Rien d\'identifié dans le document.</p>')}).join("")+D.qa.map(x=>`<div class="m u"><div class="bub">${H(x.q)}</div></div><div class="m ${x.err?"err":"b"}"><div class="bub">${x.err?H(x.a):md(x.a)}</div></div>`).join("")+'<div class="acts" style="margin-top:.8rem"><button type="button" data-d="back">Fermer le document</button></div><p style="font-size:.8rem;color:var(--h-mut,#6E5560)">Pose une question sur ce document dans la zone de saisie.</p>'}
body.innerHTML=h;body.scrollTop=D&&D.step=="result"&&D.qa.length?1e6:0}
async function post(fd,json){const c=new AbortController(),to=setTimeout(()=>c.abort(),60000);try{const r=await fetch(DOC,{method:"POST",headers:json?{"Content-Type":"application/json"}:{},body:json?JSON.stringify(json):fd,signal:c.signal});if(!r.ok)throw new Error("HTTP "+r.status);return await r.json()}finally{clearTimeout(to)}}
async function analyse(){D.step="busy";renderDoc();try{const fd=new FormData();fd.append("file",D.file);const j=await post(fd);const s=j&&j.sections;if(!s||typeof s!="object")throw new Error("format");D.res={};for(const[k]of SEC)D.res[k]=(Array.isArray(s[k])?s[k]:[]).filter(i=>i&&typeof i.text=="string").map(i=>({text:i.text,quote:typeof i.quote=="string"?i.quote:"",status:ST[i.status]?i.status:"interpretation"}));D.step="result";inp.placeholder="Pose une question sur ce document..."}catch(e){D.step="error";D.err="L'analyse a échoué (service indisponible ou réponse invalide). Aucun résultat n'est affiché. Tu peux réessayer."}renderDoc()}
async function askDoc(q){D.qa.push({q,a:"…"});const x=D.qa[D.qa.length-1];busy=true;btn.disabled=true;inp.value="";renderDoc();try{const j=await post(null,{action:"ask",question:q,analysis:D.res,history:D.qa.slice(0,-1).map(y=>({q:y.q,a:y.a}))});if(!j||!j.reply)throw new Error("vide");x.a=j.reply}catch(e){x.err=1;x.a="Impossible de répondre pour le moment. Réessaie."}busy=false;btn.disabled=false;renderDoc()}
body.addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(!b||!D)return;const a=b.dataset.d;if(a=="back"||a=="cancel")closeDoc();else if(a=="ok"&&D.step=="consent")analyse()});
body.addEventListener("change",e=>{if(e.target.id!="dF"||!D)return;const f=e.target.files[0];if(!f)return;if(!OKT[f.type]){D.step="error";D.err="Format non pris en charge. Choisis un PDF, PNG, JPEG ou WebP.";}else if(f.size>MAXB){D.step="error";D.err="Fichier trop volumineux (10 Mo max).";}else{D.file=f;D.step="consent";D.err=""}renderDoc()});
render()}
