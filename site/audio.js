// Music, ambience and recorded sound effects. Listens to the bus; falls back to game.js's small
// synthesised sounds until the recordings have loaded (or if they can't).
{
const A=window.AUDIO, T={};let ac=null,opt={sound:true,music:true,loud:true},master,mus,fx,air,filt,strip=null,stripLoad=null,cur=null,amb=null,want='title',hp=20,beat=0,zone='crypt',titleUp=true,over=false;
const url=f=>'audio/'+f, now=()=>ac.currentTime, rnd=a=>a[Math.random()*a.length|0], last={};
const decode=b=>new Promise((ok,no)=>{const p=ac.decodeAudioData(b,ok,no);p&&p.catch&&p.catch(no)});
const get=f=>fetch(url(f)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(decode);
function session(){try{if(navigator.audioSession)navigator.audioSession.type=opt.loud&&(opt.sound||opt.music)?'playback':'ambient'}catch{}}
function init(){master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=6;master.attack.value=.003;master.release.value=.18;master.connect(ac.destination);
 filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=18000;mus=ac.createGain();mus.gain.value=opt.music?1:0;mus.connect(filt).connect(master);
 air=ac.createGain();air.gain.value=opt.sound?1:0;air.connect(master);fx=ac.createGain();fx.gain.value=opt.sound?1:0;fx.connect(master);
 document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend().catch(()=>{}):ac.resume().catch(()=>{})});
 ac.addEventListener?.('statechange',()=>{if(ac.state==='interrupted'&&!document.hidden)setTimeout(()=>ac.resume().catch(()=>{}),400)})}
// ---------- looping beds ----------
function bed(def,bus,vol,fade){const o={def,g:ac.createGain(),dead:false};o.g.gain.value=0;o.g.connect(bus);
 (T[def.f]||(T[def.f]=get(def.f).catch(()=>{delete T[def.f];return null}))).then(b=>{if(!b||o.dead)return;const s=o.s=ac.createBufferSource();s.buffer=b;if(!def.once){s.loop=true;s.loopStart=def.a;s.loopEnd=def.a+def.d}s.connect(o.g);s.start(0,def.a||0);o.g.gain.setValueAtTime(0,now());o.g.gain.linearRampToValueAtTime(vol,now()+fade)});return o}
function drop(o,fade){if(!o||o.dead)return;o.dead=true;const t=now();o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(0,t+fade);setTimeout(()=>{try{o.s&&o.s.stop()}catch{}o.g.disconnect();if(cur?.def!==o.def&&amb?.def!==o.def)delete T[o.def.f]},fade*1000+120)}
function play(name){want=name;if(!ac)return;const d=name&&A.music[name];if(cur&&cur.def===d&&!cur.dead)return;
 const f=d&&d.once?.35:1.6;drop(cur,f);cur=null;if(d&&opt.music)cur=bed(d,mus,d.once?1:.62,d.once?.02:1.6);
 const a=A.amb[name];if(amb&&amb.def!==a){drop(amb,1.6);amb=null}if(a&&opt.sound&&!amb)amb=bed(a,air,1,2)}
function mood(){if(!ac)return;const low=hp>0&&hp<=5&&!titleUp&&!over;filt.frequency.setTargetAtTime(low?1100:18000,now(),.4);
 clearInterval(beat);beat=0;if(low){const b=()=>!document.hidden&&hit('heart',.9);b();beat=setInterval(b,hp<=2?820:1080)}}
// ---------- one-shots ----------
function hit(n,vol=1,delay=0,rate=0){if(!ac||!strip||!opt.sound)return false;const rows=A.sfx[n];if(!rows)return false;let k=Math.random()*rows.length|0;if(rows.length>1&&k===last[n])k=(k+1)%rows.length;last[n]=k;
 const s=ac.createBufferSource(),g=ac.createGain(),t=now()+delay;s.buffer=strip;s.playbackRate.value=rate||.96+Math.random()*.08;g.gain.value=vol;s.connect(g).connect(fx);s.start(t,rows[k][0],rows[k][1]);return true}
const deal=n=>{for(let i=0;i<n;i++)hit('card',.9,.05+i*.085,.94+i*.04)};
// game.js asks for a sound by name; true means a recording played
SC.snd=(n,x)=>{if(!strip||!opt.sound||!ac)return false;switch(n){
 case'flip':deal(x);break;case'tick':hit('card',.45,0,1.35);break;case'hit':break;case'block':hit('clang');break;case'equip':hit('draw');break;
 case'drink':hit('drink');hit('heal',.9,.35);break;case'avoid':hit('steps');break;case'win':hit('coins',.9,.1);break;case'dead':break;case'click':hit('click',.8);break;default:return false}return true};
const VOICE={11:'J',12:'Q',13:'K',14:'A'};
SC.on('act',e=>{if(!strip)return;if(e.kind==='weapon')hit('slash',e.weaponId!==null?.85:1,.11);else if(e.kind==='bare')hit('punch',1,.16);
 if(e.kind==='weapon'||e.kind==='bare'){const c=e.card;if(VOICE[c.v])hit(VOICE[c.v]+c.s,1,.1,1);else if(e.amount<0||Math.random()<.5)hit(c.s==='S'?'bat':'beast',.7,.1,1.12-c.v*.03)}});
SC.on('resolved',e=>{if(e.kind==='waste')hit('spill');if(e.amount<0&&(e.kind==='weapon'||e.kind==='bare')){const d=-e.amount;hit('grunt',Math.min(1,.55+d*.05),.05);if(d>=8)hit('boom',Math.min(1,.45+d*.04));else if(e.kind==='weapon')hit('punch',.6)}});
SC.on('hp',e=>{hp=e.to;hit('dice',.55,.08);mood()});
SC.on('start',()=>{over=false;hp=20;hit('shuffle');mood()});
SC.on('undo',e=>{hp=e.hp;mood()});
SC.on('draw',d=>{hp=d.state.hp;const z=d.progress<.36?'crypt':d.progress<.69?'flood':'ember';if(z!==zone){zone=z}if(!titleUp&&!over&&!d.state.over&&want!==zone)play(zone)});
SC.on('dialog',d=>{if(d.id==='title'){titleUp=true;play('title')}});
SC.on('win',()=>{over=true;mood();setTimeout(()=>play('win'),350)});SC.on('dead',()=>{over=true;mood();setTimeout(()=>play('dead'),500)});
document.getElementById('title').addEventListener('close',()=>{titleUp=false;play(over?null:zone);mood()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,input');if(b&&!b.classList.contains('card')&&!/^a[12]$/.test(b.id)&&b.id!=='go')hit('click',.8)},true);
// game.js hands over its audio context on the first tap or button press
SC.on('audio',e=>{Object.assign(opt,e.opt);session();if(e.ac&&!ac){ac=e.ac;init();stripLoad=stripLoad||get(A.strip).then(b=>strip=b).catch(()=>{});play(want)}
 if(ac&&e.change){mus.gain.setTargetAtTime(opt.music?1:0,now(),.08);fx.gain.setTargetAtTime(opt.sound?1:0,now(),.03);air.gain.setTargetAtTime(opt.sound?1:0,now(),.08);const w=want;if(opt.music&&!cur||opt.sound&&!amb){want=null;play(w)}
  if(!opt.music&&cur){drop(cur,.3);cur=null}if(!opt.sound&&amb){drop(amb,.3);amb=null}mood()}});
SC.audioState=()=>({ctx:ac&&ac.state,want,strip:!!strip,cur:cur&&cur.def.f,playing:!!(cur&&cur.s),amb:!!(amb&&amb.s),beat:!!beat});
}
