// owner: motion
// How cards travel. game.js decides where each card belongs; here each event picks timing, arc, spin and the small effects.
{
const $=i=>document.getElementById(i), stage=$('stage'), box=$('cards'), calm=SC.calm;
const lo=document.createElement('div');lo.id='m-lo';lo.className='layer';box.before(lo);
const top=document.createElement('div');top.id='m-top';top.className='layer';$('app').append(top);
for(const l of [lo,top])l.setAttribute('aria-hidden','true');
const rnd=(a,b)=>a+Math.random()*(b-a), inn=el=>el.firstElementChild;

/* ---------- bookkeeping: everything started here can be stopped at once ---------- */
let G=null, last=new Map(), dirty=false, plan=null;      // G = latest draw detail, last = id -> transform string
const body=new Map(), timers=new Set(), bits=new Set(), air=new Map();
const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t};
// one motion at a time on a card's inner part; a new one replaces the old
function play(el,kf,o){const t=inn(el);body.get(el)?.cancel();const a=t.animate(kf,typeof o==='number'?{duration:o}:o);body.set(el,a);a.onfinish=()=>{if(a.effect.getTiming().fill!=='forwards'&&body.get(el)===a)body.delete(el)};return a}
// loose node: animated, then removed
function bit(par,cls,css,kf,o,html=''){const e=document.createElement('i');e.className=cls;e.style.cssText=css;e.innerHTML=html;par.append(e);bits.add(e);const end=()=>{bits.delete(e);e.remove()};
 if(kf){const a=e.animate(kf,{fill:'both',...o});a.onfinish=end}return{e,end}}
function on(el,cls,html){const o=document.createElement('span');o.className='m-on '+cls;o.innerHTML=html;inn(el).append(o);bits.add(o);return{o,end:()=>{bits.delete(o);o.remove()}}}
// keep a travelling card above the rest until it lands (z-index itself changes at once)
function fly(el,z,ms){clearTimeout(air.get(el));el.style.setProperty('--mz',z);el.classList.add('mv');air.set(el,setTimeout(()=>land(el),ms))}
function land(el){clearTimeout(air.get(el));air.delete(el);el.classList.remove('mv');el.style.removeProperty('--mz')}
const V=['--mt','--me','--md','--ft','--fe','--fd'];
function time(el,m,e,d=0,f=m,fd=d,fe){el.style.setProperty('--mt',m+'ms');el.style.setProperty('--me',e);el.style.setProperty('--md',d+'ms');el.style.setProperty('--ft',f+'ms');el.style.setProperty('--fd',fd+'ms');if(fe)el.style.setProperty('--fe',fe);dirty=true;timed.add(el)}
const timed=new Set();
function untime(){for(const e of timed)for(const v of V)e.style.removeProperty(v);timed.clear();dirty=false}
function reset(){for(const t of timers)clearTimeout(t);timers.clear();for(const a of body.values())a.cancel();body.clear();for(const a of route)a.cancel();route.clear();for(const b of [...bits])b.remove();bits.clear();for(const e of [...air.keys()])land(e);plan=null;untime()}
const route=new Set();
function via(el,kf,o){const a=el.animate(kf,o);route.add(a);a.onfinish=a.oncancel=()=>route.delete(a);return a}

/* ---------- geometry from what game.js wrote, no layout reads ---------- */
const nums=t=>(t.match(/-?\d*\.?\d+(?:e-?\d+)?/g)||[0,0,1]).map(Number);
const at=el=>{const [x,y,s]=nums(el.style.transform);return{x,y,s,w:G.card*s,h:G.card*1.4*s}};
const slot=i=>{const s=$('s'+i).style;return{x:parseFloat(s.left),y:parseFloat(s.top),w:parseFloat(s.width),h:parseFloat(s.height)}};
const els=()=>box.children;
// how far a card may rise (px, minus = up) at a given scale before its rank would leave the stage
const rise=(el,want,k)=>{const r=at(el);return -Math.min(want,r.y-9-r.h*(k-1)/2-3)};

/* ---------- a tap made while a strike is still landing is kept and played right after ---------- */
let acting=null, queued=null;
SC.on('act',e=>{acting=e.el;queued=null;const s=G&&G.state,last=e.lethal||(s&&s.faced+1>=s.need);
 for(const c of last?box.querySelectorAll('.live'):[e.el])c.classList.remove('live')});   // cards that can't be picked next stop looking pickable; game.js sets the class again on resolve
SC.on('resolved',()=>{const q=queued;acting=queued=null;if(q)later(()=>{if(q.classList.contains('live')&&!q.classList.contains('sel'))q.click()},0)});
SC.on('start',()=>{acting=queued=null});
box.addEventListener('click',e=>{if(!acting)return;const c=e.target.closest('.card');e.stopPropagation();if(c&&c!==acting)queued=c},true);

/* ---------- small effects ---------- */
function shadow(el,ms,delay,h=1,flip=0){const s=el.querySelector('.m-sh');if(!s)return;s.animate([{opacity:.12,transform:'none'},...(flip?[{opacity:.36,transform:`translate(${8*h}px,${22*h}px) scale(.3,.96)`,offset:.31}]:[]),{opacity:.4,transform:`translate(${9*h}px,${26*h}px) scale(.96)`,offset:.42},{opacity:.55,transform:'translate(1px,3px)',offset:.84},{opacity:0,transform:'none'}],{duration:ms,delay,easing:'ease-in-out'})}
// a flat little cloud squeezed out at each lower corner
const PUFF=[[4,-2,15,16,'#5b656a'],[-5,-1,12,8,'#8f999c'],[12,1,9,27,'#8f999c'],[1,3,7,20,'#b9c0bf']];
function dust(r,n=4,pow=1){const y=r.y+r.h-2;for(const s of [-1,1])for(let i=0;i<n;i++){const [ox,oy,D,far,col]=PUFF[i],d=D*pow*rnd(.85,1.15),x=r.x+r.w/2+s*(r.w/2+ox-3)-d/2,g=(q,up,z)=>`translate(${x+s*far*pow*q}px,${y+oy-d/2-up*pow}px) scale(${z})`;
 bit(lo,'m-b m-puff',`width:${d}px;height:${d*.8}px;background:${col}`,[{transform:g(0,0,.3),opacity:.9},{transform:g(.7,3,1.1),opacity:.75,offset:.4},{transform:g(1,9,.35),opacity:0}],{duration:rnd(320,430),easing:'cubic-bezier(.15,.7,.4,1)'})}}
function glint(el,ms=420,delay=0,gold=''){const {o,end}=on(el,'m-glint '+gold,'<i></i>');const a=o.firstChild.animate([{transform:'translateX(0) skewX(-18deg)'},{transform:`translateX(${G.card*2}px) skewX(-18deg)`}],{duration:ms,delay,easing:'cubic-bezier(.45,.1,.4,1)',fill:'both'});a.onfinish=end}
function ring(r,cls,grow,ms,delay=0){bit(lo,'m-b m-ring '+cls,`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`,[{transform:'none',opacity:0},{transform:'none',opacity:1,offset:.05},{transform:`scale(${1+grow/r.w},${1+grow/r.h})`,opacity:0}],{duration:ms,delay,easing:'cubic-bezier(.15,.7,.3,1)'})}
// short ticks thrown out all round a card
function sparks(r,n=16){const cx=r.x+r.w/2,cy=r.y+r.h/2;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(-.08,.08),c=Math.cos(a),s=Math.sin(a),k=Math.min(r.w/2/Math.abs(c||.001),r.h/2/Math.abs(s||.001)),L=i%2?15:9,o=rnd(16,26)*(i%2?1.15:.8),g=q=>`translate(${cx+c*(k+q)-1.5}px,${cy+s*(k+q)-L/2}px) rotate(${a+Math.PI/2}rad)`;
 bit(lo,'m-b',`width:3px;height:${L}px;background:${i%2?'#e8b93e':'#f6efe0'};border-radius:2px`,[{transform:g(2)+' scaleY(.3)',opacity:1},{transform:g(o*.75)+' scaleY(1)',opacity:1,offset:.45},{transform:g(o+5)+' scaleY(.1)',opacity:0}],{duration:rnd(340,440),easing:'cubic-bezier(.15,.7,.4,1)'})}}

/* ---------- moves ---------- */
const THROW='cubic-bezier(.32,.12,.18,1)', SLAM='cubic-bezier(.5,0,.85,.6)', SWEEP='cubic-bezier(.4,0,.2,1)';
// lift, lean and settle for a card flying out of the pile; d = delay
function arc(el,d,ms,i){const h=G.card*.3,t=i%2?1:-1,all=ms+170,p=ms/all;
 play(el,[{translate:'0 0',rotate:'0deg',scale:'1'},{translate:`0 ${-h}px`,rotate:7*t+'deg',scale:'1.1',offset:p*.42},{translate:'0 0',rotate:-1.2*t+'deg',scale:'1',offset:p*.9},{translate:'0 2px',rotate:'0deg',scale:'1.015 .98',offset:p},{translate:'0 -1px',rotate:'0deg',scale:'1',offset:p+(1-p)*.5},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:all,delay:d,easing:'ease-in-out'});
 shadow(el,all,d,1,1);later(()=>dust(at(el)),d+ms*.94)}
SC.on('deal',e=>{if(calm()||!G)return;
 e.els.forEach((el,i)=>{const d=i*80,ms=430;time(el,ms,THROW,d,300,d+50);fly(el,160-i,d+ms);arc(el,d,ms,i)});
 // the card that followed you says so
 if(e.room>1)G.state.room.forEach(id=>{if(id===null||e.ids.includes(id))return;const el=els()[id];
  play(el,[{scale:'1',rotate:'0deg'},{scale:'1.06',rotate:'-2deg',offset:.3},{scale:'1.02',rotate:'1.2deg',offset:.6},{scale:'1',rotate:'0deg'}],{duration:460,easing:'ease-in-out'});ring(at(el),'bone',26,480,60)})});

SC.on('select',({el})=>{if(calm()||!G||el.classList.contains('mv'))return;
 play(el,[{rotate:'0deg',translate:'0 0'},{rotate:'-2.6deg',translate:'0 -5px',offset:.35},{rotate:'1.1deg',translate:'0 1px',offset:.7},{rotate:'0deg',translate:'0 0'}],{duration:330,easing:'ease-out'});glint(el,430,40)});

SC.on('act',e=>{if(calm()||!G)return;const {el,kind}=e;
 if(kind==='equip'){fly(el,170,1200);glint(el,360,0,'m-gold');shadow(el,700,0,.8);
  play(el,[{scale:'1',rotate:'0deg',translate:'0 0'},{scale:'.97',rotate:'2deg',translate:'0 3px',offset:.25},{scale:'1.12',rotate:'-4deg',translate:`0 ${rise(el,10,1.17)}px`}],{duration:210,easing:'ease-out',fill:'forwards'});return 220}
 if(kind==='drink'){pour(e);return 230}
 if(kind==='waste'){spoil(el);return 230}});

SC.on('resolved',e=>{if(calm()||!G)return;const {el,kind}=e;if(e.lethal)return;
 if(kind==='weapon'){const pile=[G.state.weapon,...G.state.slain].map(i=>els()[i]).filter(x=>x!==el),d=90,ms=290,all=d+ms+190;       // slam onto the weapon
  time(el,ms,SLAM,d,ms);fly(el,170,d+ms);
  play(el,[{translate:'0 0',rotate:'0deg',scale:'1'},{translate:`0 ${rise(el,G.card*.16,1.1)}px`,rotate:'-7deg',scale:'1.07',offset:d/all},{translate:`0 ${-G.card*.12}px`,rotate:'5deg',scale:'1.08',offset:(d+ms*.6)/all},{translate:'0 0',rotate:'1.5deg',scale:'1.07 .92',offset:(d+ms)/all},{translate:'0 -3px',rotate:'-.6deg',scale:'.985 1.02',offset:(d+ms+90)/all},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:all,easing:'ease-in-out'});
  shadow(el,d+ms+60,0,.8);
  later(()=>{dust(at(el),4,1.2);pile.forEach((w,i)=>play(w,[{translate:'0 0',rotate:'0deg'},{translate:'-4px 6px',rotate:-2.4+i*.4+'deg',offset:.22},{translate:'1px -2px',rotate:'.7deg',offset:.6},{translate:'0 0',rotate:'0deg'}],{duration:250,delay:Math.max(0,pile.length-1-i)*10,easing:'ease-out'}))},d+ms-14);return}
 if(kind==='equip'){const s=slot(1),ms=380;
  const was=oldArms(e.weaponId);was.forEach((id,i)=>{const o=els()[id],n=was.length-1-i,d=Math.min(n*22,110);time(o,330,SWEEP,d,330);fly(o,130+i,d+330);play(o,[{translate:'0 0',rotate:'0deg'},{translate:'0 -10px',rotate:12+i*3+'deg',offset:.45},{translate:'0 0',rotate:'0deg'}],{duration:350,delay:d,easing:'ease-in-out'})});
  time(el,ms,THROW,40,ms);fly(el,170,ms+30);const y0=rise(el,10,1.17);
  play(el,[{scale:'1.12',rotate:'-4deg',translate:`0 ${y0}px`},{scale:'1.16',rotate:'6deg',translate:`0 ${-G.card*.2}px`,offset:.36},{scale:'1',rotate:'0deg',translate:'0 0',offset:.76},{scale:'1.02 .975',rotate:'0deg',translate:'0 2px',offset:.82},{scale:'1',rotate:'0deg',translate:'0 0'}],{duration:ms+130,easing:'ease-in-out'});
  shadow(el,ms+120,0);
  later(()=>{const r=at(el);ring(r,'',44,420);ring(r,'bone',22,340,50);sparks(r);glint(el,400,60,'m-gold')},ms-30);return}
 // everything else is thrown on the discard pile
 const hard=kind==='bare',d=hard?80:30,ms=hard?430:400,turn=hard?360:kind==='waste'?22:-16;
 time(el,ms,hard?THROW:SWEEP,d,ms);fly(el,170,d+ms);const all=d+ms+130,k=x=>(d+ms*x)/all;
 play(el,[{translate:'0 0',rotate:'0deg',scale:'1'},{translate:'0 -6px',rotate:hard?'-9deg':'0deg',scale:'1.04',offset:d/all},{translate:`0 ${-G.card*(hard?.34:.14)}px`,rotate:turn*(hard?.62:1)+'deg',scale:hard?'1.1':'1.03',offset:k(hard?.4:.24)},{translate:'0 0',rotate:hard?'366deg':'0deg',scale:'1',offset:k(hard?.86:.72)},{translate:'0 0',rotate:hard?'360deg':'0deg',scale:'1.02 .98',offset:k(1)},{translate:'0 0',rotate:hard?'360deg':'0deg',scale:'1'}],{duration:all,easing:'linear'});
 shadow(el,all,0,hard?1:.5);later(()=>dust(at(el),3,.8),d+ms-20)});
// the engine has already moved them to the discard array when 'resolved' fires, so remember them from the last draw
let arms=[];const oldArms=w=>w===null?[]:arms;

/* ---------- potions ---------- */
const DROP='<svg viewBox="-10 -10 20 20" width="100%" height="100%" style="display:block"><circle r="9" fill="#d8412f"/><path d="M-9 0A9 9 0 0 1 5-7.500 11 11 0 0 0-6 6.700 9 9 0 0 1-9 0Z" fill="#ff8a72"/><circle cx="-3" cy="-4" r="1.800" fill="#f6efe0"/></svg>';
const HEART='<svg viewBox="-10 -10 20 20" width="100%" height="100%" style="display:block"><use href="#sH" fill="#ff5a43"/><path d="M0 9C13-1 9-9 4.600-9 7-5 6 2 0 9Z" fill="#a82a22"/></svg>';
function pour({el,amount}){const card=el.getBoundingClientRect(),app=top.getBoundingClientRect(),life=$('life').querySelector('svg').getBoundingClientRect(),bar=($('hpbar')||$('bar')).getBoundingClientRect();
 play(el,[{rotate:'0deg',scale:'1',translate:'0 0'},{rotate:'-6deg',scale:'1.05',translate:'0 -6px',offset:.45},{rotate:'4deg',scale:'1.03',translate:'0 -4px'}],{duration:230,easing:'ease-out',fill:'forwards'});fly(el,170,1000);
 // the red drains up and out of the card
 const {o,end}=on(el,'m-liq','<svg viewBox="0 0 100 140" preserveAspectRatio="none"><path d="M0 0H100V128Q88 138 75 128T50 128 25 128 0 128Z" fill="#ff5a43" opacity=".5"/><path d="M0 0H100V118Q88 128 75 118T50 118 25 118 0 118Z" fill="#d8412f" opacity=".4"/></svg>');
 o.firstChild.animate([{transform:'translate(0,100%)',easing:'ease-out'},{transform:'translate(-6%,0)',offset:.3,easing:'ease-in'},{transform:'translate(6%,-108%)'}],{duration:350,fill:'both'}).onfinish=end;
 const n=amount>0?Math.min(14,7+amount):4,ex=life.left-app.left+life.width/2,ey=life.top-app.top+life.height/2;
 for(let i=0;i<n;i++){const s=i%4===1?rnd(18,23):rnd(9,18),x0=card.left-app.left+card.width*rnd(.18,.82),y0=card.top-app.top+card.height*rnd(.05,.45),x1=amount>0?ex:x0+rnd(-14,14),y1=amount>0?ey:y0-rnd(50,90),mx=(x0+x1)/2+rnd(-50,50)+(x0<ex?-20:30),my=amount>0?Math.min(y0,(y0+y1)/2)-rnd(0,40):(y0+y1)/2,kf=[];
  for(let q=0;q<=8;q++){const t=q/8,u=1-t;kf.push({transform:`translate(${u*u*x0+2*u*t*mx+t*t*x1-s/2}px,${u*u*y0+2*u*t*my+t*t*y1-s/2}px) scale(${t<.13?.2:t>.95?(amount>0?.5:1.4):1})`,opacity:t<1?1:0,offset:t})}
  bit(top,'m-b',`width:${s}px;height:${s}px`,kf,{duration:rnd(380,480),delay:30+i*18,easing:'cubic-bezier(.5,0,.6,1)'},i%4===1?HEART:DROP)}
 if(amount>0)heal={x:bar.left-app.left,y:bar.top-app.top,w:bar.width,h:bar.height}}
let heal=null;
SC.on('hp',({from,to})=>{const b=heal;heal=null;if(!b||to<=from||calm())return;const x=b.x+b.w*from/20,w=b.w*(to-from)/20;
 later(()=>{const g=bit(top,'m-b m-gain',`left:${x}px;top:${b.y}px;width:${w}px;height:${b.h}px`,null,null,'<i></i>');g.e.firstChild.animate([{transform:'translateX(-34px) skewX(-22deg)'},{transform:`translateX(${w+10}px) skewX(-22deg)`}],{duration:380,easing:'ease-in-out',fill:'both'}).onfinish=g.end;
  for(let i=0;i<5;i++){const s=rnd(8,12),px=x+w*(i+.5)/5;bit(top,'m-b',`width:${s}px;height:${s}px`,[{transform:`translate(${px-s/2}px,${b.y+4}px) scale(.3)`,opacity:1},{transform:`translate(${px-s/2+rnd(-5,5)}px,${b.y-14}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${px-s/2}px,${b.y-20}px) scale(.8)`,opacity:0}],{duration:460,delay:i*50,easing:'ease-out'},HEART)}},170)});
// a second potion in a room: colour gone, card cracks, dregs drip
function spoil(el){const r=at(el);fly(el,170,1000);
 const g=on(el,'m-grey','');g.o.animate([{opacity:0},{opacity:.6,offset:.3},{opacity:.6,offset:.8},{opacity:0}],{duration:900}).onfinish=g.end;
 const c=on(el,'m-crack','<svg viewBox="0 0 100 140"><path d="M54-2 47 22 58 41 43 66 55 84 41 109 50 142M58 41 82 52 100 47M43 66 20 72 0 90M55 84 78 100 84 142"/></svg>'),p=c.o.querySelector('path');p.setAttribute('pathLength','1');p.style.strokeDasharray='1';
 p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:170,fill:'both',easing:'ease-out'});c.o.animate([{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:900}).onfinish=c.end;
 play(el,[{translate:'0 0',rotate:'0deg'},{translate:'-4px 0',rotate:'-1.5deg',offset:.2},{translate:'4px 1px',rotate:'1.5deg',offset:.45},{translate:'-2px 2px',rotate:'-.8deg',offset:.7},{translate:'0 4px',rotate:'1.5deg'}],{duration:230,fill:'forwards'});
 for(let i=0;i<7;i++){const x=r.x+r.w*(.12+.76*i/6)+rnd(-4,4),y=r.y+r.h-4,w=rnd(5,9),h=w*1.5;bit(lo,'m-b',`width:${w}px;height:${h}px;background:${i%2?'#7a5350':'#9a4a43'};border-radius:50% 50% 50% 50%/70% 70% 34% 34%`,[{transform:`translate(${x}px,${y-6}px) scale(.6,.3)`,opacity:1},{transform:`translate(${x}px,${y+4}px) scale(1,1.1)`,opacity:1,offset:.35},{transform:`translate(${x}px,${y+rnd(46,80)}px) scale(.8,1.3)`,opacity:0}],{duration:rnd(420,560),delay:60+i*28,easing:'cubic-bezier(.5,0,.9,.6)'})}}

/* ---------- whole-room moves ---------- */
SC.on('avoid',e=>{if(calm()||!G)return;const from=e.els.map(el=>getComputedStyle(el).transform);reset();
 const T=800,p=slot(0),k=p.w/G.card,gy=Math.max(6,Math.min(p.y-p.h*.92,G.H-p.h*2)),deck=G.state.deck.map(i=>els()[i]);
 e.els.forEach((el,i)=>{const n=3-i,x=p.x+8,y=gy-n*1.5,s=k*1.08,spot=`translate(${x+n}px,${y}px) scale(${s})`;
  time(el,1,'linear',0,260,60+i*18);fly(el,150+i,T*.6);
  via(el,[{transform:from[i],easing:'cubic-bezier(.45,0,.25,1)'},{transform:spot,offset:.46+i*.012},{transform:`translate(${x+n}px,${y-9}px) scale(${s})`,offset:.56,easing:'ease-in'},{transform:spot,offset:.62,easing:'cubic-bezier(.5,0,.3,1)'},{}],{duration:T});
  play(el,[{rotate:'0deg'},{rotate:[14,-10,8,-12][i]+'deg',offset:.22},{rotate:[3,-2,2,-3][i]+'deg',offset:.46},{rotate:'0deg',offset:.56},{rotate:'0deg'}],{duration:T,easing:'ease-in-out'});shadow(el,T*.62,0,.8)});
 // the pile hops to let them in
 deck.forEach((el,i)=>play(el,[{translate:'0 0',rotate:'0deg'},{translate:'0 0',rotate:'0deg',offset:.6},{translate:'3px -9px',rotate:'3deg',offset:.76},{translate:'0 0',rotate:'0deg',offset:.92},{translate:'0 1.5px',rotate:'0deg',offset:.96},{translate:'0 0',rotate:'0deg'}],{duration:T,easing:'ease-in-out'}));
 later(()=>dust(p),T*.92);return T+30});

SC.on('undo',()=>{if(calm()||!G)return;reset();time(box,300,'cubic-bezier(.5,0,.2,1)',0,260);plan='undo'});

SC.on('start',()=>{if(calm()||!G)return;const s=G.state,out=[...s.room.filter(x=>x!==null),...s.slain,...s.discard];if(s.weapon!==null)out.push(s.weapon);reset();
 out.forEach((id,i)=>{const el=els()[id],d=Math.min(i*4,50);time(el,240,SWEEP,d,220);fly(el,130+(i%60),d+200)});plan='riffle';startAt=out.length?180:30;return startAt+SHUF+10});
let startAt=0;const SHUF=640;
// lift the pile into the empty room, split it, let the halves fall together card by card, square it and set it down
function riffle(deck){const D=SHUF,N=deck.length,p=slot(0),k=p.w/G.card,Z=Math.min(1.3,1/k),dx=(G.W/2-p.x-p.w/2)/k,dy=(Math.max(G.tableTop*.52,p.h*Z*.58+22)-p.y-p.h/2)/k,half=G.card*Z*.56,mid=y=>`${dx}px ${dy+y}px`;
 deck.forEach((id,q)=>{const r=N-1-q,b=r%2?1:-1,t=.3+.34*(r/N),h=-r*.3,A=`${dx+b*half}px ${dy+h-10}px`,rot=b*9+'deg',s=String(Z);
  play(els()[id],[{translate:'0 0',rotate:'0deg',scale:'1',easing:'cubic-bezier(.3,0,.2,1)'},{translate:A,rotate:rot,scale:s,offset:.24},{translate:A,rotate:rot,scale:s,offset:t,easing:'cubic-bezier(.4,0,.5,1)'},{translate:mid(h*.5),rotate:b*1.5+'deg',scale:s,offset:t+.1},{translate:mid(h*.5),rotate:b*1.5+'deg',scale:s,offset:Math.max(.75,t+.11),easing:'ease-out'},{translate:mid(-10),rotate:'0deg',scale:s,offset:.8,easing:'cubic-bezier(.5,0,.7,.7)'},{translate:'0 0',rotate:'0deg',scale:'1',offset:.95},{translate:'0 3px',rotate:'0deg',scale:'1',offset:.97},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:D,delay:startAt})});
 later(()=>dust(p,4,1.1),startAt+D*.95)}

SC.on('draw',d=>{const first=!G;G=d;const c=els();
 if(first)for(const el of c){const s=document.createElement('i');s.className='m-sh';el.lastChild.before(s)}
 const moved=[];for(let i=0;i<c.length;i++){const t=c[i].style.transform;if(last.get(i)!==t)moved.push([i,last.get(i)]);last.set(i,t)}
 if(dirty){void box.offsetWidth;untime()}        // the browser has picked up this move's timing, so later moves start clean
 const p=plan;plan=null;
 if(p==='riffle')riffle(d.state.deck);
 if(p==='undo')moved.forEach(([i,was],n)=>{const el=c[i],room=d.state.room.includes(i);fly(el,room?165:60+n,300);
  play(el,[{rotate:'0deg',scale:'1',translate:'0 0'},{rotate:room?'-13deg':'-7deg',scale:'1.05',translate:'0 -14px',offset:.45},{rotate:'0deg',scale:'1',translate:'0 0'}],{duration:310,easing:'ease-in-out'});
  if(room&&was)for(let g=1;g<4;g++)bit(lo,'m-b',`width:${d.card}px;height:${d.card*1.4}px;border-radius:7%;background:#aeb6b8;transform-origin:0 0`,[{transform:was,opacity:.34-g*.07},{transform:el.style.transform,opacity:0}],{duration:300,delay:g*38,easing:'cubic-bezier(.5,0,.2,1)'})});
 arms=d.state.weapon===null?[]:[d.state.weapon,...d.state.slain]});

// first look at the table after the title screen: the room is already set, so replay its deal
$('go').addEventListener('click',()=>{if(calm()||!G)return;const p=slot(0),k=p.w/G.card,els4=G.state.room.filter(x=>x!==null).map(i=>els()[i]);
 els4.forEach((el,i)=>{const d=60+i*80,ms=430;fly(el,160-i,d+ms);via(el,[{transform:`translate(${p.x}px,${p.y}px) scale(${k})`},{}],{duration:ms,delay:d,easing:THROW,fill:'backwards'});
  const f=inn(el).animate([{transform:'rotateY(180deg)'},{}],{duration:300,delay:d+50,easing:'ease-in-out',fill:'backwards'});route.add(f);f.onfinish=f.oncancel=()=>route.delete(f);arc(el,d,ms,i)})});
}
