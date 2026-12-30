// The battle scene: painted room, the rogue on the left, the room's monsters on the right, and every blow between them.
{
const $=i=>document.getElementById(i),calm=()=>SC.calm(),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e},rnd=(a,b)=>a+Math.random()*(b-a);
const {pic,name}=CARDART,isM=c=>c.s==='S'||c.s==='C',FLY={S3:1,S4:1,S6:1,S9:1,S12:1},key=c=>c.s+c.v;
const stage=$('stage'),world=mk('div');world.id='world';$('ambient').before(world);
world.innerHTML='<div class="bg"></div><div class="bg"></div><div class="fog"></div>';
const bgs=[...world.querySelectorAll('.bg')],mob=mk('div');mob.id='mob';
const hero=mk('div','hero','<i class="sh"></i><div class="mv"><div class="br"><img class="p on" src="img/d097e173/hero.webp" alt=""><img class="p" src="img/d097e173/hero-hit.webp" alt=""><img class="p" src="img/d097e173/hero-hurt.webp" alt=""></div></div><div class="pl"><div id="hpbar"><i class="gh"></i><i class="fill"></i><i class="pv"></i><b></b></div><div class="kit"></div></div>');
world.append(hero,mob);
const mv=hero.querySelector('.mv'),poses=[...hero.querySelectorAll('.p')],fill=hero.querySelector('.fill'),gh=hero.querySelector('.gh'),pv=hero.querySelector('.pv'),hpt=hero.querySelector('#hpbar b'),kit=hero.querySelector('.kit');
const R={hero:[395/460,1],hit:[623/460,412/460],hurt:[395/460,434/460]};
let G=null,F=null,zone=-1,nodes=new Map(),timers=new Set(),acting=null,fresh=false,over=false,leaving=0;
const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t};
function pose(i){poses.forEach((p,k)=>p.classList.toggle('on',k===i))}

/* ---------- sizes: everything hangs off the ground line ---------- */
function measure(d){const {W,H,tableTop:T}=d,wide=W/H>1.2,plate=wide?24:44,g=T-plate,sky=wide?20:24,tall=Math.max(60,g-sky),hh=Math.min(tall*(wide?.9:.74),W*(wide?.3:.42),330),hx=wide?W*.24:Math.max(hh*.44,W*.2),x0=wide?W*.42:W*.4,x1=W-(wide?14:4);
 return{W,H,T,g,sky,tall,hh,hx,x0,x1,wide,pw:Math.min(150,hh*(wide?.8:.86))}}
function lay(){const h=Math.max(F.W*.78,F.H*(F.wide?1:.86)),top=Math.min(0,F.g-F.tall*.1-h*.59);
 for(const b of bgs)Object.assign(b.style,{top:top+'px',height:h+'px',width:h*4/3+'px',left:(F.W-h*4/3)/2+'px'});
 world.style.setProperty('--floor',Math.min(F.H,F.T+(F.wide?10:40))+'px');
 hero.style.transform=`translate(${F.hx}px,${F.g}px)`;hero.style.setProperty('--h',F.hh+'px');hero.style.setProperty('--pw',F.pw+'px')}
const SPOT={1:[[.52,0]],2:[[.24,0],[.74,.55]],3:[[.17,.05],[.5,1],[.82,.15]],4:[[.13,.1],[.39,1],[.64,0],[.88,.9]]},SIZE={1:1,2:.8,3:.68,4:.6};
function heightOf(c){const k=(c.v-2)/12;return F.tall*(c.v>10?.74+.06*(c.v-10):.36+.36*k)}
function monster(id){const c=SC.deck[id],n=mk('div','mon'+(FLY[key(c)]?' fly':'')+(c.v>10?' boss':''),`<i class="sh"></i><div class="mv"><div class="br"><img src="${pic(c)}" alt="" draggable="false"></div></div><div class="int"><img src="img/d097e173/i-sword.webp" alt=""><b></b></div><div class="mb"><i></i><b>${c.v}</b></div>`);
 n.style.setProperty('--dl',-(id*37%40)/10+'s');n.onclick=e=>{e.stopPropagation();SC.pick&&SC.pick(id)};mob.append(n);n.card=c;return n}
function crowd(enter){const S=G.state,ids=S.room.filter(i=>i!==null&&isM(SC.deck[i])),chosen=G.sel>=0&&S.room[G.sel]!==null&&isM(SC.deck[S.room[G.sel]])?S.room[G.sel]:null;
 for(const [id,n] of nodes)if(!ids.includes(id)&&id!==acting&&!(S.over==='dead'&&id===S.killer)){nodes.delete(id);if(!n.dead){n.classList.add('gone');setTimeout(()=>n.remove(),320)}}
 const show=ids.filter(i=>i!==acting),sp=SPOT[show.length]||[],sz=SIZE[show.length]||1,ZW=F.x1-F.x0;
 // big ones stand at the back
 const order=[...show].sort((a,b)=>SC.deck[a].v-SC.deck[b].v),slots=sp.map((q,i)=>[q,i]).sort((a,b)=>a[0][1]-b[0][1]);
 order.forEach((id,i)=>{let n=nodes.get(id);const isNew=!n;if(isNew){n=monster(id);nodes.set(id,n)}
  const c=n.card,pick=id===chosen,[q]=slots[i];let hgt=heightOf(c)*(pick?1:sz*(1-.1*q[1])),im=n.querySelector('.br img');
  let x=F.x0+ZW*q[0],y=F.g-(FLY[key(c)]?F.tall*.07:0)-q[1]*F.tall*.13;const maxW=ZW*(pick?.98:show.length>2?.5:show.length>1?.66:.98);
  if(pick){x=F.x0+ZW*.54;y=F.g-(FLY[key(c)]?F.tall*.05:0)}
  n.style.setProperty('--h',hgt.toFixed(1)+'px');n.style.setProperty('--mw',maxW.toFixed(1)+'px');
  const go=()=>{n.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;n.style.opacity=''};
  n.style.zIndex=pick?50:10+Math.round((1-q[1])*10)+i;n.classList.toggle('pick',pick);n.classList.toggle('dim',chosen!==null&&!pick);n.at=[x,y,hgt];
  if(isNew&&!calm()){n.style.transition='none';n.style.transform=`translate(${x+70}px,${y}px)`;n.style.opacity=0;void n.offsetWidth;n.style.transition='';setTimeout(go,40+i*70)}else go();
  const d=G.cost(id),t=n.querySelector('.int');t.dataset.k=d>=S.hp?'dead':d===0?'none':'hurt';t.firstChild.src=`img/d097e173/i-${d>=S.hp?'skull':d===0?'shield':'sword'}.webp`;t.lastChild.textContent=d;
  n.querySelector('.mb i').style.transform=`scaleX(${c.v?d/c.v:0})`})}
function plate(){const S=G.state,p=G.preview;fill.style.transform=`scaleX(${S.hp/20})`;gh.style.transform=`scaleX(${S.hp/20})`;hpt.textContent=`${S.hp}/20`;
 const a=Math.max(0,p<0?S.hp+p:S.hp),b=Math.min(20,p<0?S.hp:S.hp+p);pv.className='pv '+(p<0?'lose':p>0?'gain':'');pv.style.left=a*5+'%';pv.style.width=(b-a)*5+'%';
 if(S.weapon===null){kit.innerHTML='';return}const w=SC.deck[S.weapon],k=S.slain.length;const h=`<img src="${pic(w)}" alt=""><b>${w.v}</b>`;if(kit.dataset.w!==h){kit.dataset.w=h}kit.innerHTML=h}
SC.on('draw',d=>{const first=!G;G=d;F=measure(d);lay();const z=d.progress<.36?0:d.progress<.69?1:2;
 if(z!==zone){const on=bgs.find(b=>b.classList.contains('on')),nx=bgs.find(b=>b!==on);nx.style.backgroundImage=`url(img/d097e173/bg${z}.webp)`;nx.classList.add('on');on&&on.classList.remove('on');zone=z;world.dataset.z=z;const m=new Image();m.src=`img/d097e173/bg${Math.min(2,z+1)}.webp`}
 if(!d.state.over){over=false;hero.classList.remove('fallen');world.classList.remove('grim','dawn')}
 crowd();plate();world.classList.toggle('low',d.state.hp>0&&d.state.hp<=5)});

/* ---------- where numbers pop ---------- */
let spotAt='hero';SC.spot=()=>{if(!F)return{x:100,y:100};const n=acting!==null&&nodes.get(acting);if(spotAt==='mon'&&n&&n.at)return{x:n.at[0],y:n.at[1]-n.at[2]*.6};return{x:F.hx+F.hh*.1,y:F.g-F.hh*.98}};

/* ---------- particles, above everything ---------- */
const cv=mk('canvas');$('fx').append(cv);const cx=cv.getContext('2d');let P=[],raf=0,last=0,mw=0,mh=0;
function spray(n,f){if(calm()||document.hidden)return;for(let i=0;i<n;i++)P.push(Object.assign({t:0,l:.5,r:3,c:'#fff',vx:0,vy:0,g:900,s:1,a:rnd(0,6.3),w:rnd(-9,9)},f(i)));if(P.length>260)P.splice(0,P.length-260);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(t){const dt=Math.min(.04,(t-last)/1000);last=t;const z=Math.min(2,devicePixelRatio||1);if(mw!==F.W||mh!==F.H||cv.width!==Math.round(F.W*z)){mw=F.W;mh=F.H;cv.width=Math.round(F.W*z);cv.height=Math.round(F.H*z);cv.style.width=F.W+'px';cv.style.height=F.H+'px'}
 cx.setTransform(z,0,0,z,0,0);cx.clearRect(0,0,F.W,F.H);P=P.filter(p=>(p.t+=dt)<p.l);
 for(const p of P){if(p.t<0)continue;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const q=1-p.t/p.l;cx.globalAlpha=Math.min(p.grow?.8:1,q*1.8);cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);
  if(p.k==='line'){cx.rotate(Math.atan2(p.vy,p.vx));cx.fillRect(-p.r*3*q,-p.r*.35,p.r*6*q,p.r*.7)}else if(p.k==='shard'){cx.rotate(p.a);cx.beginPath();cx.moveTo(-p.r,-p.r*.5);cx.lineTo(p.r*.9,-p.r*.2);cx.lineTo(p.r*.1,p.r*.9);cx.fill()}
  else{const r=p.r*(p.grow?1+(1-q)*p.grow:q*.6+.4);cx.beginPath();cx.arc(0,0,r,0,7);cx.fill()}cx.restore()}
 cx.globalAlpha=1;raf=P.length&&!document.hidden?requestAnimationFrame(tick):0;if(!raf){P=[];cx.clearRect(0,0,F.W,F.H)}}
const pick=a=>a[Math.random()*a.length|0],INK={S:['#8d93d8','#c9cdf2','#4a4f8f','#e8e2cf'],C:['#7fae58','#c4d98f','#3f6b35','#b3261e']};
const burst=(x,y,s,n=22,pow=1)=>spray(n,()=>{const a=rnd(-3.0,.2),v=rnd(120,420)*pow;return{x:x+rnd(-14,14),y:y+rnd(-26,26),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.35,.75),r:rnd(3,8)*pow,c:pick(INK[s]),k:Math.random()<.6?'shard':''}});
const blood=(x,y,n)=>spray(n,()=>{const a=rnd(-3.6,-1.9),v=rnd(90,360);return{x,y:y+rnd(-20,20),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.35,.7),r:rnd(2,5.5),c:pick(['#d3202a','#8f1018','#ff5a52'])}});
const sparks=(x,y,n)=>spray(n,()=>{const a=rnd(0,6.3),v=rnd(160,480);return{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.2,.42),r:rnd(1.6,3.4),c:pick(['#fff3c4','#ffcf5a','#ffffff']),k:'line',g:300}});
const dust=(x,y,n=8)=>spray(n,()=>({x:x+rnd(-24,24),y:y-rnd(0,6),vx:rnd(-70,70),vy:rnd(-50,-8),g:30,l:rnd(.35,.6),r:rnd(5,10),grow:.8,c:pick(['#6d777a55','#9aa3a455','#4b565a66'])}));
const fire=(x0,y0,x1,y1)=>spray(70,i=>{const t=rnd(.3,.5),d=i/70*.26;return{t:-d,x:x0+rnd(-4,4),y:y0+rnd(-4,4),vx:(x1-x0)/t*rnd(.8,1.15),vy:(y1-y0)/t+rnd(-60,60),g:-160,l:rnd(.34,.56),r:rnd(4,11),grow:1,c:pick(['#ffd257','#ff9a2e','#f4511e','#c5281c'])}});
const LIGHT='<svg viewBox="0 0 200 200"><path d="M22 178C40 92 96 34 184 18 118 62 78 108 60 182 52 150 38 152 22 178Z" fill="#fff"/><path d="M40 170C58 104 104 54 172 28 112 74 78 116 60 176Z" fill="FILL"/></svg>';
function arcFx(x,y,s,col,rot=0,flip=1){const e=mk('div','arc',LIGHT.replace('FILL',col));Object.assign(e.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});$('fx').append(e);
 e.firstChild.animate([{transform:`rotate(${rot-34*flip}deg) scale(${.55*flip},.55)`,opacity:0},{transform:`rotate(${rot}deg) scale(${1.05*flip},1.05)`,opacity:1,offset:.35},{transform:`rotate(${rot+16*flip}deg) scale(${1.18*flip},1.18)`,opacity:0}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>e.remove()}
function claws(x,y,s,n=3){const e=mk('div','arc','<svg viewBox="0 0 100 100">'+[...Array(n)].map((_,i)=>`<path d="M${74-i*20} ${6+i*3}Q${52-i*20} 46 ${22+i*3-i*18+18} 96 ${46-i*20} 54 ${68-i*20} ${8+i*3}Z" fill="#ff4238" stroke="#2a0508" stroke-width="2.500"/>`).join('')+'</svg>');Object.assign(e.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});$('fx').append(e);
 e.animate([{clipPath:'inset(0 0 100% 0)',opacity:1},{clipPath:'inset(0 0 0 0)',opacity:1,offset:.35},{clipPath:'inset(0 0 0 0)',opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>e.remove()}
function shake(p){if(calm())return;world.animate([{transform:'none'},{transform:`translate(${-p}px,${p*.5}px)`},{transform:`translate(${p*.8}px,${-p*.5}px)`},{transform:`translate(${-p*.4}px,${p*.3}px)`},{transform:'none'}],{duration:180+p*14})}
function flash(col,ms=240){if(calm())return;const e=mk('div','flash');e.style.background=col;$('fx').append(e);e.animate([{opacity:.75},{opacity:0}],{duration:ms}).onfinish=()=>e.remove()}
const slide=(el,kf,o)=>el.animate(kf,o);

/* ---------- a blow: rogue strikes, monster answers, both land when the number pops ---------- */
let heroAnim=null;const stop=()=>{heroAnim&&heroAnim.cancel();heroAnim=null};
SC.on('act',e=>{const c=e.card;acting=isM(c)?e.id:null;spotAt=e.amount===0&&isM(c)?'mon':'hero';if(!F||calm())return;
 if(e.kind==='weapon'||e.kind==='bare'){const n=nodes.get(e.id);if(!n)return;n.style.zIndex=60;const [mx,my,mhh]=n.at,dx=Math.max(20,mx-F.hx-F.hh*.62),hitY=my-mhh*.5,back=e.amount<0;
  stop();pose(1);heroAnim=slide(mv,[{transform:'translate(0,0)'},{transform:`translate(${-F.hh*.06}px,0)`,offset:.12},{transform:`translate(${dx}px,0)`,offset:.42,easing:'ease-out'},{transform:`translate(${dx*.92}px,0)`,offset:.6},{transform:'translate(0,0)'}],{duration:430,easing:'cubic-bezier(.5,0,.3,1)'});
  later(()=>{const s=Math.min(F.hh*1.25,mhh*1.25+30);
   if(e.kind==='weapon'){const w=mk('img','wpn');w.src=pic(SC.deck[e.weaponId]);w.alt='';const z=F.hh*(.42+.045*SC.deck[e.weaponId].v);Object.assign(w.style,{height:z+'px',left:mx-z*.7+'px',top:hitY-z*.75+'px'});$('fx').append(w);
     w.animate([{transform:'rotate(-95deg) scale(.7)',opacity:0},{transform:'rotate(-60deg) scale(1)',opacity:1,offset:.2},{transform:'rotate(48deg) scale(1.08)',opacity:1,offset:.62},{transform:'rotate(66deg) scale(1)',opacity:0}],{duration:270,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>w.remove();
     arcFx(mx,hitY,s,SC.deck[e.weaponId].v>8?'#ff7a4a':'#bfe4ff',20)}
   else{const w=mk('img','wpn');w.src='img/d097e173/i-fist.webp';w.alt='';const z=F.hh*.36;Object.assign(w.style,{height:z+'px',left:mx-z/2+'px',top:hitY-z/2+'px'});$('fx').append(w);w.animate([{transform:'translateX(-40px) scale(.5) scaleX(-1)',opacity:0},{transform:'scale(1.25) scaleX(-1)',opacity:1,offset:.45},{transform:'scale(1.35) scaleX(-1)',opacity:0}],{duration:240}).onfinish=()=>w.remove()}},70);
  later(()=>{sparks(mx-mhh*.1,hitY,e.kind==='weapon'?12:7);const im=n.querySelector('.br');im.animate([{filter:'none',transform:'none'},{filter:'brightness(3) saturate(0)',transform:'translateX(9px) rotate(4deg)',offset:.3},{filter:'none',transform:'none'}],{duration:190})},150);
  if(back)later(()=>{const far=F.hx+F.hh*.42-mx;n.classList.add('atk');if(key(c)==='C14')fire(mx-mhh*.42,my-mhh*.52,F.hx,F.g-F.hh*.5);
    n.mvA=slide(n.querySelector('.mv'),[{transform:'none'},{transform:`translate(${mhh*.1}px,0) rotate(5deg)`,offset:.18},{transform:`translate(${far}px,${F.g-my}px) rotate(-7deg)`,offset:.48,easing:'ease-out'},{transform:'none'}],{duration:330,easing:'cubic-bezier(.5,0,.4,1)'})},100);
  return back?240:200}
 if(e.kind==='equip'){const w=mk('img','wpn');w.src=pic(c);w.alt='';const z=F.hh*.62;Object.assign(w.style,{height:z+'px',left:F.hx-z*.45+'px',top:F.g-F.hh-z*.55+'px'});$('fx').append(w);
  w.animate([{transform:'translateY(18px) scale(.4)',opacity:0},{transform:'translateY(-6px) scale(1.12)',opacity:1,offset:.25},{transform:'translateY(0) scale(1)',opacity:1,offset:.7},{transform:`translateY(${F.hh*.5}px) scale(.35)`,opacity:0}],{duration:820,easing:'ease-out'}).onfinish=()=>w.remove();later(()=>sparks(F.hx,F.g-F.hh*1.05,16),180)}});
function die(n,c,hard){n.dead=true;nodes.forEach((v,k)=>{if(v===n)nodes.delete(k)});const [x,y,h]=n.at;n.classList.add('dying');const im=n.querySelector('.br'),src=n.querySelector('.br img');
 burst(x,y-h*.5,c.s,hard?34:22,hard?1.25:1);dust(x,y,8);
 if(calm()){n.remove();return}
 const a=src.cloneNode(),b=src.cloneNode();a.className='ha';b.className='hb';im.append(a,b);src.style.opacity=0;
 a.animate([{transform:'none',opacity:1},{transform:'translate(-16px,-10px) rotate(-9deg)',opacity:1,offset:.45},{transform:'translate(-34px,16px) rotate(-22deg)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.5,1)',fill:'forwards'});
 b.animate([{transform:'none',opacity:1},{transform:'translate(14px,6px) rotate(6deg)',opacity:1,offset:.45},{transform:'translate(30px,34px) rotate(16deg)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.5,1)',fill:'forwards'});setTimeout(()=>n.remove(),540)}
SC.on('resolved',e=>{$('pop').classList.toggle('word',e.amount===0);const id=e.id,n=nodes.get(id),c=e.card;acting=null;if(!F)return;
 if(e.kind==='weapon'||e.kind==='bare'){const d=-e.amount,x=F.hx,y=F.g-F.hh*.55;
  if(d>0){if(!calm()){pose(2);stop();heroAnim=slide(mv,[{transform:'none'},{transform:`translate(${-Math.min(30,8+d*1.6)}px,0) rotate(${-Math.min(9,2+d*.5)}deg)`,offset:.2},{transform:'none'}],{duration:380,easing:'ease-out'});claws(x,y,F.hh*(.6+.025*d),c.v>10?4:3);blood(x,y,6+d*2);shake(Math.min(13,2+d*.8));if(d>=8)flash('radial-gradient(transparent 45%,#b0121a)',360)}}
  else{if(!calm()){const s=mk('img','wpn');s.src='img/d097e173/i-shield.webp';s.alt='';const z=F.hh*.44;Object.assign(s.style,{height:z+'px',left:x+F.hh*.12+'px',top:y-z/2+'px'});$('fx').append(s);s.animate([{transform:'scale(.5)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.3},{transform:'scale(1)',opacity:1,offset:.6},{transform:'scale(1)',opacity:0}],{duration:460}).onfinish=()=>s.remove()}}
  if(n&&!e.lethal){n.mvA&&n.mvA.cancel();die(n,c,e.kind==='bare')}later(()=>{if(!over)pose(0)},e.amount<0?330:170)}
 if(e.kind==='drink'&&e.amount>0&&!calm()){mv.animate([{filter:'none'},{filter:'brightness(1.7) saturate(1.3)',offset:.3},{filter:'none'}],{duration:620});spray(18,()=>({x:F.hx+rnd(-40,40),y:F.g-rnd(0,F.hh*.7),vx:rnd(-8,8),vy:rnd(-130,-50),g:-30,l:rnd(.5,.95),r:rnd(2,4.5),c:pick(['#ff6a6a','#ffd0c4','#9df0b4'])}))}});
SC.on('hp',({from,to})=>{if(calm())return;if(to<from)gh.animate([{transform:`scaleX(${from/20})`},{transform:`scaleX(${from/20})`,offset:.4},{transform:`scaleX(${to/20})`}],{duration:700,easing:'ease-in-out'});else fill.animate([{transform:`scaleX(${from/20})`},{transform:`scaleX(${to/20})`}],{duration:420,easing:'ease-out'})});

/* ---------- moving through the dungeon ---------- */
const push=()=>{if(calm())return;for(const b of bgs)b.animate([{transform:'scale(1.09)',opacity:b.classList.contains('on')?.55:0},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.7,.2,1)'})};
SC.on('deal',push);
SC.on('avoid',()=>{if(calm()||!F)return;for(const n of nodes.values())n.classList.add('gone');stop();heroAnim=slide(mv,[{transform:'none'},{transform:'scaleX(-1)',offset:.12},{transform:`translate(${-F.hx-F.hh*.7}px,0) scaleX(-1)`,offset:.5},{transform:`translate(${-F.hx-F.hh*.7}px,0)`,offset:.56},{transform:'none'}],{duration:980,easing:'ease-in-out'});dust(F.hx,F.g,9);later(()=>dust(F.hx*.5,F.g,7),180);return 780});
SC.on('start',()=>{over=false;acting=null;for(const t of timers)clearTimeout(t);timers.clear();for(const n of nodes.values())n.remove();nodes.clear();mob.replaceChildren();pose(0);stop();hero.classList.remove('fallen');world.classList.remove('grim','dawn')});
SC.on('undo',()=>{acting=null;for(const t of timers)clearTimeout(t);timers.clear();pose(0);stop()});
SC.on('dead',e=>{over=true;pose(2);hero.classList.add('fallen');world.classList.add('grim');const n=nodes.get(e.killer);if(n&&!calm()){n.style.zIndex=70;n.querySelector('.mv').animate([{transform:'none'},{transform:`translate(${-F.W*.12}px,0) scale(1.16)`}],{duration:1300,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'})}return calm()?0:1750});
SC.on('win',()=>{over=true;world.classList.add('dawn');if(!calm()){spray(50,()=>({x:rnd(0,F.W),y:rnd(-F.H*.6,0),vx:rnd(-20,20),vy:rnd(60,160),g:60,l:rnd(1.2,2.2),r:rnd(2.5,5),c:pick(['#ffd35a','#fff0b8','#d99a2b']),k:'shard'}))}return calm()?0:1300});

/* ---------- slow motes in the air ---------- */
const am=mk('canvas');am.className='motes';world.append(am);const ac=am.getContext('2d');let M=[],mt=0,skip=0;
function motes(t){requestAnimationFrame(motes);if(document.hidden||!F||calm()||document.querySelector('dialog[open]')||(skip^=1))return;const dt=Math.min(.08,(t-mt)/1000);mt=t;if(am.width!==Math.round(F.W)||am.height!==Math.round(F.T)){am.width=Math.round(F.W);am.height=Math.round(F.T);M=[...Array(26)].map(()=>({x:rnd(0,F.W),y:rnd(0,F.T),v:rnd(6,20),p:rnd(0,6),r:rnd(.8,2)}))}
 const col=['#ffb35e','#a6f2c0','#ff7a3a'][zone]||'#fff',up=zone===2?2.2:zone===0?1:-.35;ac.clearRect(0,0,am.width,am.height);ac.fillStyle=col;for(const m of M){m.p+=dt;m.y-=m.v*up*dt;m.x+=Math.sin(m.p)*8*dt;if(m.y<-4)m.y=F.T;if(m.y>F.T+4)m.y=0;ac.globalAlpha=.25+.45*Math.abs(Math.sin(m.p*.9));ac.beginPath();ac.arc(m.x,m.y,m.r,0,7);ac.fill()}}
requestAnimationFrame(motes);
// fetch the rest of the pictures while the title is up, so nobody pops in late
addEventListener('load',()=>{const q=[];for(const s of 'SCDH')for(let v=2;v<=(s==='S'||s==='C'?14:10);v++)q.push(pic({s,v}));q.push('img/d097e173/bg1.webp','img/d097e173/bg2.webp');const nx=()=>{const u=q.shift();if(!u)return;const i=new Image();i.onload=i.onerror=nx;i.src=u};nx();nx();nx()});
}
