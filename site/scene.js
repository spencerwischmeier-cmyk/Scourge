// owner: scene. Dungeon corridor behind the cards, torches, air, ledge, and the title background.
// The corridor is self-similar: every bay is the same drawing scaled by R about the vanishing point,
// so zooming the one promoted layer from R to 1 walks forward exactly one bay and lands where it began.
{
const $=i=>document.getElementById(i), R=.62, LR=Math.log(R), N=n=>Math.round(n*10)/10;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), calm=()=>SC.calm();
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const el=(c,p,h)=>{const e=document.createElement('div');e.className=c;if(h)e.innerHTML=h;if(p)p.append(e);return e};

/* ---------- palettes: crypt, flooded hall, ember depths ---------- */
const Z=[
 {mortar:'#0a272c',L:['#12404a','#0f3841','#164a54'],R:['#1b5661','#184d57','#22626d'],V:['#0f3941','#0c3239','#13434c'],F:['#1d5862','#194e57','#236570'],
  hiL:'#226470',hiR:'#3b868c',face:'#266a74',faceD:'#1a4f58',faceE:'#5fb0ab',soL:'#0c2f36',soR:'#3a868b',soV:'#0d343b'},
 {mortar:'#07272a',L:['#104546','#0d3a3c','#155152'],R:['#1a6062','#165354','#216d6d'],V:['#0d3b3e','#0a3235','#114649'],F:['#1f7a7d','#1f7a7d','#1f7a7d'],
  hiL:'#216a68',hiR:'#459a95',face:'#267273',faceD:'#195456',faceE:'#7cc8b8',soL:'#0a3032',soR:'#3f9590',soV:'#0b373a'},
 {mortar:'#0b1620',L:['#1a2c3b','#152432','#203646'],R:['#233a4b','#1d3141','#2b4659'],V:['#142330','#101c28','#192b39'],F:['#22323f','#1c2a36','#293b49'],
  hiL:'#2f4a5c',hiR:'#a8463a',face:'#2e4658',faceD:'#1f3140',faceE:'#e0654a',soL:'#101d29',soR:'#8a3a34',soV:'#13202c'}];

/* ---------- one bay in unit space (vanishing point at 0,0) ---------- */
function bay(g,z,id){
 const c=Z[z],{A,F,S,T,w,K,V}=g,r=rng(77+z*13),out={},add=(col,d)=>{out[col]=(out[col]||'')+d};
 const pt=(x,y,t)=>{const s=R**t;return N(x*s)+' '+N(y*s)};
 const poly=a=>'M'+a.join('L')+'Z';
 const arc=(a0,a1,t,ins=0,n=3)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push(pt(Math.cos(a)*(A-ins),S-Math.sin(a)*(T-ins),t))}return o};
 // whole section in mortar, as a ring
 const ring=(t0,t1,ins=0)=>'M'+[pt(A-ins,F,t0),...arc(0,Math.PI,t0,ins,24),pt(-A+ins,F,t0)].join('L')+'ZM'+[pt(A-ins,F,t1),...arc(0,Math.PI,t1,ins,24),pt(-A+ins,F,t1)].join('L')+'Z';
 let s=`<path fill="${c.mortar}" fill-rule="evenodd" d="${ring(-.03,1.04)}"/>`;
 const cols=[[.1,.52,1],[.1,.32,.74,1]];
 // side walls
 const nw=clamp(Math.round((F-S)/(30*K)),4,8),ch=(F-S)/nw;
 for(const sd of [-1,1])for(let i=0;i<nw;i++){const q=cols[i%2],P=sd<0?c.L:c.R,hi=sd<0?c.hiL:c.hiR;for(let j=0;j<q.length-1;j++){
  const y0=S+ch*i+ch*.05,y1=S+ch*(i+1)-ch*.05,a=q[j]+.012,b=q[j+1]-.012,x=sd*A,k=r(),p=P[k<.6?0:k<.82?1:2];
  add(p,poly([pt(x,y0,a),pt(x,y0,b),pt(x,y1,b),pt(x,y1,a)]));
  if(k>.45)add(hi,poly([pt(x,y0,a),pt(x,y0,b),pt(x,y0+ch*.1,b),pt(x,y0+ch*.1,a)]));
  if(k<.2){const m=a+(b-a)*.35;add(c.mortar,poly([pt(x,y1,a),pt(x,y1,m),pt(x,y1-ch*.3,a)]))}
  if(k>.3&&k<.42)add(c.mortar,poly([pt(x,y0+ch*.2,a+(b-a)*.5),pt(x,y0+ch*.5,a+(b-a)*.62),pt(x,y1,a+(b-a)*.55),pt(x,y0+ch*.5,a+(b-a)*.54)]))}}
 // vault
 const nv=11;for(let i=0;i<nv;i++){const q=cols[i%2];for(let j=0;j<q.length-1;j++){const a0=Math.PI*(i+.06)/nv,a1=Math.PI*(i+.94)/nv,k=r();
  add(c.V[k<.6?0:k<.85?1:2],poly([...arc(a0,a1,q[j]+.012),...arc(a1,a0,q[j+1]-.012)]))}}
 // floor: slabs, or water
 const nf=5;
 if(z===1){add(c.F[0],poly([pt(-A,F,0),pt(A,F,0),pt(A,F,1.02),pt(-A,F,1.02)]));
  add('#175256',poly([pt(-A,F,0),pt(-A*.8,F,0),pt(-A*.8,F,1.02),pt(-A,F,1.02)]));
  for(let i=0;i<13;i++){const t=.04+i/13*.95,x=(r()*1.7-.85)*A,l=A*(.06+r()*.17);add(i%3?'#46a3a0':'#a6e0d4',poly([pt(x-l,F,t),pt(x,F,t-.018),pt(x+l,F,t),pt(x,F,t+.018)]))}}
 else for(let i=0;i<nf;i++){const q=cols[(i+1)%2];for(let j=0;j<q.length-1;j++){const x0=-A+2*A*(i+.02)/nf,x1=-A+2*A*(i+.98)/nf,a=(j?q[j]:0)+.012,b=q[j+1]-.012,k=r();
  add(c.F[k<.55?0:k<.8?1:2],poly([pt(x0,F,a),pt(x1,F,a),pt(x1,F,b),pt(x0,F,b)]));
  if(k<.24)add(c.mortar,poly([pt(x0,F,a),pt(x0+(x1-x0)*.3,F,a),pt(x0,F,a+(b-a)*.4)]));
  if(z===2&&k>.35){const xm=x0+(x1-x0)*(.3+k*.3),d=(x1-x0)*.05;add(k>.6?'#ff5a43':'#d8412f',poly([pt(xm,F,a),pt(xm+d*2.2,F,a+.1),pt(xm+d*.6,F,a+.2),pt(xm+d*3,F,b),pt(xm-d*.6,F,a+.21),pt(xm+d,F,a+.1)]))}}}
 s+=Object.entries(out).map(([k,d])=>`<path fill="${k}" d="${d}"/>`).join('');
 s+=dress(g,z,pt,poly,r);
 // rib: soffit planes, then the front face with its blocks
 const I=A-w,d=.13,face='M'+[pt(A,F,0),...arc(0,Math.PI,0,0,28),pt(-A,F,0),pt(-I,F,0),...arc(Math.PI,0,0,w,28),pt(I,F,0)].join('L')+'Z';
 s+=`<path fill="${c.soV}" d="M${arc(0,Math.PI,0,w,20).join('L')}L${arc(Math.PI,0,d,w,20).join('L')}Z"/><path fill="${c.soL}" d="${poly([pt(-I,S,0),pt(-I,S,d),pt(-I,F,d),pt(-I,F,0)])}"/><path fill="${c.soR}" d="${poly([pt(I,S,0),pt(I,S,d),pt(I,F,d),pt(I,F,0)])}"/>`;
 s+=`<path fill="${c.face}" d="${face}"/>`;
 let jo='',nb=Math.max(3,Math.round((F-S)/(38*K)));for(let i=1;i<nb;i++){const y=S+(F-S)*i/nb+(i%2?2:-2)*K;jo+=`M${N(-A)} ${N(y)}H${N(-I)}M${N(I)} ${N(y)}H${N(A)}`}
 for(let i=0;i<=14;i++){const a=Math.PI*i/14;jo+=`M${pt(Math.cos(a)*A,S-Math.sin(a)*T,0)}L${pt(Math.cos(a)*I,S-Math.sin(a)*(T-w),0)}`}
 s+=`<path d="${jo}" stroke="${c.mortar}" stroke-width="${N(2*K)}" fill="none"/>`;
 // light catches the left edges; right halves of the piers fall into shade
 s+=`<path fill="${c.faceD}" d="M${N(-I-w*.3)} ${N(F)}V${N(S)}H${N(-I)}V${N(F)}ZM${N(A-w*.3)} ${N(F)}V${N(S)}H${N(A)}V${N(F)}Z"/>`;
 const e=N(2.2*K);s+=`<path fill="none" stroke="${c.faceE}" stroke-width="${e}" d="M${N(-A+1.1*K)} ${N(F)}V${N(S)}M${arc(Math.PI,Math.PI*.42,0,1.1*K,16).join('L')}M${N(I+1.1*K)} ${N(F)}V${N(S)}M${arc(0,Math.PI*.3,0,w-1.1*K,10).join('L')}"/>`;
 // imposts and plinths
 const blk=(x0,x1,y0,y1)=>`<path fill="${c.face}" d="M${N(x0)} ${N(y0)}H${N(x1)}V${N(y1)}H${N(x0)}Z"/><path fill="${c.faceD}" d="M${N(x1-(x1-x0)*.28)} ${N(y0)}H${N(x1)}V${N(y1)}H${N(x0)}V${N(y1-(y1-y0)*.25)}H${N(x1-(x1-x0)*.28)}Z"/><path fill="${c.faceE}" d="M${N(x0)} ${N(y0)}H${N(x1)}V${N(y0+2.2*K)}H${N(x0+2.2*K)}V${N(y1)}H${N(x0)}Z"/>`,o=5*K;
 for(const [a,b] of [[-A-o,-I+o],[I-o,A+o]])s+=blk(a,b,S-6*K,S+6*K)+blk(a,b,F-16*K,F+3*K);
 s+=trim(g,z);
 return `<g id="${id}">${s}</g>`}

/* things set into the walls behind the rib */
const skull=(x,y,k,b='#cfd8cb',d='#7f9a97')=>`<g transform="translate(${N(x)} ${N(y)}) scale(${N(k*10)/10})"><path fill="${b}" d="M-9-2C-9-13 9-13 9-2 9 3 6 4 6 8H-6C-6 4-9 3-9-2Z"/><path fill="${d}" d="M3-10C8-9 9-6 9-2 9 3 6 4 6 8H2C3 2 6-3 3-10Z"/><path fill="#0a2024" d="M-6-1a2.600 2.600 0 1 0 5.200 0 2.600 2.600 0 1 0-5.200 0ZM1.300-1a2.600 2.600 0 1 0 5.200 0 2.600 2.600 0 1 0-5.200 0ZM0 2 1.300 4.500H-1.300ZM-3 6h1.200v2H-3ZM-.6 6H.6V8H-.6ZM1.800 6H3v2H1.800Z"/></g>`;
function dress(g,z,pt,poly,r){const {A,F,S,K,V}=g,q=(x,y0,y1,a,b)=>poly([pt(x,y0,a),pt(x,y0,b),pt(x,y1,b),pt(x,y1,a)]);let s='';
 if(z===0)for(const sd of [-1,1]){const x=sd*A,y0=V*.1,y1=V*.29,m=.52,xs=x*R**m;
  s+=`<path fill="${sd<0?'#2a6e77':'#4b9496'}" d="${q(x,y1,y1+V*.025,.3,.8)}"/><path fill="#071d21" d="M${pt(x,y1,.36)}L${pt(x,y0+V*.03,.36)}Q${pt(x,y0-V*.035,.5)} ${pt(x,y0+V*.03,.74)}L${pt(x,y1,.74)}Z"/>`;
  s+=skull(xs,y1*R**m-8*K,.98*K,sd<0?'#a9c4bd':'#cfd8cb')}
 if(z===1)for(const sd of [-1,1]){const x=sd*A; // tide line and moss clumps
  s+=`<path fill="${sd<0?'#0b322c':'#124339'}" d="${q(x,F*.72,F,.1,1)}"/><path fill="${sd<0?'#2c7a55':'#4d9d68'}" d="${q(x,F*.70,F*.74,.1,1)}"/>`;
  for(let i=0;i<7;i++){const t=.16+i*.12,y=F*.74,h=F*(.06+r()*.16),dt=.035;s+=`<path fill="${sd<0?'#2c7a55':'#4d9d68'}" d="${poly([pt(x,y*.98,t-dt),pt(x,y*.98,t+dt),pt(x,y+h*.6,t+dt*.7),pt(x,y+h,t),pt(x,y+h*.5,t-dt*.8)])}"/>`}}
 if(z===2)for(const sd of [-1,1]){const x=sd*A,a='#d8412f',b='#ffb35a'; // glowing seams
  const zig=(y,h,t,k)=>poly([pt(x,y,t),pt(x,y+h*.3,t+.05),pt(x,y+h*.45,t+.02),pt(x,y+h,t+.09),pt(x,y+h*.5,t-.02*k),pt(x,y+h*.34,t+.02)]);
  s+=`<path fill="${a}" d="${zig(V*.1,V*.26,.3,1)}${zig(V*.17,V*.2,.62,1)}${zig(-V*.12,V*.1,.75,1)}"/><path fill="${b}" d="${zig(V*.2,V*.13,.335,.5)}"/>`}
 return s}
/* things hung on the rib itself */
function trim(g,z){const {A,F,S,T,w,K,V}=g,I=A-w;let s='';
 if(z===0){ // cobweb across the left haunch
  const x=-I,y=S-7*K,l=40*K;s+=`<g stroke="#8fd0c6" stroke-opacity=".5" stroke-width="${N(1.1*K)}" fill="none" stroke-linecap="round"><path d="M${N(x)} ${N(y)}L${N(x+l*.16)} ${N(y-l)}M${N(x)} ${N(y)}L${N(x+l*.55)} ${N(y-l*.95)}M${N(x)} ${N(y)}L${N(x+l*.85)} ${N(y-l*.6)}M${N(x)} ${N(y)}L${N(x+l*.72)} ${N(y-l*.1)}"/><path d="${[.4,.65,.9].map(k=>`M${N(x+l*.16*k)} ${N(y-l*k)}Q${N(x+l*.32*k)} ${N(y-l*.8*k)} ${N(x+l*.55*k)} ${N(y-l*.95*k)}Q${N(x+l*.6*k)} ${N(y-l*.65*k)} ${N(x+l*.85*k)} ${N(y-l*.6*k)}Q${N(x+l*.66*k)} ${N(y-l*.32*k)} ${N(x+l*.72*k)} ${N(y-l*.1*k)}`).join('')}"/></g>`}
 if(z===1){ // moss draped over imposts and arch
  const m=(x,y,n,k)=>{let d=`M${N(x)} ${N(y)}`;for(let i=0;i<n;i++){const h=[15,26,11,20,9][(i+k)%5]*K;d+=`q${N(1*K)} ${N(h)} ${N(3.5*K)} ${N(h)}q${N(3*K)} 0 ${N(3.5*K)} ${N(-h)}`}return d+'Z'};
  s+=`<path fill="#2f7f58" d="${m(-A-4*K,S-7*K,4,0)}${m(I-5*K,S-7*K,4,2)}"/><path fill="#6dbb7c" d="M${N(-A-5*K)} ${N(S-9*K)}h${N(27*K)}v${N(4*K)}h${N(-27*K)}ZM${N(I-5*K)} ${N(S-9*K)}h${N(27*K)}v${N(4*K)}h${N(-27*K)}Z"/>`;
  let v='';for(let i=0;i<7;i++){const a=Math.PI*(.2+i*.1),x=Math.cos(a)*I,y=S-Math.sin(a)*(T-w)-2,h=[30,14,22,10,26,16,34][i]*K;v+=`M${N(x-4*K)} ${N(y-2*K)}L${N(x+4*K)} ${N(y-2*K)}L${N(x+1.5*K)} ${N(y+h)}Z`}s+=`<path fill="#1f6249" d="${v}"/>`}
 return s}

/* ---------- flames: 10 drawn frames on a strip, stepped by transform ---------- */
const FR=10,FC=[['#d8412f','#ff8a43','#ffe9b8'],['#3f9f92','#9fdcc6','#f6efe0'],['#c0331f','#ff5a43','#ffc765']];
function flameShape(f,w,h,amp,ph,cx,by){const n=7,l=[],r=[],tau=Math.PI*2*f/FR;
 for(let i=0;i<=n;i++){const k=i/n,half=w*(k<.25?.62+k*1.5:Math.pow(1-(k-.25)/.75,.8)*.995),o=amp*k*(Math.sin(tau-k*4.2+ph)+.35*Math.sin(tau*2-k*7+ph*2)),hh=h*(1+.07*Math.sin(tau+ph*1.7));
  l.push([cx-half+o,by-hh*k]);r.unshift([cx+half+o,by-hh*k])}
 const p=[...l,...r.slice(1)],m=(a,b)=>N((a[0]+b[0])/2)+' '+N((a[1]+b[1])/2),q=[[cx,by+w*.35],...p.slice(0)];let d='';
 q.forEach((a,i)=>{const b=q[(i+1)%q.length];d+=(i?'':'M'+m(q[q.length-1],a))+`Q${N(a[0])} ${N(a[1])} ${m(a,b)}`});return d+'Z'}
const frame=(f,z,ox=0)=>{const c=FC[z],big=z===2?1.2:1,x=ox+30,lk=(f/FR+.3)%1,lx=x+7*Math.sin(lk*5+z);
 return `<path fill="${c[0]}" d="${flameShape(f,12.5*big,54,8,0,x,72)}M${N(lx)} ${N(24-lk*20)}q${N(3.5*(1-lk))} ${N(5*(1-lk))} 0 ${N(9*(1-lk))}q${N(-3.5*(1-lk))} ${N(-4*(1-lk))} 0 ${N(-9*(1-lk))}Z"/><path fill="${c[1]}" d="${flameShape(f,8.4*big,37,6,.7,x,73)}"/><path fill="${c[2]}" d="${flameShape(f,4.6*big,20,3,1.3,x,74)}"/>`};
const STRIP=Z.map((_,z)=>{let s='';for(let f=0;f<FR;f++)s+=frame(f,z,f*60);return `<svg viewBox="0 0 600 80" aria-hidden="true">${s}</svg>`});
// torch hardware; origin is the flame base, wall is to the left
const IRON=[
 '<path fill="#061a1d" d="M-26 20H-20V44H-26ZM-22 27H-6L-2 22 1 25-5 33H-22Z"/><path fill="#7a4a34" d="M-4 6H4L2.500 36H-2.500Z"/><path fill="#4e2c22" d="M1 6H4L2.500 36H0Z"/><path fill="#0a2024" d="M-9-3H9L6 9H-6Z"/><path fill="#4d8a8c" d="M-9-3H9V-.6H-8.300Z"/><path fill="#0a2024" d="M-5 24H5V29H-5Z"/>',
 '<path fill="#061f1b" d="M-26 14H-20V40H-26ZM-22 24C-14 34-4 32-1 16L3 17C1 38-14 42-22 32Z"/><path fill="#0a2a25" d="M-12 0H12C12 12 6 17 0 17S-12 12-12 0Z"/><path fill="#123f38" d="M-12 0H12C12 5 10 9 8 11 8 6 7 3 2 3H-11.700Z"/><path fill="#7cc4ab" d="M-13-3H13V0H-13Z"/>',
 '<path fill="#0b1219" d="M-15-2H15L10 13H-10ZM-9 12-14 40H-10L-4 13ZM9 12 14 40H10L4 13ZM-2 12H2V38H-2Z"/><path fill="#3b5163" d="M-16-4H16V-1H-16Z"/><path fill="#e0654a" d="M-13 1H-7L-6 4H-12ZM-4 1H4V4H-4ZM7 1H13L12 4H6Z"/>'];

/* ---------- a full corridor in px ---------- */
let uid=0;
// each bay is drawn once per size and zone, then only referenced
const store=document.createElementNS('http://www.w3.org/2000/svg','svg');store.setAttribute('aria-hidden','true');store.style.cssText='position:absolute;width:0;height:0';document.body.prepend(store);
const ensure=(g,z)=>{if(g.bays[z])return;g.bays[z]=1;g.defs??=store.appendChild(document.createElementNS('http://www.w3.org/2000/svg','g'));g.defs.insertAdjacentHTML('beforeend',`<defs>${bay(g,z,g.id+z)}</defs>`)};
function geom(W,V,side,o={}){const K=clamp(Math.min(side/84,V/300),.62,1.5),cx=W/2,vy=V*(o.vy||.5),tx=o.tx||Math.max(26*K,side*.5),D=cx-tx,A=Math.min(D*1.25,cx-9*K);
 return{id:'bay'+(uid++)+'_',bays:{},eye:V*.15,ch:cx-side+9*K,W,V,K,cx,vy,A,D,F:V*.43,S:-V*.12,T:V*.45,w:17*K,ty:V*(o.ty??-.03)}}
function corridor(g,zones,flames){ // zones[i] = zone of slot i-2 (slots -2..3)
 const {W,V,K,cx,vy,D}=g,u=g.id,x0=-cx/R,y0=-vy/R,w=W/R,h=V/R;let s='';zones.forEach(z=>ensure(g,z));
 for(let i=3;i>=-2;i--)s+=`<use href="#${u}${zones[i+2]}" transform="scale(${(R**i).toFixed(4)})"/>`+hw(i);
 function hw(i){const z=zones[i+2];if(i<-1)return'';let t='';for(const sd of [-1,1])t+=`<g transform="translate(${N(sd*D*R**i)} ${N(g.ty*R**i)}) scale(${(-sd*K*R**i).toFixed(3)} ${(K*R**i).toFixed(3)})">${IRON[z]}${i>1?`<g transform="translate(-30 -72)">${frame(i*3,z)}</g>`:''}</g>`;return t}
 let html=`<svg style="left:${N(cx+x0)}px;top:${N(vy+y0)}px;width:${N(w)}px;height:${N(h)}px" viewBox="${N(x0)} ${N(y0)} ${N(w)} ${N(h)}" aria-hidden="true">${s}</svg>`,L='';
 for(const i of [1,0,-1])for(const sd of [-1,1]){const z=zones[i+2],k=K*R**i,x=cx+sd*D*R**i,y=vy+g.ty*R**i;
  L+=`<div class="tl tl${z}${i<0?' near':''}" style="left:${N(x)}px;top:${N(y-22*k)}px;--k:${k.toFixed(3)}"><i style="animation-delay:-${N(Math.abs(i*7+sd*3))}s"></i></div><div class="tf${i<0?' far':''}" style="left:${N(x)}px;top:${N(y)}px;--k:${k.toFixed(3)}"><b><i class="${sd>0?'m':''}" style="animation-delay:${sd>0?-.37:0}s">${STRIP[z]}</i></b></div>`}
 // eyes in the dark niches, chains from the vault, light on the water
 const at=(x,y,i,c,h,k=K)=>`<div class="${c}${i<0?' near':''}" style="left:${N(cx+x*R**i)}px;top:${N(vy+y*R**i)}px;--k:${(k*R**i).toFixed(3)}">${h}</div>`,nx=g.A*R**.52,ny=g.eye;
 const eyes=d=>`<i style="animation-delay:-${d}s"><svg width="20" height="8" viewBox="0 0 20 8"><path fill="#ffc765" d="M0 1 8 4C6 8 1 7 0 1ZM20 1 12 4C14 8 19 7 20 1Z"/><path fill="#0a2024" d="M4.200 3h1.300v3.500H4.200ZM14.500 3h1.300v3.500H14.500Z"/></svg></i>`;
 if(zones[2]===0)L+=at(-nx,ny,0,'ey',eyes(3));if(zones[3]===0)L+=at(nx,ny,1,'ey',eyes(g.title?9:15));
 for(const i of [1,0,-1]){const z=zones[i+2],cw=g.ch;if(z===1){let a='',b='';const r=rng(9);for(let n=0;n<12;n++){const t=r(),q=R**t,x=(r()*1.7-.85)*g.A*q,y=g.F*q,l=g.A*q*(.05+r()*.12),h=1.7*q*K;const d=`M${N(x-l)} ${N(y)}L${N(x)} ${N(y-h)}L${N(x+l)} ${N(y)}L${N(x)} ${N(y+h)}Z`;n%2?a+=d:b+=d}
   const sv=d=>`<svg width="${N(2*g.A)}" height="${N(g.F)}" viewBox="${N(-g.A)} 0 ${N(2*g.A)} ${N(g.F)}"><path fill="#c6f0e2" d="${d}"/></svg>`;L+=at(0,0,i,'wv',`<i style="margin-left:${N(-g.A)}px">${sv(a)}</i><i style="margin-left:${N(-g.A)}px;animation-delay:-2.100s">${sv(b)}</i>`,1)}
  for(const [sd,len,dl] of [[1,g.V*.3,0],[-1,g.V*.13,2.2]])L+=at(sd*cw,-vy-2,i,'cn',`<i style="animation-delay:-${dl}s">${chain(len/K,z)}</i>`)}
 return{html,L}}
function chain(len,z){const n=Math.max(2,Math.round(len/11)),c=['#071f23','#4d8a8c'],vine=z===1;let s='',e='';
 if(vine){let l='';for(let i=0;i<n;i++){const y=6+i*11,d=i%2?1:-1;l+=`M10 ${y}q${d*9}-3 ${d*8} 7q${-d*7} 2 ${-d*8}-7Z`}return `<svg width="20" height="${n*11+8}" viewBox="0 0 20 ${n*11+8}"><path d="M10 0V${n*11}" stroke="#1d5f4c" stroke-width="2"/><path fill="#2f8a66" d="${l}"/><path fill="#7cc99a" d="M10 ${n*11-5}q6 4 0 12q-6-8 0-12Z"/></svg>`}
 for(let i=0;i<n;i++){const y=i*11;if(i%2)s+=`M8.700 ${y-2}h2.600v15h-2.600Z`;else{s+=`M6 ${y}q4-3.500 8 0v11q-4 3.500-8 0ZM8.300 ${y+2}v7q1.700 1.200 3.400 0v-7q-1.700-1.200-3.400 0Z`;e+=`M6 ${y}q4-3.500 8 0v1.500q-4-3.500-6.500 0V${y+10}H6Z`}}
 const y=n*11;return `<svg width="20" height="${y+20}" viewBox="0 0 20 ${y+20}"><path fill="${c[0]}" fill-rule="evenodd" d="${s}M3 ${y+4}a7 7 0 0 1 14 0v8h-3.500v-8a3.500 3.500 0 0 0-7 0v8H3ZM1 ${y+12}h18v3.500H1Z"/><path fill="${z===2?'#e0654a':c[1]}" d="${e}M3 ${y+4}a7 7 0 0 1 7-7v1.600a5.500 5.500 0 0 0-5.500 5.500v7H3Z"/></svg>`}
const haze=(g,c)=>`radial-gradient(ellipse ${N(g.A*1.02)}px ${N(g.V*.62)}px at ${N(g.cx)}px ${N(g.vy)}px,${c[0]} 0 7%,${c[1]} 20%,${c[2]} 46%,${c[3]} 100%)`;
const HZ=[['#a8ddd2','#8fd0c6d0','#4d9c9870','#2f7c8000'],['#c6f0e2','#8ad4c6d8','#3a959278','#1c6e7000'],['#ffc08a','#f0694ad8','#b83a3358','#a8322f00'],['#fff6dd','#f6e3b8e8','#8fc2b080','#2f7c8000']];

/* ---------- in-game world ---------- */
const stage=$('stage'),sc=$('scene');sc.innerHTML='';sc.style.display='none';
const world=el('',null);world.id='world';sc.after(world);
const hz0=el('dhz',world),walk=el('dwalk',world),hz=HZ.map(()=>el('dhz',world)),mist=el('dmists',world),lit=el('dwalk',world),low=el('dlow',world),exit=el('dexit',world);
const amb=$('ambient'),cv=document.createElement('canvas');cv.id='air';amb.append(cv);
const table=$('table'),ledge=el('dledge',table);
let warm=0,g=null,key='',zkey='',prog=0,last=null,pose=0,anim=null,titleUp=false,hpNow=20,won=false;
const zoneAt=p=>p<.36?0:p<.69?1:2, STEP=3/44;
const MIST=(a,b)=>{const p=(f,d)=>f==='none'?'':[0,800].map(x=>`<path fill="${f}" transform="translate(${x})" d="${d}"/>`).join('');return `<svg viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">${p(a,'M0 120V70C60 46 110 48 160 66 220 40 300 38 350 64 380 52 420 60 460 72 520 46 560 48 620 66 680 44 740 48 800 70V120Z')}${p(b,'M0 120V92C70 76 150 80 200 94 260 78 340 80 400 92 470 76 550 80 600 94 660 78 740 80 800 92V120Z')}</svg>`};
mist.innerHTML=`<i>${MIST('currentColor','none')}</i><i>${MIST('none','currentColor')}</i>`;
function layout(d){const c=d.card,cols=d.small===.84?4:2,side=(d.W-cols*c-(cols-1)*12)/2,k=[d.W,Math.round(d.tableTop),Math.round(side)].join();
 if(k===key)return;key=k;zkey='';g?.defs?.remove();if(d.W<40||d.tableTop<40)return void(g=null);
 g=geom(d.W,d.tableTop+6,side);world.style.height=d.tableTop+8+'px';walk.style.transformOrigin=`${N(g.cx)}px ${N(g.vy)}px`;exit.style.transformOrigin=lit.style.transformOrigin=walk.style.transformOrigin;
 hz0.style.background=`radial-gradient(ellipse ${N(g.A*.5)}px ${N(g.V*.4)}px at 50% ${N(g.vy)}px,#8fd0c6,#1b5661)`;
 hz.forEach((h,i)=>h.style.background=haze(g,HZ[i]));
 exit.innerHTML=rays(g);
 drawLedge(d.W,d.H-d.tableTop);sizeAir()}
// the way out: dawn over hills, seen through the last arch
function door(w,h,f){const y=-h*.3,a=k=>`M${N(-w*k)} ${N(f)}V${N(y)}A${N(w*k)} ${N(h*k)} 0 0 1 ${N(w*k)} ${N(y)}V${N(f)}Z`,t=f-y+h;
 return `<path fill="#0f3339" d="${a(1.16)}"/><path fill="#5fb0ab" d="${a(1.1)}"/><path fill="#fff3cf" d="${a(1)}"/><circle cx="${N(w*.18)}" cy="${N(f-t*.4)}" r="${N(w*.42)}" fill="#fffaf0"/><circle cx="${N(w*.18)}" cy="${N(f-t*.4)}" r="${N(w*.27)}" fill="#ffc765"/><path fill="#8fd0c6" d="M${N(-w)} ${N(f-t*.3)}Q${N(-w*.45)} ${N(f-t*.5)} ${N(w*.1)} ${N(f-t*.28)}T${N(w)} ${N(f-t*.34)}V${N(f)}H${N(-w)}Z"/><path fill="#3b868c" d="M${N(-w)} ${N(f-t*.14)}Q${N(-w*.2)} ${N(f-t*.17)} ${N(w*.2)} ${N(f-t*.2)}T${N(w)} ${N(f-t*.24)}V${N(f)}H${N(-w)}Z"/><path fill="#f6e3b8" d="M${N(-w*.3)} ${N(f)}Q${N(w*.3)} ${N(f-t*.08)} ${N(-w*.02)} ${N(f-t*.158)}L${N(w*.05)} ${N(f-t*.16)}Q${N(w*.55)} ${N(f-t*.07)} ${N(w*.3)} ${N(f)}Z"/>`}
function rays(g){let s='';const l=Math.hypot(g.W,g.V);for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.11*(i%3),b=.07+.05*(i%2);s+=`M0 0L${N(Math.cos(a-b)*l)} ${N(Math.sin(a-b)*l)}L${N(Math.cos(a+b)*l)} ${N(Math.sin(a+b)*l)}Z`}
 const w=g.A*.34,h=g.V*.2;return `<svg style="width:100%;height:100%" viewBox="${N(-g.cx)} ${N(-g.vy)} ${N(g.W)} ${N(g.V)}" aria-hidden="true"><path fill="#fff3cf" opacity=".3" d="${s}"/>${door(w,h,g.F*.4)}</svg>`}
function paint(force){if(!g)return;const zs=[-2,-1,0,1,2,3].map(i=>zoneAt(prog+(i-.5)*STEP)),k=zs.join('');
 if(k!==zkey||force){zkey=k;const c=corridor(g,zs);walk.innerHTML=c.html;lit.innerHTML=c.L}
 clearTimeout(warm);const nz=zoneAt(prog+5*STEP);if(!g.bays[nz])warm=setTimeout(()=>g&&ensure(g,nz),1200);
 const ex=prog>=1?.55:0,m=(a,b)=>clamp((prog-a)/(b-a),0,1),w1=m(.26,.42),w2=m(.6,.76),w=[1-w1,w1*(1-w2),w2*(1-ex),ex];hz.forEach((h,i)=>h.style.opacity=N(w[i]*10)/10);
 mist.className='dmists z'+zoneAt(prog)}
function go(from,to,ms,ease){pose=to;stop();const s=q=>`scale(${(R**q).toFixed(4)})`;put(to&&!calm()?s(to):'');
 if(calm()||!walk.animate||document.hidden){put('');pose=0;return}
 // a walking bob rides on the zoom
 const n=8,fr=[];for(let i=0;i<=n;i++){const k=i/n,e=ease(k),q=from+(to-from)*e;fr.push({transform:`translateY(${N(Math.abs(Math.sin(k*Math.PI*2))*3.2*(1-k*.4)*(i===n?0:1))}px) ${s(q)}`,easing:'linear'})}
 anim=[walk,lit].map(e=>e.animate(fr,{duration:ms}));lit.classList.add('mv');const me=anim;anim[0].onfinish=()=>{if(anim===me)lit.classList.remove('mv')};
 if(from>to&&from>0)lit.querySelectorAll('.near').forEach(e=>anim.push(e.animate([{opacity:from},{opacity:0}],{duration:ms*.8})))}
const put=t=>{walk.style.transform=lit.style.transform=t},stop=()=>{anim?.forEach(a=>a.cancel());anim=null};
const io=k=>k<.5?2*k*k:1-(2-2*k)**2/2;

SC.on('draw',d=>{last=d;layout(d);if(!g)return;hp(d.state.hp);if(won&&!d.state.over)win(false);
 if(!d.busy&&Math.abs(d.progress-prog)>1e-6)prog=d.progress;paint()});
SC.on('start',()=>{win(false);prog=1/44;pose=0;paint();kick(.5)});
SC.on('deal',d=>{const p=1-d.left/44,back=pose;win(false);if(!g){prog=p;return}
 const fwd=p>prog+1e-6;prog=p;paint();if(back)go(back,0,620,io);else if(fwd)go(1,0,760,io)});
SC.on('avoid',()=>{if(g&&!calm())go(0,.7,430,k=>1-(1-k)**2)});
SC.on('undo',()=>win(false));
SC.on('resolved',e=>{if(e.amount<0)kick(clamp(-e.amount/12,.25,1));else if(e.kind==='weapon')kick(.2)});
SC.on('win',()=>{win(true);return 1500});
SC.on('dead',()=>{low.style.opacity=.95});
let kt=0;function kick(k){if(calm())return;world.style.setProperty('--fl',1+.55*k);world.classList.add('flare');clearTimeout(kt);kt=setTimeout(()=>world.classList.remove('flare'),130);burst(Math.round(4+8*k))}
function hp(h){hpNow=h;const k=h>=8?0:(8-h)/8;low.style.opacity=N(k*8)/10;world.style.setProperty('--dim',(1-k*.38).toFixed(2))}
function win(on){if(won===on)return;won=on;world.classList.toggle('won',on);if(on&&!calm()&&g)go(0,-.9,1500,k=>k*k)
 else if(!on){stop();put('');pose=0}}

/* ---------- ledge ---------- */
function drawLedge(W,H){const r=rng(5),L=6,b=[];let s=`<rect width="${W}" height="${H}" fill="#0c2b30"/>`,hi='',dk='',ln='';
 const rh=Math.max(26,Math.min(40,(H-18)/4));for(let y=20,i=0;y<H;y+=rh,i++){ln+=`M0 ${N(y+rh)}H${W}`;let x=-r()*70;while(x<W){const w=62+r()*70;ln+=`M${N(x+w)} ${N(y)}v${N(rh)}`;const k=r();if(k<.2)dk+=`M${N(x+2)} ${N(y+2)}h${N(w-3)}v${N(rh-3)}h${N(3-w)}Z`;else if(k>.72)hi+=`M${N(x+2)} ${N(y+2)}h${N(w-3)}v${N(rh-3)}h${N(3-w)}Z`;x+=w}}
 s+=`<path fill="#0a262b" d="${dk}"/><path fill="#0f3238" d="${hi}"/><path d="${ln}" stroke="#08212599" stroke-width="2" fill="none"/>`;
 // lip: worn slabs with a lit top edge
 let x=-20,lip='',lt='',jo='';while(x<W){const w=70+r()*60;const c=r();lt+=`M${N(x+1.5)} 0H${N(x+w-1.5)}V4H${N(x+1.5)}Z`;lip+=`M${N(x+1.5)} 0H${N(x+w-1.5)}V${c<.4?11:14}L${N(x+w-(c<.4?9:1.5))} 14H${N(x+1.5)}Z`;jo+=c>.6?`M${N(x+w*.4)} 0h9l-3 4-3.500-1Z`:'';x+=w}
 s+=`<rect width="${W}" height="19" fill="#071e22"/><path fill="#1d545c" d="${lip}"/><path fill="#3b868c" d="${lt}"/><path fill="#071e22" d="${jo}"/>`;
 ledge.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}

/* ---------- air: dust, drips of light, embers ---------- */
function field(cv,cap){const x=cv.getContext('2d');let P=[],raf=0,on=false,W=0,H=0,dpr=1,t0=0,spawn=()=>null,acc=0;
 const tick=t=>{raf=0;if(!on||document.hidden)return;raf=requestAnimationFrame(tick);if(t-t0<30)return;const dt=Math.min(60,t-t0); // 30fps is plenty for slow motes
  t0=t;acc+=dt;while(acc>90){acc-=90;if(P.length<cap){const p=spawn(false);if(p)P.push(p)}}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.a+=dt;const k=p.a/p.l;if(k>=1){P[i]=P[P.length-1];P.pop();continue}
   p.x+=(p.vx+Math.sin(p.a/700+p.ph)*p.w)*dt/1000;p.y+=p.vy*dt/1000;const s=p.r*(p.e?1-k*.7:1);x.globalAlpha=p.o*Math.min(1,k*6,(1-k)*3);x.fillStyle=p.c;x.beginPath();if(p.e){x.moveTo(p.x,p.y-s*1.5);x.lineTo(p.x+s,p.y);x.lineTo(p.x,p.y+s*1.5);x.lineTo(p.x-s,p.y)}else x.arc(p.x,p.y,s,0,7);x.fill()}};
 return{size(w,h){if(w===W&&h===H)return;W=w;H=h;dpr=Math.min(1.5,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+'px';cv.style.height=h+'px';P=[]},
  set(f){spawn=f},add(p){if(p&&P.length<cap+12)P.push(p)},fill(n){for(let i=0;i<n;i++){const p=spawn(true);if(p){p.a=Math.random()*p.l*.8;P.push(p)}}},
  run(v){on=v&&!calm();if(on&&!raf&&!document.hidden){t0=performance.now();raf=requestAnimationFrame(tick)}if(!on){P=[];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height)}},n:()=>P.length}}
const rnd=(a,b)=>a+Math.random()*(b-a);
const ember=(g,z,pw=1)=>{const sd=Math.random()<.5?-1:1;return{e:1,x:g.cx+sd*g.D+rnd(-7,7)*g.K,y:g.vy+g.ty-rnd(8,30)*g.K,vx:rnd(-8,8)*pw,vy:rnd(-48,-22)*pw,w:rnd(4,16),ph:rnd(0,6),r:rnd(1.1,2.3)*Math.max(.8,g.K),a:0,l:rnd(1200,2600),o:.95,c:FC[z][Math.random()<.7?1:2]}};
const dust=(g,c,up)=>({x:rnd(0,g.W),y:rnd(0,g.V),vx:rnd(-5,5),vy:up?rnd(-26,-9):rnd(-5,4),w:rnd(3,10),ph:rnd(0,6),r:rnd(.7,1.8),a:0,l:rnd(3500,7500),o:rnd(.25,.6),c});
const air=field(cv,44);
air.set(()=>{if(!g)return null;const z=zoneAt(prog),q=Math.random();if(q<.38)return ember(g,z);if(z===1&&q<.46)return{e:1,x:rnd(0,g.W),y:0,vx:0,vy:rnd(230,300),w:0,ph:0,r:1.5,a:0,l:g.V/.3,o:.7,c:'#c6f0e2'};if(z===2)return{...dust(g,q<.8?'#ff5a43':'#ffc765',true),e:1,o:.75,y:rnd(g.V*.4,g.V)};return dust(g,z?'#c4ecd2':'#a9d3ce',z===1)});
function burst(n){if(!g||calm()||titleUp)return;for(let i=0;i<n;i++)air.add(ember(g,zoneAt(prog),1.9))}
function sizeAir(){if(g)air.size(g.W,g.V)}
function live(){air.run(!titleUp);tair.run(titleUp);world.classList.toggle('off',titleUp)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live()});

/* ---------- title ---------- */
const title=$('title'),osvg=title.querySelector(':scope>svg'),rogue=$('rogue'),tfx=$('titlefx');
osvg.querySelector('use')?.remove();osvg.style.cssText='width:0;height:0';
const tb=el('tworld',null);osvg.before(tb);
const tcv=document.createElement('canvas');tfx.append(tcv);const tair=field(tcv,46);let tg=null,tk='';
function drawTitle(){const W=innerWidth,H=innerHeight,k=W+'x'+H;if(k===tk||!W)return;tk=k;tg?.defs?.remove();const land=W>H&&H<=520,side=land?W*.075:Math.max(70,W*.2);
 tg=geom(W,H,side,{tx:land?W*.032+6:Math.min(W*.13,W/2-150),ty:land?-.29:-.06,vy:land?.5:.46});tg.title=1;
 const c=corridor(tg,[0,0,0,0,0,0]);tb.innerHTML=`<div class="dhz" style="background:#8fd0c6"></div><div class="dwalk">${c.html}</div><div class="dhz" style="background:${haze(tg,HZ[0])}"></div><div class="dwalk">${c.L}</div>`+ROGUE;
 tair.size(W,H)}
tair.set(()=>{if(!tg)return null;return Math.random()<.5?ember(tg,0,1.3):{...dust(tg,'#c9ebe4',true)}});
// the rogue, cut into pieces that hang from the shoulders
const RG={
 sword:'<path d="M262 548 304 634l8-4-40-88Z" fill="#f6efe0"/><path d="M262 548l42 86 3-2-42-86Z" fill="#a9b8b4"/><path d="M252 548l24-14 4 7-24 14Z" fill="#e8b93e"/><path d="M256 555l24-14-1.500-3-24 14Z" fill="#a87c1f"/><path d="M255 531l8-4 6 12-7 4Z" fill="#4e2c22"/>',
 boots:'<path fill="#12090b" d="M168 690H192V712C184 718 166 718 160 713ZM208 690H232L240 713C232 718 216 718 208 712Z"/>',
 back:'<path fill="#6a1716" d="M172 484C150 500 140 540 134 594L120 690C150 704 250 704 280 690L266 594C260 540 250 500 228 484Z"/>',
 left:'<path fill="#d8412f" d="M172 476C146 494 134 530 128 590L110 698 121 704 128 699 138 711 149 703 160 713 171 705 182 712C188 640 190 550 192 486Z"/><path fill="#f05a43" d="M172 476C146 494 134 530 128 590L110 698 117 702C128 640 134 590 142 546 148 516 160 494 176 480Z"/><path fill="#b23327" d="M168 520C152 572 146 636 141 707L149 703 155 708C155 640 158 580 168 520ZM184 540C174 590 170 650 168 707L171 705 180 711C181 650 182 600 184 540Z"/>',
 right:'<path fill="#a82a22" d="M228 476C254 494 266 530 272 590L290 698 279 705 271 699 260 711 249 703 238 713 227 705 216 712C212 640 208 550 206 486Z"/><path fill="#7d1c1a" d="M230 520C244 570 254 636 258 709L249 703 243 708C243 640 240 580 230 520ZM214 540C222 590 228 650 230 708L227 705 218 711C216 650 214 600 214 540ZM256 540C268 590 278 640 283 702L279 705 273 701C268 640 262 590 256 540Z"/>',
 mid:'<path fill="#c43a2b" d="M188 486C182 560 178 640 174 706L183 713 194 705 204 715 215 706 224 712C222 640 216 560 212 486Z"/><path fill="#8f241e" d="M203 500C208 570 212 640 213 708L215 706 224 712C222 640 218 560 212 490Z"/>',
 hood:'<path fill="#6a1716" d="M166 484C152 494 143 512 140 536 158 547 176 543 186 554L200 547 214 555C224 545 244 548 260 536 257 512 248 494 234 484Z"/><path fill="#e04a36" d="M168 473C152 483 141 503 137 527 158 539 176 534 186 545L200 538 214 546C224 536 244 539 263 527 259 503 248 483 232 473Z"/><path fill="#a82a22" d="M232 473C248 483 259 503 263 527 244 539 224 536 214 546L203 540C212 520 212 500 206 484Z"/><path fill="#ff8a72" d="M168 473C152 483 141 503 137 527L143 529C148 506 158 490 174 478Z"/><path fill="#7d1c1a" d="M168 474C184 492 216 492 232 474 230 494 216 503 200 503 184 503 170 494 168 474Z"/><path fill="#d8412f" d="M200 416C174 420 164 448 170 478 186 491 214 491 230 478 236 448 226 420 200 416Z"/><path fill="#a82a22" d="M200 416C226 420 236 448 230 478 222 485 214 487 207 488 216 466 214 440 200 416Z"/><path fill="#ff8a72" d="M200 416C182 419 172 432 169 450 178 434 188 426 202 424Z"/><path fill="none" stroke="#a82a22" stroke-width="2.500" stroke-linecap="round" d="M193 432C184 446 183 464 188 482"/><path fill="none" stroke="#7d1c1a" stroke-width="2.500" stroke-linecap="round" d="M222 446C225 458 224 470 220 479"/>',
 rimL:'<path fill="#ffd0a0" d="M200 414C173 418 162 448 168 474 150 484 140 504 135 528 131 548 129 566 127 588L110 692 114 694 131 590C133 568 135 550 139 530 144 508 154 490 173 478 167 450 176 422 200 419Z"/>',
 rimR:'<path fill="#ffb27a" d="M200 414C227 418 238 448 232 474 250 484 260 504 265 528 269 548 271 566 273 588L290 692 287 694 270 590C268 568 266 550 262 530 257 508 247 490 228 478 234 450 225 422 200 417Z"/>'};
rogue.innerHTML='<ellipse cx="200" cy="708" rx="104" ry="13" fill="#082327"/>'+['sword','boots','back','left','right','mid','hood'].map(k=>RG[k]).join('')+`<g opacity=".7">${RG.rimL}</g>`;
const ROGUE=`<div class="rg"><svg class="rsh" viewBox="60 690 280 60" preserveAspectRatio="none"><path fill="#06181b" opacity=".75" d="M120 708C150 697 250 697 280 708L330 750H70Z"/></svg>`+['boots','back','sword','left','right','mid','hood','rimL','rimR'].map(k=>`<svg class="r-${k}" viewBox="90 405 230 315">${RG[k]}</svg>`).join('')+'</div>';
tfx.innerHTML=`<div class="dmists z0"><i>${MIST('currentColor','none')}</i><i>${MIST('none','currentColor')}</i></div>`;
SC.on('dialog',d=>{if(d.id==='title'){titleUp=true;drawTitle();live();tair.fill(20)}});
title.addEventListener('close',()=>{titleUp=false;live();if(!calm())air.fill(16)});
addEventListener('resize',()=>{if(titleUp)drawTitle()});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',live);
live();
}
