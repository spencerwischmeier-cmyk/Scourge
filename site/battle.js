// The battle scene: painted room, the rogue on the left, the room's monsters on the right, and every blow between them.
{
const $=i=>document.getElementById(i),calm=()=>SC.calm(),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e},rnd=(a,b)=>a+Math.random()*(b-a);
const {pic,name}=CARDART,isM=c=>c.s==='S'||c.s==='C',FLY={S3:1,S4:1,S6:1,S9:1,S12:1},key=c=>c.s+c.v;
const stage=$('stage'),world=mk('div');world.id='world';$('ambient').before(world);
world.innerHTML='<div class="bg"></div><div class="bg"></div><div class="fog"></div>';
const bgs=[...world.querySelectorAll('.bg')],mob=mk('div');mob.id='mob';
const hero=mk('div','hero','<i class="sh"></i><div class="mv"><div class="br"><img class="p on" src="img/6e4fc4b1/hero.webp" alt=""><img class="p" src="img/6e4fc4b1/hero-hit.webp" alt=""><img class="p" src="img/6e4fc4b1/hero-hurt.webp" alt=""></div></div><div class="pl"><div id="hpbar"><i class="gh"></i><i class="fill"></i><i class="pv"></i><b></b></div><div class="kit"></div></div>');
world.append(hero,mob);
const poses=[...hero.querySelectorAll('.p')],hmv=hero.querySelector('.mv'),fill=hero.querySelector('.fill'),gh=hero.querySelector('.gh'),pv=hero.querySelector('.pv'),hpt=hero.querySelector('#hpbar b'),kit=hero.querySelector('.kit');
const gcv=mk('canvas','puppets');world.append(gcv);let GLON=PUP.init(gcv);world.classList.toggle('gl',GLON);
let G=null,F=null,zone=-1,nodes=new Map(),timers=new Set(),acting=null,fresh=false,over=false,leaving=0;
const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t};

/* ---------- the rogue: real frames, played by the clock ---------- */
const RG=ROGUE,RW=1112,RH=834,RK=RH/635,ME=new PUP.Puppet({asp:RW/RH,piv:[440/RW,768/RH],breath:0,bones:[],ph:0,shadow:.5,bv:PUP.rig([[.36,.42,.1,.86,-.4,0,1,0]]),z:20,w:11});
const cell=([g,x,y,w,h,ox,oy])=>({t:PUP.load(`img/6e4fc4b1/rogue${g}.webp`,false),r:[ox/RG.w,oy/RG.h,(ox+w)/RG.w,(oy+h)/RG.h],q:[x/RG.S,y/RG.S,RG.w/RG.S,RG.h/RG.S]});
const still=()=>({t:PUP.load('img/6e4fc4b1/hero.webp'),r:[168/RW,133/RH,713/RW,768/RH],q:[0,0,RW/545,RH/635]});
// strike frames bunch up: slow draw back, fast cut through, long follow-through [ms, frame]
const TIME={strike:[[0,0],[135,12.5],[225,19],[400,25]],back:[[0,0],[90,4],[380,16]],hurt:[[0,0],[55,4],[120,8],[230,13]],unhurt:[[0,13],[300,0]],fall:[[0,0],[1250,25]],run:[[0,0],[500,16]],idle:[[0,0],[4000,24]]};
const HOLD={strike:1,hurt:1,fall:1},NEXT={back:'idle',unhurt:'idle'},clipOf=c=>RG.c[c==='unhurt'?'hurt':c];
let clip='idle',ct=0,old=null,xf=0,rate=1;
function play(c,at=0,fade=75){if(clip===c&&c==='run')return;old=frameNow();xf=fade;clip=c;ct=at;rate=1;poses.forEach((p,k)=>p.classList.toggle('on',k===(c==='strike'?1:c==='hurt'||c==='fall'?2:0)))}
function frameNow(){const T=TIME[clip],L=clipOf(clip),end=T[T.length-1][0],loop=clip==='idle'||clip==='run';let t=loop?ct%end:Math.min(ct,end),i=0;while(i<T.length-2&&T[i+1][0]<=t)i++;const [a,x]=T[i],[b,y]=T[i+1],f=x+(y-x)*(t-a)/(b-a);
 if(clip==='idle'){const k=Math.floor(f)%L.length,m=f-Math.floor(f);return{a:L[k],b:L[(k+1)%L.length],m:m*m*(3-2*m)}}return{a:L[loop?Math.floor(f)%L.length:Math.min(L.length-1,Math.round(f))]}}
function drawHero(){const f=frameNow(),A=cell(f.a);if(!A.t.id){PUP.draw(ME,still());return}
 if(xf>0&&old){const O=cell(old.a);if(O.t.id){PUP.draw(ME,O,A,1-xf/75);return}}PUP.draw(ME,A,f.b&&cell(f.b),f.m||0)}

/* ---------- sizes: everything hangs off the ground line ---------- */
function measure(d){const {W,H,tableTop:T,inset=0,over:side}=d,wide=W/H>1.2,plate=wide?24:44,g=T-plate,sky=inset+(side?27:wide?20:28),tall=Math.max(60,g-sky),hh=Math.min(tall*(side?.88:wide?.9:.74),W*(wide?.3:.47),330),hx=side?W*.27:wide?W*.24:Math.max(hh*.44,W*.2),x0=wide?W*.42:W*.4,x1=W-(side?22:wide?14:4);
 return{side,W,H,T,g,sky,tall,hh,hx,x0,x1,wide,pw:Math.min(150,hh*(wide?.8:.86))}}
function lay(){const h=Math.max(F.W*.78,F.H*(F.wide?1:.86)),top=Math.min(0,F.g-F.tall*.1-h*.59);
 for(const b of bgs)Object.assign(b.style,{top:top+'px',height:h+'px',width:h*4/3+'px',left:(F.W-h*4/3)/2+'px'});
 world.style.setProperty('--floor',Math.min(F.H,F.T+(F.wide?10:40))+'px');
 hero.style.transform=`translate(${F.hx}px,${F.g}px)`;ME.tx=F.hx;ME.ty=ME.gy=F.g;ME.th=F.hh*RK;if(ME.fresh!==0){ME.x=ME.tx;ME.y=ME.ty;ME.h=ME.th;ME.a=1;ME.fresh=0}hero.style.setProperty('--h',F.hh+'px');hero.style.setProperty('--pw',F.pw+'px')}
const SPOT={1:[[.52,0]],2:[[.24,0],[.74,.55]],3:[[.17,.05],[.5,1],[.82,.15]],4:[[.13,.1],[.39,1],[.64,0],[.88,.9]]},SIZE={1:1,2:.82,3:.74,4:.67};
function heightOf(c){const k=(c.v-2)/12;return F.tall*(c.v>10?.74+.06*(c.v-10):.36+.36*k)}
const PH={},fit=(c,h,mw)=>Math.min(h,mw/(PH[key(c)]||1));
const SHAPE={S2:1.94,S3:1.304,S4:.831,S5:1.429,S6:1.077,S7:.857,S8:.898,S9:1.029,S10:.94,S11:.955,S12:.85,S13:1.037,S14:1.072,C2:1.414,C3:1.386,C4:1.395,C5:1.183,C6:1.08,C7:1.269,C8:.979,C9:1.007,C10:1.022,C11:1.058,C12:.997,C13:.953,C14:1.019};Object.assign(PH,SHAPE);
const FACE={11:'J',12:'Q',13:'K',14:'A'},rigOf=c=>PUP.rig(RIG[c.s+(FACE[c.v]||c.v)]||[]);
function monster(id){const c=SC.deck[id],n=mk('div','mon'+(FLY[key(c)]?' fly':'')+(c.v>10?' boss':''),`<i class="sh"></i><div class="mv"><div class="br"><img src="${pic(c)}" alt="" draggable="false"></div></div><div class="int"><img src="img/6e4fc4b1/i-sword.webp" alt=""><b></b></div><div class="mb"><i></i><b>${c.v}</b></div>`);
 n.onclick=e=>{e.stopPropagation();SC.pick&&SC.pick(id)};mob.append(n);n.card=c;const fly=FLY[key(c)];
 n.p=new PUP.Puppet({asp:PH[key(c)],bv:rigOf(c),ph:id*1.7,breath:fly?.006:.02,fly,w:c.v>10?10:13,shadow:fly?.45:.62,a:0,ta:1,edge:c.s==='S'?[.55,.68,1]:[.75,1,.35],tex:pic(c)});if(fly)n.p.piv=[.5,.6];return n}
function crowd(enter){const S=G.state,ids=S.room.filter(i=>i!==null&&isM(SC.deck[i])),chosen=G.sel>=0&&S.room[G.sel]!==null&&isM(SC.deck[S.room[G.sel]])?S.room[G.sel]:null;
 for(const [id,n] of nodes)if(!ids.includes(id)&&id!==acting&&!(S.over==='dead'&&id===S.killer)){nodes.delete(id);if(!n.dead){n.classList.add('gone');leave(n)}}
 const show=ids.filter(i=>i!==acting),sp=SPOT[show.length]||[],sz=SIZE[show.length]||1,ZW=F.x1-F.x0;
 // big ones stand at the back
 const order=[...show].sort((a,b)=>SC.deck[a].v-SC.deck[b].v),slots=sp.map((q,i)=>[q,i]).sort((a,b)=>a[0][1]-b[0][1]);
 order.forEach((id,i)=>{let n=nodes.get(id);const isNew=!n;if(isNew){n=monster(id);nodes.set(id,n)}
  const c=n.card,pick=id===chosen,[q]=slots[i],fly=FLY[key(c)],p=n.p;
  let x=pick?F.x0+ZW*.54:F.x0+ZW*q[0];const y=F.g-(fly?F.tall*(pick?.05:.07):0)-(pick?0:q[1]*F.tall*(show.length>2&&!F.wide?.25:.15)),mw=ZW*(pick?.98:show.length>2?.6:show.length>1?.74:.98),hgt=fit(c,heightOf(c)*(pick?1:(F.side&&show.length>1?sz+.1:sz)*(1-.1*q[1])),mw);x=Math.min(x,F.x1-hgt*PH[key(c)]*.47);
  n.style.setProperty('--h',hgt.toFixed(1)+'px');n.style.setProperty('--mw',mw.toFixed(1)+'px');n.style.zIndex=pick?50:10+Math.round((1-q[1])*10)+i;n.classList.toggle('pick',pick);n.classList.toggle('dim',chosen!==null&&!pick);n.at=[x,y,hgt];
  p.z=pick?40:10+Math.round((1-q[1])*10)-1;p.tx=x;p.ty=y+(fly?-hgt*.4:0);p.gy=y+(fly?F.tall*.05:0);p.th=hgt;p.tdim=chosen!==null&&!pick?1:0;p.ly=y;p.lt??=y;
  // newcomers come in with the scenery, one after another
  if(isNew){p.x=x+F.W*(.42+i*.09);p.y=p.ty;p.h=hgt;p.a=0;p.lx=p.x}
  const d=G.cost(id),t=n.querySelector('.int');t.dataset.k=d>=S.hp?'dead':d===0?'none':'hurt';t.firstChild.src=`img/6e4fc4b1/i-${d>=S.hp?'skull':d===0?'shield':'sword'}.webp`;t.lastChild.textContent=d;
  n.querySelector('.mb i').style.transform=`scaleX(${c.v?d/c.v:0})`})}
function plate(){const S=G.state,p=G.preview;fill.style.transform=`scaleX(${S.hp/20})`;gh.style.transform=`scaleX(${S.hp/20})`;hpt.textContent=`${S.hp}/20`;
 const a=Math.max(0,p<0?S.hp+p:S.hp),b=Math.min(20,p<0?S.hp:S.hp+p);pv.className='pv '+(p<0?'lose':p>0?'gain':'');pv.style.left=a*5+'%';pv.style.width=(b-a)*5+'%';
 if(S.weapon===null){kit.innerHTML='';return}const w=SC.deck[S.weapon],k=S.slain.length;const h=`<img src="${pic(w)}" alt=""><b>${w.v}</b>`;if(kit.dataset.w!==h){kit.dataset.w=h}kit.innerHTML=h}
SC.on('draw',d=>{const first=!G;G=d;F=measure(d);lay();const z=d.progress<.36?0:d.progress<.69?1:2;
 if(z!==zone){const on=bgs.find(b=>b.classList.contains('on')),nx=bgs.find(b=>b!==on);nx.style.backgroundImage=`url(img/6e4fc4b1/bg${z}.webp)`;nx.classList.add('on');on&&on.classList.remove('on');zone=z;world.dataset.z=z;const m=new Image();m.src=`img/6e4fc4b1/bg${Math.min(2,z+1)}.webp`}
 if(!d.state.over){over=false;hero.classList.remove('fallen');world.classList.remove('grim','dawn');if(clip==='fall')play('idle')}
 crowd();plate();if(GLON)for(const i of [...d.state.room,...d.state.deck.slice(0,4)])if(i!==null&&isM(SC.deck[i]))PUP.load(pic(SC.deck[i]));world.classList.toggle('low',d.state.hp>0&&d.state.hp<=5)});
function leave(n){n.off=true;n.p.w=7;n.p.tx+=F.W*.55;n.p.ta=0;setTimeout(()=>n.remove(),650);extra.add(n);setTimeout(()=>extra.delete(n),650)}

/* ---------- one clock for everything that moves ---------- */
const extra=new Set();let T=0,tp=0,stop_=0,cool=0,runT=0,pan=0,panV=0;
const freeze=ms=>{if(!calm())stop_=Math.max(stop_,ms)};
function label(n){const p=n.p;if(n.atk||n.dead)return;const x=p.x+p.o.x*.6,y=p.ly+(p.y-p.ty);n.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;n.style.opacity=p.a>.995?'':p.a.toFixed(3)}
function css(el,p){el.style.transform=`translate(${p.o.x}px,${p.o.y-(p.hv||0)}px) rotate(${p.o.rot}rad) scale(${p.o.sx},${p.o.sy})`;el.style.opacity=p.ds>0?Math.max(0,1-p.ds):''}
function frame(t){requestAnimationFrame(frame);let dt=Math.min(.05,(t-tp)/1000);tp=t;if(document.hidden||!F)return;if(PUP.bad&&GLON){GLON=false;world.classList.remove('gl')}const still_=calm();if((document.querySelector('dialog[open]:not(#end)'))&&(cool=(cool+1)%30))return;if(still_&&(cool=(cool+1)%8))return;
 if(stop_>0){stop_-=dt*1000;dt*=.06}T+=dt;const live=[...nodes.values(),...extra];
 ME.step(dt,still_);if(!still_){ct+=dt*1000*rate*(clip==='idle'&&G.state.hp<=5?1.5:1);if(xf>0)xf-=dt*1000}
 const E=TIME[clip];if(!HOLD[clip]&&clip!=='idle'&&clip!=='run'&&ct>=E[E.length-1][0])play(NEXT[clip],0,75);if(runT>0&&(runT-=dt*1000)<=0&&clip==='run')play('idle');
 for(const n of live){const p=n.p;if(p.fly)p.hv=still_?0:Math.sin(T*(p.fly&&key(n.card)==='S3'?5:1.7)+p.ph)*p.h*.03;p.step(dt,still_);label(n)}
 if(pan){pan*=Math.exp(-5*dt);if(Math.abs(pan)<.0006)pan=0;const z=1+Math.abs(pan)*.55;for(const b of bgs)b.style.transform=`translate3d(${(pan*F.W*.42).toFixed(2)}px,0,0) scale(${z.toFixed(4)})`}
 if(GLON&&PUP.ok()){PUP.time(still_?0:T);PUP.begin(F.W,F.H);const L=live.map(n=>[n.p.z,n]);L.push([over&&G.state.over==='dead'?5:20,null]);L.sort((a,b)=>a[0]-b[0]);
  for(const [,n] of L){if(!n){drawHero();continue}const f={t:PUP.load(n.p.tex),r:PUP.FULL,q:[0,0,1,1]};if(n.p.halves){for(const h of n.p.halves){h.step(dt,false);PUP.draw(h,f)}}else PUP.draw(n.p,f)}}
 else{css(hmv,ME);for(const n of live)css(n.querySelector('.mv'),n.p)}}
gcv.addEventListener('webglcontextlost',e=>{e.preventDefault();PUP.free();GLON=false;world.classList.remove('gl')});
gcv.addEventListener('webglcontextrestored',()=>{GLON=PUP.init(gcv);world.classList.toggle('gl',GLON)});
requestAnimationFrame(frame);

/* ---------- where numbers pop ---------- */
let spotAt='hero';SC.spot=()=>{if(!F)return{x:100,y:100};const n=acting!==null&&nodes.get(acting);if(spotAt==='mon'&&n&&n.at)return{x:n.at[0],y:n.at[1]-n.at[2]*.6};return{x:F.hx+F.hh*.1,y:F.g-F.hh*.98}};

/* ---------- particles, above everything ---------- */
const cv=mk('canvas');$('fx').append(cv);const cx=cv.getContext('2d');let P=[],raf=0,last=0,mw=0,mh=0;
function spray(n,f){if(calm()||document.hidden)return;for(let i=0;i<n;i++)P.push(Object.assign({t:0,l:.5,r:3,c:'#fff',vx:0,vy:0,g:900,s:1,a:rnd(0,6.3),w:rnd(-9,9)},f(i)));if(P.length>260)P.splice(0,P.length-260);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
const puffs={};function puff(c){if(puffs[c])return puffs[c];const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),h=c.slice(0,7);g.addColorStop(0,c);g.addColorStop(.45,h+(c.length>7?'33':'aa'));g.addColorStop(1,h+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return puffs[c]=e}
function tick(t){const dt=Math.min(.04,(t-last)/1000);last=t;const z=Math.min(2,devicePixelRatio||1);if(mw!==F.W||mh!==F.H||cv.width!==Math.round(F.W*z)){mw=F.W;mh=F.H;cv.width=Math.round(F.W*z);cv.height=Math.round(F.H*z);cv.style.width=F.W+'px';cv.style.height=F.H+'px'}
 cx.setTransform(z,0,0,z,0,0);cx.clearRect(0,0,F.W,F.H);P=P.filter(p=>(p.t+=dt)<p.l);
 for(const p of P){if(p.t<0)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const q=1-p.t/p.l;cx.globalAlpha=Math.min(p.grow?.8:1,q*1.8);cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);
  if(p.k==='line'){cx.rotate(Math.atan2(p.vy,p.vx));cx.fillRect(-p.r*3*q,-p.r*.35,p.r*6*q,p.r*.7)}else if(p.k==='shard'){cx.rotate(p.a);cx.beginPath();cx.moveTo(-p.r,-p.r*.5);cx.lineTo(p.r*.9,-p.r*.2);cx.lineTo(p.r*.1,p.r*.9);cx.fill()}
  else if(p.grow){const r=p.r*(1+(1-q)*p.grow)*1.9;cx.drawImage(puff(p.c),-r,-r,r*2,r*2)}else{const r=p.r*(q*.6+.4),v=Math.min(1.1,Math.hypot(p.vx,p.vy)/420);cx.rotate(Math.atan2(p.vy,p.vx));cx.beginPath();cx.ellipse(0,0,r*(1+v),r/(1+v*.5),0,0,7);cx.fill()}cx.restore()}
 cx.globalAlpha=1;raf=P.length&&!document.hidden?requestAnimationFrame(tick):0;if(!raf){P=[];cx.clearRect(0,0,F.W,F.H)}}
const pick=a=>a[Math.random()*a.length|0],INK={S:['#8d93d8','#c9cdf2','#4a4f8f','#e8e2cf'],C:['#7fae58','#c4d98f','#3f6b35','#b3261e']};
const burst=(x,y,s,n=22,pow=1)=>spray(n,()=>{const a=rnd(-3.0,.2),v=rnd(120,420)*pow;return{x:x+rnd(-14,14),y:y+rnd(-26,26),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.35,.75),r:rnd(3,8)*pow,c:pick(INK[s]),k:Math.random()<.6?'shard':''}});
const blood=(x,y,n)=>spray(n,()=>{const a=rnd(-3.6,-1.9),v=rnd(90,360);return{x,y:y+rnd(-20,20),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.35,.7),r:rnd(2,5.5),c:pick(['#d3202a','#8f1018','#ff5a52'])}});
const sparks=(x,y,n)=>spray(n,()=>{const a=rnd(0,6.3),v=rnd(160,480);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.2,.42),r:rnd(1.6,3.4),c:pick(['#fff3c4','#ffcf5a','#ffffff']),k:'line',g:300}});
const dust=(x,y,n=8)=>spray(n,()=>({x:x+rnd(-24,24),y:y-rnd(0,6),vx:rnd(-70,70),vy:rnd(-50,-8),g:30,l:rnd(.35,.6),r:rnd(5,10),grow:.8,c:pick(['#6d777a55','#9aa3a455','#4b565a66'])}));
const fire=(x0,y0,x1,y1,cold)=>spray(70,i=>{const t=rnd(.3,.5),d=i/70*.26;return{t:-d,x:x0+rnd(-4,4),y:y0+rnd(-4,4),vx:(x1-x0)/t*rnd(.8,1.15),vy:(y1-y0)/t+rnd(-60,60),g:-160,l:rnd(.34,.56),r:rnd(4,11),grow:1,c:pick(cold?['#cfe0ff','#86a8ff','#5a5ad0','#e9f3ff']:['#ffd257','#ff9a2e','#f4511e','#c5281c'])}});
const LIGHT='<svg viewBox="0 0 200 200"><path d="M22 178C40 92 96 34 184 18 118 62 78 108 60 182 52 150 38 152 22 178Z" fill="#fff"/><path d="M40 170C58 104 104 54 172 28 112 74 78 116 60 176Z" fill="FILL"/></svg>';
function arcFx(x,y,s,col,rot=0,flip=1){const e=mk('div','arc',LIGHT.replace('FILL',col));Object.assign(e.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});$('fx').append(e);
 e.firstChild.animate([{transform:`rotate(${rot-34*flip}deg) scale(${.55*flip},.55)`,opacity:0},{transform:`rotate(${rot}deg) scale(${1.05*flip},1.05)`,opacity:1,offset:.35},{transform:`rotate(${rot+16*flip}deg) scale(${1.18*flip},1.18)`,opacity:0}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>e.remove()}
function claws(x,y,s,n=3){const e=mk('div','arc','<svg viewBox="0 0 100 100">'+[...Array(n)].map((_,i)=>`<path d="M${74-i*20} ${6+i*3}Q${52-i*20} 46 ${22+i*3-i*18+18} 96 ${46-i*20} 54 ${68-i*20} ${8+i*3}Z" fill="#ff4238" stroke="#2a0508" stroke-width="2.500"/>`).join('')+'</svg>');Object.assign(e.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});$('fx').append(e);
 e.animate([{clipPath:'inset(0 0 100% 0)',opacity:1},{clipPath:'inset(0 0 0 0)',opacity:1,offset:.35},{clipPath:'inset(0 0 0 0)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>e.remove()}
function shake(p){if(calm())return;world.animate([{transform:'none'},{transform:`translate(${-p}px,${p*.5}px)`},{transform:`translate(${p*.8}px,${-p*.5}px)`},{transform:`translate(${-p*.4}px,${p*.3}px)`},{transform:'none'}],{duration:180+p*14})}
function flash(col,ms=240){if(calm())return;const e=mk('div','flash');e.style.background=col;$('fx').append(e);e.animate([{opacity:.75},{opacity:0}],{duration:ms}).onfinish=()=>e.remove()}

/* ---------- a blow: rogue strikes, monster answers, both land when the number pops ---------- */
const HIT=225,ANSWER=425;
// how each kind of monster throws itself at the rogue: [ms, pose] curves, landing at the same moment
function assault(n,far,down,ms){const p=n.p,h=p.h,k=key(n.card),big=n.card.v>10&&!p.fly&&k!=='C14'&&k!=='S14'&&k!=='C12';n.atk=true;n.classList.add('atk');
 if(k==='S8'){p.move([[ms*.45,{x:h*.05,rot:.05,lean:.06}],[ms*.8,{x:h*.07,rot:.06,lean:.08}],[ms*.92,{x:-h*.05,rot:-.05,lean:-.05}],[ms+240,{x:0,rot:0,lean:0}]]);later(()=>shot(p.x-h*.45,p.y-h*.68,F.hx+F.hh*.1,F.g-F.hh*.6),ms*.78);return}
 if(k==='C14'||k==='S14'){p.move([[ms*.5,{x:h*.07,rot:.07,lean:.05,sy:1.03}],[ms*.85,{x:-h*.16,rot:-.08,lean:-.1}],[ms+80,{x:-h*.18,rot:-.08,lean:-.1}],[ms+420,{x:0,rot:0,lean:0,sy:1}]]);later(()=>fire(p.x-h*.42,p.y-h*.5,F.hx,F.g-F.hh*.5,k==='S14'),ms*.6);return}
 if(p.fly){p.move([[ms*.42,{x:h*.16,y:-h*.16,rot:.16}],[ms*.74,{x:far*.5,y:-h*.06,rot:-.1,sx:1.06}],[ms,{x:far,y:down,rot:-.24,sx:1.1,sy:.95}],[ms+90,{x:far*.96,y:down*.9,rot:-.12,sx:.96,sy:1.04}],[ms+480,{x:0,y:0,rot:0,sx:1,sy:1}]]);return}
 if(big){p.move([[ms*.5,{x:h*.07,rot:.1,lean:.07,sy:1.04,sx:.98}],[ms*.72,{x:far*.25,rot:.06,lean:.05}],[ms,{x:far*.86,y:down,rot:-.16,lean:-.12,sy:.96,sx:1.03}],[ms+90,{x:far*.84,rot:-.13,lean:-.1,sy:.98,sx:1.02}],[ms+520,{x:0,y:0,rot:0,lean:0,sx:1,sy:1}]]);return}
 p.move([[ms*.45,{x:h*.1,rot:.07,sx:1.07,sy:.9,lean:.05}],[ms*.75,{x:far*.55,y:down*.5-h*.14,rot:.05,sx:.97,sy:1.06,lean:-.03}],[ms,{x:far,y:down,rot:-.14,sx:1.08,sy:.95,lean:-.08}],[ms+90,{x:far*.95,y:down,rot:-.09,sx:.98,sy:1.02,lean:-.04}],[ms+480,{x:0,y:0,rot:0,sx:1,sy:1,lean:0}]])}
function shot(x,y,x1,y1){const e=mk('div','bolt'),a=Math.atan2(y1-y,x1-x),d=Math.hypot(x1-x,y1-y);$('fx').append(e);e.animate([{transform:`translate(${x}px,${y}px) rotate(${a}rad) scaleX(.6)`,opacity:.6},{transform:`translate(${x1}px,${y1}px) rotate(${a}rad) scaleX(1.25)`,opacity:1}],{duration:Math.min(120,40+d*.3),easing:'linear'}).onfinish=()=>e.remove()}
SC.on('act',e=>{const c=e.card;acting=isM(c)?e.id:null;spotAt=e.amount===0&&isM(c)?'mon':'hero';if(!F||calm())return;
 if(e.kind==='weapon'||e.kind==='bare'){const n=nodes.get(e.id);if(!n)return;n.style.zIndex=60;const p=n.p,[mx,my,mhh]=n.at,dx=Math.max(20,mx-F.hx-F.hh*.95),hitY=my-mhh*.5,back=e.amount<0;p.z=30;
  runT=0;play('strike');ME.move([[95,{x:-F.hh*.07,lean:-.03,sy:.985}],[HIT,{x:dx,lean:.05,sy:1}],[HIT+70,{x:dx*1.03,lean:.04}],[HIT+110,{x:dx*.98,lean:.02}],[HIT+430,{x:0,lean:0}]]);dust(F.hx-F.hh*.2,F.g,5);
  later(()=>{const s=Math.min(F.hh*1.3,mhh*1.25+30);
   if(e.kind==='weapon'){const w=mk('img','wpn');w.src=pic(SC.deck[e.weaponId]);w.alt='';const z=F.hh*(.42+.045*SC.deck[e.weaponId].v);Object.assign(w.style,{height:z+'px',left:mx-z*.7+'px',top:hitY-z*.75+'px'});$('fx').append(w);
     w.animate(arcKeys(z),{duration:300,easing:'linear'}).onfinish=()=>w.remove();arcFx(mx,hitY,s,SC.deck[e.weaponId].v>8?'#ff7a4a':'#bfe4ff',20)}
   else arcFx(mx-mhh*.1,hitY,s*.8,'#ffe2a8',30)},HIT-95);
  later(()=>{freeze(45);sparks(mx-mhh*.1,hitY,e.kind==='weapon'?14:8);p.fl=.85;p.fs=10;p.fc=[1,.97,.9];
    if(back){}else p.move([[45,{x:mhh*.09,rot:.09,lean:.08,sx:.95}],[260,{x:0,rot:0,lean:0,sx:1}]])},HIT);
  later(()=>{if(clip==='strike')play('back',0,60)},HIT+105);
  if(back)later(()=>assault(n,F.hx+F.hh*.38+mhh*p.asp*.3-mx,F.g-my,ANSWER-HIT+45),HIT-45);
  return back?ANSWER:HIT+10}
 if(e.kind==='equip'){const w=mk('img','wpn');w.src=pic(c);w.alt='';const z=F.hh*.62;Object.assign(w.style,{height:z+'px',left:F.hx-z*.45+'px',top:F.g-F.hh-z*.55+'px'});$('fx').append(w);
  w.animate([{transform:'translateY(26px) scale(.35) rotate(-24deg)',opacity:0},{transform:'translateY(-9px) scale(1.12) rotate(4deg)',opacity:1,offset:.27,easing:'ease-in-out'},{transform:'translateY(-4px) scale(1.02) rotate(0deg)',opacity:1,offset:.62,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translateY(${F.hh*.62}px) scale(.3) rotate(18deg)`,opacity:0}],{duration:860,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>w.remove();
  ME.move([[150,{sy:.965,sx:1.02}],[380,{sy:1.03,sx:.985,lean:.02}],[760,{sy:1,sx:1,lean:0}]]);later(()=>{sparks(F.hx,F.g-F.hh*1.05,16);ME.glow=.8;ME.gc=[1,.9,.6]},180)}});
// a swing sampled along a true arc, so the blade sweeps instead of tilting between a few poses
function arcKeys(){const o=[];for(let i=0;i<=14;i++){const t=i/14,q=t<.55?Math.pow(t/.55,2)*.72:.72+(1-Math.pow(1-(t-.55)/.45,2))*.28;o.push({transform:`rotate(${-105+178*q}deg) scale(${(.82+.28*Math.sin(Math.PI*t)).toFixed(3)})`,opacity:t<.14?t/.14:t>.66?(1-t)/.34:1})}return o}
function die(n,c,hard,cutIt){n.dead=true;nodes.forEach((v,k)=>{if(v===n)nodes.delete(k)});const p=n.p,h=p.h,x=p.x+p.o.x,y=p.y+p.o.y;n.classList.add('dying');
 burst(x,y-h*.5,c.s,hard?30:20,hard?1.2:1);dust(x,p.gy,8);if(calm()){n.remove();return}
 extra.add(n);setTimeout(()=>{extra.delete(n);n.remove()},900);p.fl=Math.max(p.fl,hard?.6:.4);p.fs=7;p.fc=[1,.97,.9];p.shadow=0;
 if(cutIt&&GLON){const mkh=s=>{const q=new PUP.Puppet({...p,o:{...p.o},dg:{...p.dg},dr:1.5,ds:0,dying:true,shadow:0,z:p.z,tr:null,cut:[.55,.835,.55*p.asp*.5+.835*.5,s]});q.tx=p.x;q.ty=p.y;q.ds=-.12;return q};
  const a=mkh(-1),b=mkh(1);a.move([[240,{x:p.o.x+h*.1,y:p.o.y-h*.07,rot:p.o.rot+.12}],[700,{x:p.o.x+h*.2,y:p.o.y+h*.06,rot:p.o.rot+.42}]],true);b.move([[240,{x:p.o.x+h*.03,y:p.o.y+h*.02,rot:p.o.rot-.03}],[700,{x:p.o.x+h*.05,y:p.o.y+h*.1,rot:p.o.rot-.12}]],true);p.halves=[a,b]}
 else{p.dying=true;p.dr=1.55;p.ds=-.1;p.move([[170,{x:p.o.x+h*.24,y:p.o.y-h*.1,rot:p.o.rot+.22,sx:1,sy:1}],[700,{x:p.o.x+h*.48,y:p.o.y+h*.05,rot:p.o.rot+.62}]],true)}
 for(let i=1;i<5;i++)later(()=>spray(5,()=>({x:x+rnd(-.3,.3)*h,y:y-rnd(.1,.8)*h,vx:rnd(-14,14),vy:rnd(-70,-24),g:-46,l:rnd(.5,1),r:rnd(1.5,3.4),c:pick(c.s==='S'?['#8fb0ff','#dfe6ff']:['#b8f06a','#eaffc0'])})),i*95)}
SC.on('resolved',e=>{$('pop').classList.toggle('word',e.amount===0);const id=e.id,n=nodes.get(id),c=e.card;acting=null;if(!F)return;
 if(e.kind==='weapon'||e.kind==='bare'){const d=-e.amount,x=F.hx,y=F.g-F.hh*.55;
  if(d>0){if(!calm()){const k=Math.min(1,.35+d*.06);play('hurt',0,45);freeze(30+d*3);ME.fl=.55;ME.fs=5;ME.fc=[1,.3,.25];ME.move([[70,{x:-F.hh*.16*k,rot:-.09*k,lean:-.06*k,sx:.97,sy:1.01}],[190,{x:-F.hh*.2*k,rot:-.07*k,lean:-.05*k,sx:1,sy:1}],[560,{x:0,rot:0,lean:0}]]);
    claws(x,y,F.hh*(.6+.025*d),c.v>10?4:3);blood(x,y,6+d*2);shake(Math.min(13,2+d*.8));if(d>=8)flash('radial-gradient(transparent 45%,#b0121a)',420);if(!e.lethal)later(()=>{if(clip==='hurt'&&!over)play('unhurt',0,40)},250)}}
  else if(!calm()){const s=mk('img','wpn');s.src='img/6e4fc4b1/i-shield.webp';s.alt='';const z=F.hh*.44;Object.assign(s.style,{height:z+'px',left:x+F.hh*.12+'px',top:y-z/2+'px'});$('fx').append(s);s.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.16)',opacity:1,offset:.28},{transform:'scale(.98)',opacity:1,offset:.46},{transform:'scale(1)',opacity:1,offset:.6},{transform:'scale(1.05)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>s.remove()}
  if(n&&!e.lethal)die(n,c,e.kind==='bare',e.kind==='weapon');else if(n){n.atk=false}}
 if(e.kind==='drink'&&e.amount>0&&!calm()){ME.glow=1;ME.gc=[1,.75,.6];ME.move([[170,{lean:-.045,sy:1.02}],[420,{lean:-.03,sy:1.03,sx:.985}],[820,{lean:0,sy:1,sx:1}]]);for(let i=0;i<5;i++)later(()=>spray(6,()=>({x:F.hx+rnd(-40,40),y:F.g-rnd(0,F.hh*.7),vx:rnd(-8,8),vy:rnd(-130,-50),g:-30,l:rnd(.5,.95),r:rnd(2,4.5),c:pick(['#ff6a6a','#ffd0c4','#9df0b4'])})),i*70)}});
SC.on('hp',({from,to})=>{if(calm())return;if(to<from)gh.animate([{transform:`scaleX(${from/20})`},{transform:`scaleX(${from/20})`,offset:.4},{transform:`scaleX(${to/20})`}],{duration:700,easing:'ease-in-out'});else fill.animate([{transform:`scaleX(${from/20})`},{transform:`scaleX(${to/20})`}],{duration:420,easing:'ease-out'})});

/* ---------- moving through the dungeon ---------- */
// the rogue jogs on the spot while the hall slides past him and slows to a stop
const walk=ms=>{if(calm())return;if(clip!=='run')play('run');runT=ms;pan=1};
SC.on('deal',()=>walk(560));
SC.on('avoid',()=>{if(calm()||!F)return;for(const n of nodes.values()){n.classList.add('gone')}const out=-F.hx-F.hh*.9;play('run');runT=0;rate=1.15;ME.move([[60,{sx:.1}],[120,{sx:-1,x:0}],[450,{sx:-1,x:out}],[470,{sx:1,x:out}],[490,{sx:1,x:out}],[1040,{sx:1,x:0}]]);later(()=>{if(clip==='run')runT=1},1000);dust(F.hx,F.g,9);later(()=>dust(F.hx*.5,F.g,7),240);return 780});
SC.on('start',()=>{over=false;acting=null;for(const t of timers)clearTimeout(t);timers.clear();for(const n of nodes.values())n.remove();nodes.clear();mob.replaceChildren();extra.clear();ME.tr=null;ME.fl=0;hero.classList.remove('fallen');world.classList.remove('grim','dawn');if(!calm()&&F){const out=-F.hx-F.hh*.9;play('run',0,1);ME.o.x=out;ME.move([[260,{x:out}],[860,{x:0}]])}else play('idle',0,0)});
SC.on('undo',()=>{acting=null;for(const t of timers)clearTimeout(t);timers.clear();ME.tr=null;for(const n of nodes.values()){n.atk=false;n.classList.remove('atk');n.p.tr=null}play('idle')});
SC.on('dead',e=>{over=true;hero.classList.add('fallen');world.classList.add('grim');later(()=>play('fall',0,60),calm()?0:260);const n=nodes.get(e.killer);if(n&&!calm()){n.style.zIndex=70;n.p.w=3.2;n.p.tx-=F.W*.08;n.p.th*=1.14;later(()=>n.p.move([[380,{sy:1.05,lean:-.04}],[900,{sy:1.02,lean:-.06,rot:-.03}]],true),420)}return calm()?0:1950});
SC.on('win',()=>{over=true;world.classList.add('dawn');if(!calm()){spray(50,()=>({x:rnd(0,F.W),y:rnd(-F.H*.6,0),vx:rnd(-20,20),vy:rnd(60,160),g:60,l:rnd(1.2,2.2),r:rnd(2.5,5),c:pick(['#ffd35a','#fff0b8','#d99a2b']),k:'shard'}))}return calm()?0:1300});

/* ---------- slow motes in the air ---------- */
const am=mk('canvas');am.className='motes';world.append(am);const ac=am.getContext('2d');let M=[],mt=0,skip=0;
function motes(t){requestAnimationFrame(motes);if(document.hidden||!F||calm()||document.querySelector('dialog[open]'))return;const dt=Math.min(.08,(t-mt)/1000);mt=t;if(am.width!==Math.round(F.W)||am.height!==Math.round(F.T)){am.width=Math.round(F.W);am.height=Math.round(F.T);M=[...Array(26)].map(()=>({x:rnd(0,F.W),y:rnd(0,F.T),v:rnd(6,20),p:rnd(0,6),r:rnd(.8,2)}))}
 const col=['#ffb35e','#a6f2c0','#ff7a3a'][zone]||'#fff',up=zone===2?2.2:zone===0?1:-.35;ac.clearRect(0,0,am.width,am.height);ac.fillStyle=col;for(const m of M){m.p+=dt;m.y-=m.v*up*dt;m.x+=Math.sin(m.p)*8*dt;if(m.y<-4)m.y=F.T;if(m.y>F.T+4)m.y=0;ac.globalAlpha=.25+.45*Math.abs(Math.sin(m.p*.9));ac.beginPath();ac.arc(m.x,m.y,m.r,0,7);ac.fill()}}
requestAnimationFrame(motes);
// fetch the rest of the pictures while the title is up, so nobody pops in late
addEventListener('load',()=>{if(GLON)(async()=>{PUP.load('img/6e4fc4b1/hero.webp');for(let i=0;i<RG.n;i++)await PUP.load(`img/6e4fc4b1/rogue${i}.webp`,false).wait})();const q=[];for(const s of 'SCDH')for(let v=2;v<=(s==='S'||s==='C'?14:10);v++)q.push(pic({s,v}));q.push('img/6e4fc4b1/bg1.webp','img/6e4fc4b1/bg2.webp');const nx=()=>{const u=q.shift();if(!u)return;const i=new Image();i.onload=i.onerror=nx;i.src=u};nx();nx();nx()});
}
