/* Visual effects (3D background, confetti, cursor, tilt), ported from the production design.js. */
/* Choufli Reo – design.js : animations, fond 3D, effets (aucun contenu)
   Nécessite three.js r128 (voir index.html) et les éléments #gl #cfx #cur #sp */
export function initEffects(T){
const $=s=>document.querySelector(s),RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
let PG="accueil";
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);setTimeout(()=>{x.target.classList.remove("rv","in");x.target.style.removeProperty("--d")},1500)}}),{threshold:.08});
function reveal(root){(root||document).querySelectorAll(".card,.tile,.fcw,h2,.chip").forEach((e,i)=>{e.classList.add("rv");e.style.setProperty("--d",Math.min(i,14)*55+"ms");io.observe(e)})}
function page(name,root){PG=name||"accueil";root=root||$("main");root.classList.remove("pg");void root.offsetWidth;root.classList.add("pg");reveal(root)}
function typewriter(e,P){if(RM){e.textContent=P[0];return}let i=0,j=0,d=1;return setInterval(()=>{j+=d;e.textContent=P[i].slice(0,j);if(d>0&&j>=P[i].length+14)d=-1;else if(d<0&&j<=0){d=1;i=(i+1)%P.length}},55)}
const cv=$("#cfx"),cx=cv.getContext("2d");let ps=[],raf=0;
function boom(el){if(RM)return;const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0},x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<80;i++){const a=Math.random()*6.28,v=4+Math.random()*8;ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5,s:5+Math.random()*6,c:["#f2c46d","#7a1f3d","#e58aa2","#f7d9e0","#fff"][i%5],r:Math.random()*6,l:1})}if(!raf)raf=requestAnimationFrame(st)}
function st(){cv.width=innerWidth;cv.height=innerHeight;ps=ps.filter(p=>p.l>0);ps.forEach(p=>{p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=.2;p.l-=.011;cx.globalAlpha=Math.max(p.l,0);cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()});raf=ps.length?requestAnimationFrame(st):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
let hv,mb,mx=0,my=0;const cur=$("#cur");
document.addEventListener("pointermove",e=>{cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;document.documentElement.style.setProperty("--ex",mx*2);document.documentElement.style.setProperty("--ey",my*2);if(e.pointerType=="touch"||RM)return;
const el=e.target.closest&&e.target.closest(".tile,.grid>.card,.fcw"),b=e.target.closest&&e.target.closest(".btn");
if(hv&&hv!==el)hv.style.transform="";hv=el;if(mb&&mb!==b)mb.style.transform="";mb=b;
if(el){const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty("--mx",x*100+"%");el.style.setProperty("--my",y*100+"%");el.style.transform=`perspective(900px) rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg) scale(1.02)`}
if(b){const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.15}px,${(e.clientY-r.top-r.height/2)*.25}px)`}});
document.addEventListener("pointerout",e=>{if(!e.relatedTarget){if(hv)hv.style.transform="";if(mb)mb.style.transform=""}});
addEventListener("scroll",()=>{$("#scp").style.transform=`scaleX(${scrollY/Math.max(1,document.body.scrollHeight-innerHeight)})`},{passive:true});
(function(){const THREE=T;try{const c=$("#gl"),R=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(45,1,.1,100);C.position.z=7;
const K=new THREE.Group(),M=(c,r,m)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m||0,clearcoat:.5}),cvm=M(0x7a1f3d,.35),pp=M(0xfff4dc,.85),gd=M(0xf2c46d,.2,.9),nv=M(0x2a0f1a,.4),bx=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||K).add(o);return o};
[-1,1].forEach(s=>{const g=new THREE.Group();g.rotation.z=s*.05;K.add(g);bx(1.5,.07,2.05,cvm,s*.75,-.1,0,g);bx(1.4,.17,1.9,pp,s*.75,0,0,g)});
bx(.12,.2,2.05,gd,0,-.08,0);
const FP=[0,1,2,3].map(()=>{const p=new THREE.Object3D(),m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.9),new THREE.MeshStandardMaterial({color:0xfffaf0,roughness:.9,side:THREE.DoubleSide}));m.geometry.translate(.7,0,0);m.rotation.x=-Math.PI/2;p.position.y=.2;p.add(m);K.add(p);return p});
const cap=new THREE.Group();bx(1.5,.07,1.5,nv,0,.2,0,cap).rotation.y=Math.PI/4;
const sk=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,.35,32),nv);sk.position.y=-.02;cap.add(sk);
const bt=new THREE.Mesh(new THREE.SphereGeometry(.07,16,16),gd);bt.position.y=.27;cap.add(bt);
const cd=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1,8),gd);cd.rotation.z=Math.PI/2;cd.position.set(.5,.26,0);cap.add(cd);
const tl=new THREE.Mesh(new THREE.CylinderGeometry(.03,.07,.45,12),gd);tl.position.set(1,.02,0);cap.add(tl);
cap.position.y=1.75;cap.scale.setScalar(.8);K.add(cap);S.add(K);
S.add(new THREE.AmbientLight(0xaa7788,.6));[[0xffd48a,2.2,4,3,5],[0xe58aa2,3.5,-5,-2,3],[0xb03a5b,2,0,-4,-1],[0xffffff,1.2,-3,4,4]].forEach(l=>{const p=new THREE.PointLight(l[0],l[1],30);p.position.set(l[2],l[3],l[4]);S.add(p)});
const n=700,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=(Math.random()-.5)*28;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(a,3));const P=new THREE.Points(g,new THREE.PointsMaterial({size:.035,color:0xffffff,transparent:true,opacity:.6}));S.add(P);
let W=0;const rs=()=>{R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();W=innerWidth>800};rs();addEventListener("resize",rs);
let tx=0,ty=0,ts=1,sc=1;const t0=performance.now();
const fr=()=>{const t=(performance.now()-t0)/1e3,h=PG=="accueil";tx=h?(W?2.7:0):(W?4.6:0);ty=h?(W?0:-2.2):(W?1.4:-3.2);ts=h?(W?1:.6):.45;
sc+=(ts-sc)*.05;K.scale.setScalar(sc);K.position.x+=(tx-K.position.x)*.05;K.position.y+=(ty+Math.sin(t)*.2-scrollY*.002-K.position.y)*.05;
K.rotation.x=.5+my*.35;K.rotation.y=Math.sin(t*.4)*.55+mx*.7;FP.forEach((p,i)=>{let u=(t*.35+i/4)%1;u=u*u*(3-2*u);p.rotation.z=.04+u*(Math.PI-.08)});cap.position.y=1.75+Math.sin(t*1.2)*.12;cap.rotation.y=t*.5;P.rotation.y=t*.02+mx*.1;P.rotation.x=my*.1;C.position.x+=(mx*.8-C.position.x)*.04;C.position.y+=(-my*.5-C.position.y)*.04;C.lookAt(0,0,0);R.render(S,C);if(!RM&&!document.hidden)requestAnimationFrame(fr);else if(!RM)setTimeout(()=>requestAnimationFrame(fr),500)};fr();
}catch(e){}})();

window.ReoFX={page,reveal,boom,typewriter};
addEventListener("cr:route",e=>page(e.detail));
}
