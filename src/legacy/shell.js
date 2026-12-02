/* Splash, entry stagger and the Rou7i floating panel toggle, ported from the production app. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
export function initShell(){
(()=>{const sp=$("#splash");let seen=false;try{seen=sessionStorage.getItem("cr_splash")}catch{}if(matchMedia("(prefers-reduced-motion: reduce)").matches||seen){sp.remove();return}try{sessionStorage.setItem("cr_splash","1")}catch{}document.body.style.setProperty("--b","1.5s");$("#splash img").src="/logo.png";sp.addEventListener("animationend",e=>{if(e.target===sp)sp.remove()});setTimeout(()=>{sp.remove();document.body.style.removeProperty("--b")},3500)})();
$$("main>section").forEach(sec=>[...sec.children].forEach((c,i)=>c.style.setProperty("--i",Math.min(i,8))));$$(".sp").forEach(sp=>[...sp.children].forEach((c,i)=>c.style.setProperty("--i",Math.min(i,8))));
const open=id=>{["c1","c2"].forEach(c=>$("#"+c).hidden=c!==id);$("#fb1").setAttribute("aria-expanded",id==="c1");$("#fb2").setAttribute("aria-expanded",id==="c2")};
$("#fb2").onclick=()=>open($("#c2").hidden?"c2":"");
$$("#c2 [data-close]").forEach(b=>b.onclick=()=>open(""));
}
/* Scroll-in reveal for Accueil (.hv), À propos (.av) and Communauté (.cv), from home-js / ap-js / cm-js. */
export function initReveal(){
if(matchMedia("(prefers-reduced-motion:reduce)").matches||!("IntersectionObserver"in window))return;
[["#accueil",".hv","hm-js",.12],["#apropos .ap",".av","js",.1],["#communaute .cm",".cv","js",.1]].forEach(([root,sel,cls,th])=>{const R=$(root);if(!R)return;R.classList.add(cls);const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:th});R.querySelectorAll(sel).forEach(e=>io.observe(e))});
}
