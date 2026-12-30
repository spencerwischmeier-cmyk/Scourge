{
const {face,BACK,name,pic}=window.CARDART, emit=SC.emit;
const $=i=>document.getElementById(i), SUIT={S:'Spades',C:'Clubs',D:'Diamonds',H:'Hearts'}, GL={S:'♠',C:'♣',D:'♦',H:'♥'}, RK=v=>({11:'J',12:'Q',13:'K',14:'A'})[v]||String(v);
const DECK=[];
for(const s of 'SC')for(let v=2;v<=14;v++)DECK.push({s,v});
for(const s of 'DH')for(let v=2;v<=10;v++)DECK.push({s,v});
const isM=c=>c.s==='S'||c.s==='C', nm=c=>RK(c.v)+GL[c.s]+'\uFE0E';
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('scoundrel.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('scoundrel.'+k,JSON.stringify(v))}catch{}}};
const opt=Object.assign({sound:true,music:true,loud:true,hint:true,strict:false},ls.get('opt',{}));
const stat=Object.assign({runs:0,wins:0,best:null,streak:0},ls.get('stats',{}));

const els=DECK.map((c,i)=>{const b=document.createElement('button');b.className='card';b.tabIndex=-1;b.innerHTML=`<span class="in">${face(c)}${BACK}</span><span class="tag"></span>`;b.onclick=e=>{e.stopPropagation();tap(i)};$('cards').append(b);return b});
$('bar').innerHTML='<i></i>'.repeat(20);

/* ---------- rules ---------- */
let S=null,sel=-1,busy=false,undo=[],pad=false,timer=0;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function fresh(order){order=order||shuffle(DECK.map((_,i)=>i));return{start:order.slice(),deck:order.slice(),room:[null,null,null,null],weapon:null,slain:[],discard:[],hp:20,faced:0,need:3,potion:false,avoided:false,no:0,last:null,over:null,kills:0,hurt:0,killer:null,strict:opt.strict}}
const live=()=>S.room.filter(x=>x!==null);
const canAvoid=()=>!S.over&&!S.avoided&&S.faced===0&&live().length===4;
const lastKill=()=>S.slain.length?DECK[S.slain[S.slain.length-1]].v:null;
const armed=v=>S.weapon!==null&&(lastKill()===null||(S.strict?v<lastKill():v<=lastKill()));
const dmg=(c,w)=>w?Math.max(0,c.v-DECK[S.weapon].v):c.v;
const roomDone=()=>S.faced>=S.need;
function deal(){for(let i=0;i<4;i++)if(S.room[i]===null&&S.deck.length)S.room[i]=S.deck.shift();S.no++;S.faced=0;S.avoided=S.avoided==='now';S.potion=false;const n=live().length;S.need=n<4?n:3}
function resolve(id,withWeapon){const c=DECK[id],r={d:0};S.room[S.room.indexOf(id)]=null;S.faced++;S.last=id;
 if(c.s==='D'){if(S.weapon!==null)S.discard.push(S.weapon,...S.slain);S.weapon=id;S.slain=[]}
 else if(c.s==='H'){if(!S.potion){r.d=Math.min(20-S.hp,c.v);S.hp+=r.d;S.potion=true}S.discard.push(id)}
 else{const w=withWeapon&&armed(c.v),d=dmg(c,w);S.hp=Math.max(0,S.hp-d);S.hurt+=d;S.kills++;r.d=-d;w?S.slain.push(id):S.discard.push(id);if(S.hp===0)S.killer=id}
 if(S.hp===0)S.over='dead';else if(roomDone()&&!live().length&&!S.deck.length)S.over='win';
 return r}
function score(){if(S.over==='win')return S.hp+(S.hp===20&&DECK[S.last].s==='H'?DECK[S.last].v:0);return -S.deck.reduce((t,i)=>t+(isM(DECK[i])?DECK[i].v:0),0)}

/* ---------- sound ---------- */
let ac;
function wake(){if(!opt.sound&&!opt.music){if(ac)emit('audio',{ac,opt});return}try{const fresh=!ac;ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});if(fresh)emit('audio',{ac,opt})}catch{}}
function tone(f,t,o={}){if(!ac||!opt.sound)return;const s=ac.currentTime+(o.at||0),a=ac.createOscillator(),g=ac.createGain();a.type=o.type||'triangle';a.frequency.setValueAtTime(f,s);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,s+t);g.gain.setValueAtTime(o.v||.15,s);g.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(g).connect(ac.destination);a.start(s);a.stop(s+t)}
function noise(t,f,v,at=0){if(!ac||!opt.sound)return;const n=Math.ceil(ac.sampleRate*t),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+at)}
const synth={flip:n=>{for(let i=0;i<n;i++)noise(.07,2600,.5,i*.08)},hit:()=>{tone(150,.25,{to:50,v:.4});noise(.15,500,.7)},block:()=>{tone(1300,.2,{to:900,v:.12,type:'square'});noise(.08,4000,.5)},equip:()=>{tone(500,.12,{v:.12});tone(900,.3,{at:.08,v:.12})},drink:()=>[330,440,560].forEach((f,i)=>tone(f,.16,{at:i*.09,v:.18,type:'sine'})),avoid:()=>noise(.35,900,.6),win:()=>[392,494,587,784].forEach((f,i)=>tone(f,.45,{at:i*.13,v:.18})),dead:()=>[220,185,147,98].forEach((f,i)=>tone(f,.5,{at:i*.2,v:.22}))};
const snd=new Proxy(synth,{get:(o,k)=>x=>{if(!(SC.snd&&SC.snd(k,x)))o[k]?.(x)}});
synth.tick=()=>tone(700,.05,{v:.05});
function rumble(t,s){if(!pad)return;for(const g of navigator.getGamepads?.()||[])g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:t,strongMagnitude:s,weakMagnitude:s}).catch?.(()=>{})}

/* ---------- drawing ---------- */
let cols=2,small=false,tight=false;
function place(i,x,y,s,z,up,rot=0){const e=els[i];e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`+(rot?` rotate(${rot}deg)`:'');e.style.zIndex=z;e.classList.toggle('up',up)}
function draw(){
 const st=$('stage'),W=st.clientWidth,H=st.clientHeight,sr=st.getBoundingClientRect(),hd=document.querySelector('header').getBoundingClientRect(),ab=$('acts').getBoundingClientRect(),here=live(),n=here.length,wide=W/H>1.2,over=wide&&ab.top<sr.bottom-5,inset=over?0:Math.max(0,hd.bottom-sr.top),P=over?Math.max(8,hd.left-sr.left-6):12,RR=over?ab.left-sr.left-12:W-P,slim=over&&W<760;cols=4; // over: sideways phone, controls float in the corners
 // small piles along the bottom; the room is a fanned hand above them (beside them on a wide screen)
 const sw=wide?Math.min(110,H*.155,W*.09):Math.max(46,Math.min(84,W*.145,H*.105)),sh=sw*1.4,L1=P+sw*2.75+12,c=wide?Math.min(170,H*(over?.265:.3),(RR-(slim?0:sw+12)-L1)/(over?2.7:3.6)):Math.max(72,Math.min(170,(W-16)/3.58,H*.19)),ch=c*1.4,k=sw/c;tight=slim;
 st.style.setProperty('--c',c+'px');
 const cy=H-sh-(over?14:10),yr=slim?cy-sh-26:cy,xl=P,xw=xl+sw+(wide?12:22),xr=slim?P:RR-sw,hy=wide?H-ch-13:cy-ch-13,L0=wide?xw+sw*1.75:8,R0=slim?RR:wide?xr-12:W-8,room=R0-L0-c,step=n>1?Math.min(c*.93,room/(n-1)):0,hs=(small=c<90||n>1&&step<c*.84)?'':' health',hx=(L0+R0-c-step*(n-1))/2,ty=hy-6;
 S.deck.forEach((id,i)=>{const m=S.deck.length-1-i,o=Math.min(m*.22,6);place(id,xl+o*.35,cy-o,k,m+1,false)});
 S.discard.forEach((id,i)=>{const q=((id*37)%7-3)*.7;place(id,xr+q,yr+q*.5,k,i+1,true)});
 if(S.weapon!==null){place(S.weapon,xw,cy,k,60,true);const space=(wide?L0-10:xr-14)-xw-sw,sp=Math.min(sw*.34,space/Math.max(1,S.slain.length));S.slain.forEach((id,i)=>place(id,xw+sp*(i+1),cy+4,k,61+i,true))}
 const chosen=sel>=0&&S.room[sel]!==null&&!busy?here.indexOf(S.room[sel]):-1,big=wide?1.22:1.3;
 here.forEach((id,i)=>{const t=i-(n-1)/2,x=hx+step*i;if(i===chosen){const up=Math.min(wide?ch*(big-1)+2:ch*(big-1)*.62,hy-4);place(id,Math.max(3,Math.min(W-c*big-3,x-c*(big-1)/2)),hy-up,big,150,true);return}
  const push=chosen<0?0:Math.sign(i-chosen)*c*.09;place(id,x+push-t*c*.012,hy+t*t*c*.028,1,120+i,true,t*3.1)});
 [[0,xl],[1,xw],[2,xr]].forEach(([i,x])=>{Object.assign($('s'+i).style,{left:x+'px',top:(i===2?yr:cy)+'px',width:sw+'px',height:sh+'px'})});
 const L=(i,x,w,h)=>{const l=$('l'+i);l.style.left=x+'px';l.style.width=w+'px';l.style.top=(i===2?yr:cy)+sh-16+'px';l.innerHTML=h&&`<span>${h}</span>`};
 const lk=lastKill();
 L(0,xl-6,sw+12,`<b>${S.deck.length}</b>`);L(2,xr-6,sw+12,`<b>${S.discard.length}</b>`);
 L(1,xw,(wide?L0:xr)-xw-2,S.weapon===null?'':lk===null?(wide?'<b>Any foe</b>':'Works on <b>any monster</b>'):S.strict&&lk<=2?'<b>Worn out</b>':wide?`Up to <b>${RK(S.strict?lk-1:lk)}</b>`:`Works on <b>${RK(S.strict?lk-1:lk)} or lower</b>`);$('l1').style.textAlign='left';
 // cards you can pick
 els.forEach((e,id)=>{const i=S.room.indexOf(id),on=i>=0&&!S.over&&!busy&&!roomDone();e.classList.toggle('live',on);e.classList.toggle('sel',on&&i===sel);e.tabIndex=on?0:-1;e.setAttribute('aria-hidden',String(i<0));
  if(i>=0){const d=DECK[id],t=isM(d)?armed(d.v)?-dmg(d,true):-d.v:d.s==='H'?S.potion?0:Math.min(20-S.hp,d.v):null,tx=t===null?'Equip':d.s==='H'?S.potion?small?'0':'No effect':t===0?small?'0':'Full health':'+'+t+hs:t===0?small?'0':'No damage':'−'+-t+hs;e.lastChild.textContent=tx;e.setAttribute('aria-label',`${RK(d.v)} of ${SUIT[d.s]}, ${isM(d)?'monster':d.s==='D'?'weapon':'potion'}. ${tx}`)}});
 $('app').classList.toggle('nohint',!opt.hint);
 $('roomno').textContent='Room '+S.no;$('hp').textContent=S.hp;$('life').setAttribute('aria-label',`Health ${S.hp} of 20`);
 const id=sel>=0?S.room[sel]:null,A=id!==null&&id!==undefined?actions(id):null,dl=A?A.list[0].d:0;
 [...$('bar').children].forEach((b,i)=>{b.className=i<S.hp?(dl<0&&i>=S.hp+dl?'lose':'on'):dl>0&&i<S.hp+dl?'gain':''});
 $('undo').disabled=!undo.length||busy;
 bar(A);
 emit('draw',{state:S,sel,busy,preview:dl,card:c,small:k,tableTop:ty,W,H,inset,over,progress:1-S.deck.length/44,cost:id=>{const d=DECK[id];return isM(d)?dmg(d,armed(d.v)):null}})}
const G={x:'<path d="M2 2 12 12M12 2 2 12"/>',s:'<rect x="2" y="2" width="10" height="10"/>',t:'<path d="M7 2 13 12H1Z"/>'},gl=k=>`<span class="g"><svg viewBox="0 0 14 14">${G[k]}</svg></span>`;
function actions(id){const c=DECK[id];
 if(c.s==='D')return{msg:S.weapon===null?`${name(c)} takes ${c.v} off a monster's attack.`:`Your ${name(DECK[S.weapon])} (${DECK[S.weapon].v}) will be discarded.`,list:[{t:'Equip '+name(c),s:S.weapon===null?'Becomes your weapon':'Replaces '+name(DECK[S.weapon]),d:0,w:false}]};
 if(c.s==='H'){const g=Math.min(20-S.hp,c.v);return S.potion?{msg:'You already drank in this room, so this one is wasted.',list:[{t:'Discard '+name(c),s:'No healing',d:0,w:false}]}:{msg:g===0?'You are at full health, so this heals nothing.':g<c.v?`Heals ${g}. Health stops at 20.`:`Heals ${g}.`,list:[{t:'Drink '+name(c),s:`Health ${S.hp} to ${S.hp+g}`,d:g,w:false}]}}
 const hurt=d=>d>=S.hp?'This kills you':d?'Lose '+d+' health':'No damage',bare={t:'Bare hands',s:hurt(c.v),d:-c.v,w:false};
 if(armed(c.v)){const d=dmg(c,true);return{msg:`${name(c)} hits for ${c.v}. Your ${name(DECK[S.weapon])} blocks ${Math.min(c.v,DECK[S.weapon].v)}.`,list:[{t:'Use '+name(DECK[S.weapon]),s:hurt(d),d:-d,w:true},bare]}}
 return{msg:S.weapon===null?`${name(c)} hits for ${c.v}. You have no weapon.`:`Your ${name(DECK[S.weapon])} last killed a ${RK(lastKill())}, so it can't fight this ${RK(c.v)}.`,list:[bare]}}
function bar(A){const a1=$('a1'),a2=$('a2'),left=S.need-S.faced;
 const lab=(b,k,x)=>b.innerHTML=gl(k)+`<span>${x.t}<small>${x.s}</small></span>`;
 if(A){$('msg').textContent=A.msg;lab(a1,'x',A.list[0]);a1.hidden=false;a1.className='btn hot';a1.disabled=false;a1.onclick=()=>act(0);
  if(A.list[1]){lab(a2,'s',A.list[1]);a2.hidden=false;a2.disabled=false;a2.onclick=()=>act(1);a1.classList.remove('wide');a2.classList.remove('wide');return}}
 else{$('msg').textContent=S.over||busy||roomDone()?'':S.faced?`Face ${left} more card${left>1?'s':''}. ${S.need===3?'The last one follows you.':''}`:S.need<3||live().length<4?`Last room. Face every card.`:S.avoided?'You avoided the last room, so face three of these.':'Tap a card. Face three of the four, or avoid the room.';a1.hidden=true}
 // avoid button fills the free place
 const av=canAvoid()&&!busy;a2.hidden=!!A&&!av;a2.disabled=!av;a2.onclick=avoid;a2.classList.toggle('wide',!A);a1.classList.toggle('wide',!!A&&!av);
 lab(a2,'t',{t:'Avoid room',s:av?A||tight?'Skip all four':'All four go to the bottom':S.avoided&&S.faced===0?"Can't avoid twice in a row":'Too late, you started it'})}
function pop(t,col,id){const p=$('pop'),q=SC.spot();p.textContent=t;p.style.color=col;p.style.left=q.x+'px';p.style.top=q.y+'px';p.classList.remove('go');void p.offsetWidth;p.classList.add('go')}

/* ---------- play ---------- */
const save=()=>ls.set('game',S);
function first(){return S.room.findIndex(x=>x!==null)}
function tap(id){wake();setPad(false);const i=S.room.indexOf(id);if(i<0||busy||S.over||roomDone())return;if(sel===i){const x=actions(id).list[0];if(x.d<0&&-x.d>=S.hp)return;act(0);return}sel=i;snd.tick();draw();emit('select',{id,el:els[id]})}
function act(n){if(busy||S.over||sel<0||S.room[sel]===null)return;const id=S.room[sel],x=actions(id).list[n];if(!x)return;wake();
 const at=sel,c=DECK[id],kind=isM(c)?x.w?'weapon':'bare':c.s==='D'?'equip':S.potion?'waste':'drink',before=JSON.stringify(S);
 const ev={kind,id,el:els[id],card:c,weaponId:S.weapon,weaponEl:S.weapon===null?null:els[S.weapon],amount:x.d,blocked:x.w?Math.min(c.v,DECK[S.weapon].v):0,lethal:x.d<0&&-x.d>=S.hp};
 busy=true;const wait=Math.min(450,emit('act',ev));if(wait){bar(null);timer=setTimeout(go,wait)}else go();
 function go(){busy=false;undo.push(before);
 if(isM(c)||x.d)pop(x.d>0?'+'+x.d:x.d<0?'−'+-x.d:'Blocked',x.d>0?'#8ff0c0':x.d<0?'#ff5a43':'#f6efe0',id);
 const hp0=S.hp,r=resolve(id,x.w);
 if(c.s==='D')snd.equip();else if(c.s==='H')r.d?snd.drink():snd.flip(1);else if(r.d<0){snd.hit();rumble(160,Math.min(1,-r.d/12))}else{snd.block();rumble(60,.3)}
 sel=pad&&!roomDone()?near(at):-1;
 emit('resolved',ev);if(S.hp!==hp0)emit('hp',{from:hp0,to:S.hp});next()}}
SC.pick=tap;SC.deck=DECK;
function near(i){for(const j of [i,i^1,i^2,i^3])if(S.room[j]!==null)return j;return first()}
function next(){clearTimeout(timer);save();
 if(S.over){undo=[];busy=true;draw();finish();return}
 if(roomDone()){undo=[];busy=true;draw();timer=setTimeout(()=>{dealOut(3)},650);return}
 draw()}
function dealOut(n){const had=S.room.slice();busy=false;deal();save();snd.flip(n);sel=pad?first():-1;const slots=[0,1,2,3].filter(i=>S.room[i]!==null&&S.room[i]!==had[i]);emit('deal',{slots,ids:slots.map(i=>S.room[i]),els:slots.map(i=>els[S.room[i]]),room:S.no,left:S.deck.length});draw()}
function avoid(){if(!canAvoid()||busy)return;wake();undo=[];const wait=Math.min(900,Math.max(520,emit('avoid',{ids:S.room.slice(),els:S.room.map(i=>els[i])})));S.deck.push(...S.room);S.room=[null,null,null,null];S.avoided='now';sel=-1;busy=true;snd.avoid();draw();
 timer=setTimeout(()=>{dealOut(4)},wait);}
function undoLast(){if(busy||!undo.length)return;S=JSON.parse(undo.pop());sel=pad?first():-1;snd.flip(1);save();emit('undo',{hp:S.hp});draw()}
function finish(){const sc=score(),win=S.over==='win';if(!S.counted){S.counted=true;stat.runs++;if(win){stat.wins++;stat.streak++}else stat.streak=0;stat.nb=stat.best===null||sc>stat.best;if(stat.nb)stat.best=sc;ls.set('stats',stat);save()}
 $('eT').textContent=win?'You made it out':'You died in room '+S.no;$('score').textContent=sc<0?'−'+-sc:sc;
 const b=win&&sc>S.hp?`20 health plus ${sc-20} for a last-card potion.`:win?`Your score is the ${S.hp} health you had left.`:`${name(DECK[S.killer])} (${nm(DECK[S.killer])}) finished you. The monsters still in the dungeon pile add up to ${-sc}.`;
 $('eB').textContent=`${b} You killed ${S.kills} of 26 monsters.${stat.nb&&stat.runs>1?' That is your best score yet.':''}`;
 $('endart').innerHTML='';$('end').style.setProperty('--who',`url(${win?'img/6e4fc4b1/hero.webp':pic(DECK[S.killer===null?0:S.killer])})`);
 const wait=Math.min(2600,Math.max(700,emit(win?'win':'dead',{score:sc,hp:S.hp,killer:S.killer,killerEl:S.killer===null?null:els[S.killer],room:S.no})));
 setTimeout(()=>{win?snd.win():snd.dead();if(!win)rumble(500,1);show('end')},wait)}
function start(order){clearTimeout(timer);closeAll();S=fresh(order);undo=[];sel=-1;busy=true;const wait=Math.min(1200,Math.max(380,emit('start',{els})));draw();timer=setTimeout(()=>{dealOut(4)},wait)}

/* ---------- dialogs ---------- */
const D=['title','rules','opts','end'].map($);let stack=[];
function show(id){if(id==='opts'){$('stats').innerHTML=[['Runs',stat.runs],['Wins',stat.wins],['Streak',stat.streak],['Best',stat.best===null?'–':stat.best<0?'−'+-stat.best:stat.best]].map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('')}
 if(id==='rules')$('eqtxt').textContent=S.strict?'lower than':'equal to or lower than';const d=$(id);if(!d.open)d.showModal();emit('dialog',{id,el:d});d.scrollTop=0;d.querySelector('.btn.hot').focus({preventScroll:true})}
function closeAll(){D.forEach(d=>d.open&&d.close())}
const top=()=>[...D].filter(d=>d.open).pop();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const i of ['title','end'])$(i).addEventListener('cancel',e=>e.preventDefault());
$('help').onclick=$('tHelp').onclick=$('oHelp').onclick=()=>{$('opts').close();show('rules')};$('menu').onclick=()=>show('opts');$('undo').onclick=undoLast;
$('oNew').onclick=$('again').onclick=()=>{wake();start()};$('same').onclick=()=>{wake();start(S.start)};
for(const [i,k] of [['oMusic','music'],['oSound','sound'],['oLoud','loud'],['oHint','hint'],['oStrict','strict']]){$(i).checked=opt[k];$(i).onchange=()=>{opt[k]=$(i).checked;ls.set('opt',opt);if(k==='strict'){S.strict=opt.strict;undo=[];save()}wake();emit('audio',{ac,opt,change:true});draw()}}
$('stage').onclick=()=>{if(sel>=0&&!pad){sel=-1;draw()}};

/* ---------- controller and keyboard ---------- */
function setPad(v){if(pad!==v){pad=v;document.body.classList.toggle('pad',v);emit('pad',{on:v})}}
function move(dx,dy){if(busy||S.over)return;if(sel<0){sel=first();draw();return}const x=sel%cols,y=Math.floor(sel/cols),rows=4/cols;let best=-1,bd=99;S.room.forEach((id,j)=>{if(id===null||j===sel)return;const ax=j%cols-x,ay=Math.floor(j/cols)-y,f=dx?ax*dx:ay*dy;if(f<=0)return;const s=f+2*Math.abs(dx?ay:ax);if(s<bd){bd=s;best=j}});if(best>=0){sel=best;snd.tick();draw();emit('select',{id:S.room[sel],el:els[S.room[sel]]})}}
function menuMove(d,n){const f=[...d.querySelectorAll('button,input')].filter(e=>!e.disabled);if(d.id==='rules'){d.scrollBy({top:n*140,behavior:'smooth'});return}f[(f.indexOf(document.activeElement)+n+f.length)%f.length].focus()}
function cmd(k){const d=top();
 if(d){if(k==='up')menuMove(d,-1);else if(k==='down')menuMove(d,1);else if(k==='ok'){const e=document.activeElement;(d.contains(e)&&e!==d?e:d.querySelector('.btn.hot')).click()}else if((k==='back'||k==='menu')&&(d.id==='rules'||d.id==='opts'))d.close();return}
 if(k==='left')move(-1,0);if(k==='right')move(1,0);if(k==='up')move(0,-1);if(k==='down')move(0,1);
 if(k==='ok')sel<0?move(1,0):act(0);if(k==='bare'&&sel>=0&&S.room[sel]!==null){const l=actions(S.room[sel]).list;if(isM(DECK[S.room[sel]]))act(l.length-1)}
 if(k==='avoid')avoid();if(k==='undo')undoLast();if(k==='menu')show('opts');if(k==='back'&&sel>=0){sel=-1;draw()}}
addEventListener('keydown',e=>{const inD=top(),k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',b:'bare',a:'avoid',u:'undo',m:'menu'}[e.key.length===1?e.key.toLowerCase():e.key];if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(!k&&!inD&&(e.key==='Enter'||e.key===' ')&&(document.activeElement===document.body||document.activeElement===null)){e.preventDefault();wake();cmd('ok');return}
 if(!k||(inD&&!/up|down/.test(k)))return;e.preventDefault();wake();if(!inD)document.activeElement?.blur?.();cmd(k)});
const MAP={0:'ok',1:'back',2:'bare',3:'avoid',4:'undo',9:'menu',12:'up',13:'down',14:'left',15:'right'};let was={};
function poll(){let g=null;try{g=[...(navigator.getGamepads?.()||[])].find(x=>x&&x.connected)}catch{}
 if(g){const now={};for(const i in MAP)if(g.buttons[i]?.pressed)now[MAP[i]]=1;const [x,y]=g.axes;if(x<-.6)now.left=1;if(x>.6)now.right=1;if(y<-.6)now.up=1;if(y>.6)now.down=1;
  for(const k in now)if(!was[k]){wake();setPad(true);cmd(k)}was=now}
 requestAnimationFrame(poll)}

/* ---------- boot ---------- */
function boot(h){const g=h&&h.start?h:ls.get('game',null);const ok=g&&Array.isArray(g.deck)&&Array.isArray(g.room)&&g.start?.length===44&&!g.over;
 S=ok?g:fresh();if(!ok||roomDone()||!live().length)deal();save();draw();document.fonts?.ready.then(draw);
 $('go').textContent=ok&&(S.no>1||S.faced)?`Continue from room ${S.no}`:'Enter the dungeon';$('go').onclick=()=>{wake();$('title').close();sel=pad?first():-1;snd.flip(4);draw()};
 if(!(h&&h.start))show('title');new ResizeObserver(draw).observe($('stage'));poll()}
addEventListener('pointerdown',wake,true);
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(d=>boot(d)):boot(hot?.data);
}
