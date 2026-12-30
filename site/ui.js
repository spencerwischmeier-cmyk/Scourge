// owner: interface. Header, health, buttons, banner, title, dialogs, end screens. Look lives in ui.css.
{
const $=i=>document.getElementById(i), calm=()=>SC.calm();
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const B='#f6efe0',D='#b9b8a6',R='#ff5a43',Q='#a82a22',O='#e8b93e',P='#b5852a',K='#12262a';
/* ---------- icons: 24 box, base + shadow plane, light from top left ---------- */
const IC={
sword:`<path d="M21.5 2.5 20 8.6 10.4 18.2 5.8 13.6 15.4 4Z" fill="${B}"/><path d="M21.5 2.5 20 8.6 10.4 18.2 8.1 15.9Z" fill="${D}"/><path d="M4.3 11.3 12.7 19.7 11 21.4 2.6 13Z" fill="${O}"/><path d="M8.5 15.5 12.7 19.7 11 21.4 6.8 17.2Z" fill="${P}"/><path d="M5.9 16.3 7.7 18.1 4.4 21.4 2.6 19.6Z" fill="${B}"/><circle cx="3.2" cy="20.8" r="1.9" fill="${O}"/>`,
fist:`<path d="M7 17H17.5V22H7Z" fill="${D}"/><path d="M7 17H12V22H7Z" fill="${B}"/><rect x="3.4" y="4.6" width="4" height="9" rx="1.9" fill="${B}"/><rect x="7.9" y="3" width="4" height="10" rx="1.9" fill="${B}"/><rect x="12.4" y="3.4" width="4" height="10" rx="1.9" fill="${B}"/><rect x="16.9" y="5" width="3.8" height="9" rx="1.9" fill="${D}"/><path d="M3.4 10H20.7V13.5A5 5 0 0 1 15.7 18.3H8.4A5 5 0 0 1 3.4 13.5Z" fill="${B}"/><path d="M20.7 10V13.5A5 5 0 0 1 15.7 18.3H11.5C15.5 17 17.2 14 17.5 10Z" fill="${D}"/><path d="M3.4 10.6H12.4A2.2 2.2 0 0 1 12.4 15H8" fill="none" stroke="${K}" stroke-width="1.3" stroke-linecap="round"/>`,
flask:`<path d="M9 2H15V4.8H9Z" fill="${O}"/><path d="M12.5 2H15V4.8H12.5Z" fill="${P}"/><path d="M9.7 5.6H14.3V10L19.6 18.3A2.5 2.5 0 0 1 17.5 22H6.5A2.5 2.5 0 0 1 4.4 18.3L9.7 10Z" fill="${B}"/><path d="M8.2 14H15.8L18.3 18.4A1.5 1.5 0 0 1 17 20.6H7A1.5 1.5 0 0 1 5.7 18.4Z" fill="${R}"/><path d="M12.6 14H15.8L18.3 18.4A1.5 1.5 0 0 1 17 20.6H13C14.6 18.6 14.2 16 12.6 14Z" fill="${Q}"/><circle cx="9.3" cy="17" r="1.1" fill="#ffc2b3"/>`,
equip:`<path d="M10 1.5 12.8 5V14.5H7.2V5Z" fill="${B}"/><path d="M10 1.5 12.8 5V14.5H10Z" fill="${D}"/><path d="M3.8 14H16.2V16.6H3.8Z" fill="${O}"/><path d="M10 14H16.2V16.6H10Z" fill="${P}"/><path d="M8.8 16.6H11.2V21H8.8Z" fill="${B}"/><circle cx="10" cy="21.3" r="1.8" fill="${O}"/><path d="M19 2.5 23 7.5H20.5V12H17.5V7.5H15Z" fill="${B}"/>`,
toss:`<path d="M4 4.5 13.5 2 17 15 7.5 17.5Z" fill="${B}"/><path d="M13.5 2 17 15 7.5 17.5 11 13Z" fill="${D}"/><path d="M9 7.5c-1.9-1.7-3.3.7.9 4.2 2.5-4.5 0-5.7-.9-4.2Z" fill="${R}"/><path d="M12 19.5H22M15 22.3H20" stroke="${D}" stroke-width="1.7" stroke-linecap="round"/>`,
avoid:`<path d="M1.5 22V10A6.5 6.5 0 0 1 14.5 10V22Z" fill="${D}"/><path d="M1.5 22V10A6.5 6.5 0 0 1 8 3.5V22Z" fill="${B}"/><path d="M4 22V10.4A4 4 0 0 1 12 10.4V22Z" fill="#2f7c80"/><path d="M4 22V10.4A4 4 0 0 1 8 6.4V22Z" fill="#164850"/><path d="M9 13.3H16.5V9.8L23 15 16.5 20.2V16.7H9Z" fill="${O}"/><path d="M9 15H23L16.5 20.2V16.7H9Z" fill="${P}"/>`,
skull:`<path d="M12 2C6.5 2 3 5.8 3 10.5 3 13.7 4.7 15.5 6.5 16.5V21.5H17.5V16.5C19.3 15.5 21 13.7 21 10.5 21 5.8 17.5 2 12 2Z" fill="${B}"/><path d="M15 2.6C19 3.8 21 7 21 10.5 21 13.7 19.3 15.5 17.5 16.5V21.5H13.5C16.5 15 17.5 8 15 2.6Z" fill="${D}"/><circle cx="8.3" cy="11.5" r="2.5" fill="${K}"/><circle cx="15.5" cy="11.5" r="2.5" fill="${K}"/><path d="M12 14 10.7 16.5H13.3Z" fill="${K}"/><path d="M9.7 18.5V21.5M12 18.5V21.5M14.3 18.5V21.5" stroke="${K}" stroke-width="1.1"/>`,
door:`<path d="M3 22V11A9 9 0 0 1 21 11V22Z" fill="${D}"/><path d="M3 22V11A9 9 0 0 1 12 2V22Z" fill="${B}"/><path d="M6.2 22V11.2A5.8 5.8 0 0 1 17.8 11.2V22Z" fill="${K}"/><path d="M9 22V13A3 3 0 0 1 15 13V22Z" fill="#8fd0c6"/><path d="M9 22H15L17.8 22 15 16.5 15 22Z" fill="#4d9c98"/>`,
book:`<path d="M2 4.5C6 3 9.5 3.5 12 5.5V20.5C9.5 18.5 6 18 2 19.5Z" fill="${B}"/><path d="M22 4.5C18 3 14.5 3.5 12 5.5V20.5C14.5 18.5 18 18 22 19.5Z" fill="${D}"/><path d="M4.5 8.2C6.5 7.7 8.2 8 9.7 8.8M4.5 11.7C6.5 11.2 8.2 11.5 9.7 12.3M14.3 8.8C15.8 8 17.5 7.7 19.5 8.2" stroke="${K}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M16 3.8H19V13L17.5 11.5 16 13Z" fill="${R}"/>`,
cup:`<path d="M5.5 4.5H2.5C2.5 9 4 11 7 11.5M18.5 4.5H21.5C21.5 9 20 11 17 11.5" stroke="${P}" stroke-width="1.9" fill="none"/><path d="M5.5 2.5H18.5V8A6.5 6.5 0 0 1 5.5 8Z" fill="${O}"/><path d="M13.5 2.5H18.5V8A6.5 6.5 0 0 1 12 14.5C14 11 14.3 7 13.5 2.5Z" fill="${P}"/><path d="M10.7 14H13.3V18H10.7Z" fill="${P}"/><path d="M7 18H17V21.5H7Z" fill="${O}"/><path d="M12.5 18H17V21.5H12.5Z" fill="${P}"/>`,
pad:`<path d="M6.5 6H17.5C21 6 23 13 22.5 17 22.2 19.5 19.5 19.8 18 17.5L16.5 15.5H7.5L6 17.5C4.5 19.8 1.8 19.5 1.5 17 1 13 3 6 6.5 6Z" fill="${B}"/><path d="M15 6H17.5C21 6 23 13 22.5 17 22.2 19.5 19.5 19.8 18 17.5L16.5 15.5H13C15 12.5 15.7 9.5 15 6Z" fill="${D}"/><path d="M7.5 8.5V13M5.25 10.75H9.75" stroke="${K}" stroke-width="1.7"/><circle cx="16.7" cy="9.3" r="1.2" fill="${R}"/><circle cx="18.5" cy="12" r="1.2" fill="${K}"/>`,
again:`<path d="M12 4A8 8 0 1 1 4.2 10" fill="none" stroke="${B}" stroke-width="3.2"/><path d="M13.5 0V8L7.5 4Z" fill="${B}"/><path d="M20 12A8 8 0 0 1 12 20" fill="none" stroke="${D}" stroke-width="3.2"/>`};
const PIC={sword:'sword',fist:'fist',flask:'flask',equip:'shield',toss:'flask',avoid:'door',skull:'skull',door:'door',book:'deck',cup:'crown',pad:'shield',again:'deck'};
const ico=(n,c='ic')=>`<img class="${c}" src="img/6e4fc4b1/i-${PIC[n]}.webp" alt="" draggable="false">`;

/* ---------- buttons: the engine rewrites their contents, so the icon goes back in before the next paint ---------- */
const KIND=[[/^Use/,'sword'],[/^Bare/,'fist'],[/^Equip/,'equip'],[/^Drink/,'flask'],[/^Discard/,'toss'],[/^Avoid/,'avoid']];
function dress(b){if(b.querySelector('.ic'))return;const s=b.querySelector(':scope>span:not(.g)'),t=s?s.textContent:'',k=KIND.find(x=>x[0].test(t)),dead=/This kills you$/.test(t);
 b.classList.toggle('lethal',dead);if(k)(s||b).insertAdjacentHTML(s?'beforebegin':'afterbegin',ico(dead?'skull':k[1]))}
for(const i of ['a1','a2'])new MutationObserver(()=>dress($(i))).observe($(i),{childList:true});
const plain=(id,n)=>{const b=$(id),f=()=>{if(!b.querySelector('.ic'))b.insertAdjacentHTML('afterbegin',ico(n))};f();new MutationObserver(f).observe(b,{childList:true})};
plain('go','door');plain('tHelp','book');plain('oHelp','book');plain('again','door');plain('same','again');

/* ---------- d20: a real icosahedron, turned in 3D and drawn as flat planes ---------- */
const newDie=(()=>{const f=(1+5**.5)/2,V=[];for(const a of [-1,1])for(const b of [-f,f])V.push([0,a,b],[a,b,0],[b,0,a]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((x,i)=>x-b[i]),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
 const near=(a,b)=>Math.abs(dot(sub(a,b),sub(a,b))-4)<.01,F=[];
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(near(V[i],V[j])&&near(V[j],V[k])&&near(V[i],V[k])){const n=X(sub(V[j],V[i]),sub(V[k],V[i]));F.push(dot(n,V[i])>0?[i,j,k]:[i,k,j])}
 // rest pose: face 0 towards the viewer with a corner up (y runs down, z towards the viewer)
 const c0=un(F[0].reduce((a,i)=>a.map((x,q)=>x+V[i][q]),[0,0,0])),up=un(sub(V[F[0][0]],c0.map(x=>x*dot(V[F[0][0]],c0)))),rt=X(up,c0);
 const P=V.map(v=>[dot(v,rt)/2,-dot(v,up)/2,dot(v,c0)/2]);
 const NUM=[20,7,13,2,17,9,4,15,11,6,19,1,14,8,3,16,10,5,18,12],SH=['#74191a','#8f2220','#a82a22','#bf3526','#d8412f','#ee4f3a','#ff6e57','#ff9a86'],DK=['#1c0b10','#260e13','#341318','#43181b','#571d1e','#6b2423','#823030','#9c403c'],L=un([-.55,-.72,.62]),CAM=3.4,U=31.3;
 return(host,big)=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','-33 -32 66 66');svg.setAttribute('class','d20');svg.setAttribute('aria-hidden','true');
  svg.innerHTML=F.map((_,i)=>`<g><path/><text text-anchor="middle" y="${i?7:7.5}"></text></g>`).join('');host.append(svg);
  const G=[...svg.children].map(g=>[g,g.firstChild,g.lastChild]);let raf=0,val=20;
  function pose(ax,th,rolling){const c=Math.cos(th),s=Math.sin(th),pal=val===0?DK:SH;
   const R=P.map(v=>{const d=dot(ax,v)*(1-c),k=X(ax,v);return[v[0]*c+k[0]*s+ax[0]*d,v[1]*c+k[1]*s+ax[1]*d,v[2]*c+k[2]*s+ax[2]*d]}),S=R.map(v=>{const q=U*CAM/(CAM-v[2]);return[v[0]*q,v[1]*q]});
   F.forEach((t,i)=>{const [g,path,txt]=G[i],[A,B,C]=t.map(j=>S[j]),area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
    // screen winding flips with y, so front faces come out one sign only
    if(area*sign<=0){g.style.display='none';return}g.style.display='';
    const n=un(t.reduce((a,j)=>a.map((x,q)=>x+R[j][q]),[0,0,0])),l=Math.max(0,Math.min(7,Math.round(dot(n,L)*6.4+.5))),col=pal[l];
    path.setAttribute('d',`M${A[0].toFixed(2)} ${A[1].toFixed(2)}L${B[0].toFixed(2)} ${B[1].toFixed(2)}L${C[0].toFixed(2)} ${C[1].toFixed(2)}Z`);path.setAttribute('fill',col);path.setAttribute('stroke',pal[Math.max(0,l-1)]);
    const show=big?n[2]>.6||(i===0&&!rolling):rolling&&n[2]>.72;txt.style.display=show?'':'none';if(!show)return;
    const e=(A[0]+B[0]+C[0])/3,h=(A[1]+B[1]+C[1])/3,[r,q]=sign>0?[B,C]:[C,B],w=34.64;
    const v=i===0?val:NUM[i]===val?20:NUM[i];if(txt.textContent!==String(v))txt.textContent=v;txt.setAttribute('transform',`matrix(${((r[0]-q[0])/w).toFixed(3)} ${((r[1]-q[1])/w).toFixed(3)} ${((e-A[0])/20).toFixed(3)} ${((h-A[1])/20).toFixed(3)} ${e.toFixed(2)} ${h.toFixed(2)})`)})}
  const Z=[0,0,1],rest=()=>pose(Z,0,false);
  let sign=1;{const [A,B,C]=F[0].map(j=>P[j]);sign=Math.sign((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))}
  return{svg,stop(){cancelAnimationFrame(raf)},set(n){cancelAnimationFrame(raf);val=n;rest()},
   roll(n,turns,dir,ms,delay,done){cancelAnimationFrame(raf);val=n;const ax=un([dir*(.7+Math.random()*.5),-(.5+Math.random()*.6),dir*.45]),th=Math.PI*2*turns,t0=performance.now()+delay;
    const f=t=>{const q=Math.max(0,Math.min(1,(t-t0)/ms));if(q>=1){rest();done&&done();return}pose(ax,-th*(1-q)**2.6,true);raf=requestAnimationFrame(f)};pose(ax,-th,true);raf=requestAnimationFrame(f)}}}})();

/* ---------- health ---------- */
const life=$('life'),bar=$('bar'),hp=$('hp');life.querySelector('svg').remove();
const hw=mk('span','hpw'),hd=mk('span','die'),die=newDie(hd);hp.before(hw);hw.append(hd,hp);
const bw=mk('div','barw'),fx=mk('div','barfx','<i></i>'.repeat(20)+'<b class="shine"></b>');bar.before(bw);bw.append(bar,fx);
const cells=[...fx.querySelectorAll('i')],shine=fx.querySelector('.shine');
let shown=null,anims=[];
const an=(e,k,o)=>{const a=e.animate(k,o);anims.push(a);return a};
function health(from,to){
 anims.forEach(a=>a.cancel());anims=[];hw.classList.remove('run');if(calm()){die.set(to);return}
 const d=to-from,n=Math.abs(d),big=n>=20;
 if(d<0)for(let i=to;i<from;i++){const c=cells[i],k=from-1-i;c.className='ghost';
  an(c,[{opacity:1,transform:'none'},{opacity:1,transform:'translateY(1px)',offset:.25},{opacity:0,transform:`translateY(13px) rotate(${i%2?14:-11}deg)`}],{duration:300,delay:240+k*34,easing:'cubic-bezier(.5,0,.9,.6)',fill:'backwards'})}
 else{for(let i=from;i<to;i++){const c=cells[i],k=i-from,w=60+k*(big?22:46);c.className='cover';
   an(c,[{opacity:1},{opacity:0}],{duration:60,delay:w,fill:'backwards'});
   if(bar.children[i])an(bar.children[i],[{transform:'scaleY(1.45)'},{transform:'scaleY(.92)',offset:.6},{transform:'none'}],{duration:240,delay:w,easing:'ease-out'})}
  an(shine,[{opacity:.85,transform:'translateX(0) skewX(-18deg)'},{opacity:.85,transform:`translateX(${to*5}%) skewX(-18deg)`,offset:.85},{opacity:0,transform:`translateX(${to*5+6}%) skewX(-18deg)`}],{duration:560,delay:120,easing:'cubic-bezier(.3,.2,.4,1)'})}
 const ms=Math.min(600,410+n*14),h=Math.min(20,7+n*1.3),x=d<0?Math.min(9,n):0;
 hw.classList.add('run');die.roll(to,Math.min(2.6,.9+n*.14),d<0?-1:1,ms,0,()=>hw.classList.remove('run'));
 an(hw,[{transform:'none',easing:'cubic-bezier(.2,.7,.4,1)'},{transform:`translate(${x}px,${-h}px) scale(1.08)`,offset:.32,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translate(${x*.4}px,2px) scale(1.08,.9)`,offset:.68},{transform:`translateY(${-h*.22}px)`,offset:.84},{transform:'none'}],{duration:ms+40})}
const vig=mk('div');vig.id='vig';$('table').after(vig);

/* ---------- the way out ---------- */
const N=14,way=mk('div','','<div class="steps">'+'<i></i>'.repeat(N)+'</div><div class="run"><svg viewBox="0 0 14 14"><path d="M7 .5C3.5 1 2.6 4 3 6.5 1.5 8 1 11 1 13.5H13C13 11 12.5 8 11 6.5 11.4 4 10.5 1 7 .5Z" fill="#ff5a43"/><path d="M7 .5C10.5 1 11.4 4 11 6.5 12.5 8 13 11 13 13.5H8.5C9.5 9 9.5 4 7 .5Z" fill="#a82a22"/><path d="M4.8 5.5C5 3.5 6 2.8 7 2.8S9 3.5 9.2 5.5C8.5 7 5.5 7 4.8 5.5Z" fill="#3a0d0b"/></svg></div><svg class="out" viewBox="0 0 14 16"><path d="M0 16V7A7 7 0 0 1 14 7V16Z" fill="#b9b8a6"/><path d="M0 16V7A7 7 0 0 1 7 0V16Z" fill="#f6efe0"/><path d="M3 16V7.2A4 4 0 0 1 11 7.2V16Z" fill="#e8b93e"/></svg>');
way.id='way';life.append(way);
const steps=[...way.querySelectorAll('i')],runner=way.querySelector('.run');

/* ---------- room banner ---------- */
const ban=mk('div','','<div class="band"></div><b></b>');ban.id='roomban';ban.setAttribute('aria-hidden','true');$('stage').append(ban);
let banT=0,banner=false;
function flourish(txt,y){clearTimeout(banT);ban.classList.remove('go');if(calm())return;ban.lastChild.textContent=txt;ban.style.top=y+'px';void ban.offsetWidth;ban.classList.add('go');banT=setTimeout(()=>ban.classList.remove('go'),760);
 $('roomno').animate([{transform:'translateY(-9px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'})}
SC.on('deal',()=>{banner=true});

/* ---------- every redraw ---------- */
let lastProg=-1,lastMsg='',nums=['',''];
SC.on('draw',e=>{const S=e.state;
 if(S.hp!==shown){shown===null?die.set(S.hp):health(shown,S.hp);shown=S.hp;const q=Math.max(0,Math.min(1,(20-S.hp)/19));
  life.style.setProperty('--beat',(1.9-1.2*q).toFixed(2)+'s');life.style.setProperty('--amp',(1.05+.17*q).toFixed(3))}
 const low=S.hp>0&&S.hp<=5;life.classList.toggle('low',low);life.classList.toggle('gone',S.hp<=0);vig.classList.toggle('on',low&&!S.over);
 if(e.progress!==lastProg){lastProg=e.progress;const p=Math.max(0,Math.min(1,e.progress));runner.style.transform=`translateX(${(p*100).toFixed(2)}%)`;steps.forEach((s,i)=>s.classList.toggle('on',(i+.5)/N<p))}
 for(const c of document.querySelectorAll('.card.live>.tag')){const t=c.textContent,n=t[0]==='−'?parseInt(t.slice(1),10):0;c.dataset.k=n?n>=S.hp?'dead':'hurt':t[0]==='+'?'heal':t==='Equip'?'arm':'none'}
 [S.deck.length,S.discard.length].forEach((v,i)=>{if(nums[i]!==''&&nums[i]!==v&&!calm())$('l'+i*2).querySelector('b')?.animate([{transform:'translateY(-4px) scale(1.18)'},{transform:'none'}],{duration:220,easing:'ease-out'});nums[i]=v});
 const m=$('msg').textContent;if(m!==lastMsg){lastMsg=m;if(!calm()&&m)$('msg').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'})}
 if(banner){banner=false;const n=S.room.filter(x=>x!==null).length;flourish(n<4||S.need<3?'Last room':'Room '+S.no,(e.tableTop+(e.inset||0))/2)}
});

/* ---------- title ---------- */
{const h=document.querySelector('.poster h2'),t=h.textContent;h.setAttribute('aria-label',t);h.innerHTML=[...t].map((c,i)=>`<span aria-hidden="true" data-l="${c}" style="--i:${i}">${c}</span>`).join('');
 h.insertAdjacentHTML('afterend',`<div class="dagger" aria-hidden="true"><svg viewBox="0 0 300 26"><path d="M66 8H262L298 13 262 18H66Z" fill="#f6efe0"/><path d="M66 13H298L262 18H66Z" fill="#9fb4b0"/><path d="M54 0H62C66 5 66 21 62 26H54C58 18 58 8 54 0Z" fill="#e8b93e"/><path d="M57.5 13H65C65 19 64 23 62 26H54C56.5 21 57.5 17 57.5 13Z" fill="#b5852a"/><path d="M14 9H56V17H14Z" fill="#d8412f"/><path d="M14 13H56V17H14Z" fill="#a82a22"/><path d="M22 9 26 17M31 9 35 17M40 9 44 17" stroke="#7d1c1a" stroke-width="2"/><circle cx="9" cy="13" r="8" fill="#e8b93e"/><path d="M14.7 7.3A8 8 0 0 1 3.3 18.7Z" fill="#b5852a"/></svg><i></i></div>`)}

/* ---------- rules, menu ---------- */
const HI={Rooms:'door',Avoiding:'avoid',Weapons:'sword','Bare hands':'fist',Potions:'flask',Scoring:'cup',Controls:'pad'};
document.querySelectorAll('#rules h3').forEach(h=>{const n=HI[h.textContent.trim()];if(n)h.insertAdjacentHTML('afterbegin',ico(n))});

/* ---------- dialogs leave as bare slabs, so closing never holds up play ---------- */
function ghost(d){if(calm())return;const r=d.getBoundingClientRect();if(!r.width)return;
 const g=mk('div','dghost'+(d.id==='title'?' tg':''));
 if(d.id==='title'){const s=d.querySelector(':scope>svg');if(s){const c=s.cloneNode(true);c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.removeAttribute('id');g.append(c)}}
 else{const s=mk('div','slab');Object.assign(s.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});g.append(s)}
 document.body.append(g);setTimeout(()=>g.remove(),d.id==='title'?460:220)}
for(const i of ['title','rules','opts','end']){const d=$(i),c=d.close;let mine=false;
 d.close=function(...a){if(!d.open)return;mine=true;ghost(d);c.apply(d,a);if(i==='end')endOff()};
 d.addEventListener('close',()=>{if(!mine&&i==='end')endOff();mine=false})}

/* ---------- end screens ---------- */
const end=$('end'),art=end.querySelector('.art'),sc=$('score'),sw=mk('div','scw'),so=mk('b');so.setAttribute('aria-hidden','true');sc.before(sw);sw.append(sc,so);
$('endart').insertAdjacentHTML('beforebegin','<g id="endback"></g>');$('endart').insertAdjacentHTML('afterend','<g id="endfront"></g>');
const medal=mk('div');medal.id='medal';medal.setAttribute('aria-hidden','true');end.prepend(medal);
const ed=mk('div');ed.id='enddie';ed.setAttribute('aria-hidden','true');art.after(ed);const edie=newDie(ed,true);
const cv=mk('canvas');cv.id='endfx';end.append(cv);
let res=null,eraf=0,sraf=0,bits=[];
SC.on('win',e=>{res={win:true,score:e.score,hp:e.hp}});SC.on('dead',e=>{res={win:false,score:e.score,hp:0}});
const coin=(x,y,r=7)=>`<ellipse cx="${x}" cy="${y+2.5}" rx="${r}" ry="${r*.42}" fill="#8a6220"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.42}" fill="#e8b93e"/><path d="M${x-r*.6} ${y-.3}A${r*.6} ${r*.22} 0 0 1 ${x+r*.2} ${y-r*.2}" stroke="#ffe7a3" stroke-width="1.2" fill="none"/>`;
function hoard(cx,w,h){let s=`<path d="M${cx-w} 592C${cx-w*.7} ${592-h*.8} ${cx-w*.3} ${592-h} ${cx} ${592-h} ${cx+w*.4} ${592-h} ${cx+w*.75} ${592-h*.7} ${cx+w} 592Z" fill="#b5852a"/>`;
 for(let r=0;r<5;r++){const k=r/4,y=592-h*(1-k)+4,ww=w*(.18+.78*k),n=2+r*2;for(let i=0;i<n;i++)s+=coin(cx+(n>1?(i/(n-1)*2-1):0)*ww*.92,y+((i*7+r*3)%5)-1,7.5)}return s}
function endOn(){if(!res)return;endOff();const w=res.win,v=res.score;end.classList.add(w?'won':'lost');
 if(w){let r='';for(let i=0;i<16;i++){const a=i*Math.PI/8,b=a+.17;r+=`<path d="M200 520L${(200+420*Math.cos(a)).toFixed(1)} ${(520+420*Math.sin(a)).toFixed(1)}L${(200+420*Math.cos(b)).toFixed(1)} ${(520+420*Math.sin(b)).toFixed(1)}Z"/>`}
  $('endback').innerHTML=`<rect y="400" width="400" height="200" fill="#2f7c80"/><g class="rays" fill="#8fd0c6">${r}</g><circle class="sun" cx="200" cy="520" r="74" fill="#f6efe0"/><circle class="sun s2" cx="200" cy="520" r="58" fill="#ffe7a3"/>`;
  $('endfront').innerHTML=`<g class="hoard">${hoard(62,74,40)}</g><g class="hoard h2">${hoard(338,78,48)}<path d="M316 548 322 535 330 543 338 531 346 543 354 535 360 548 357 558H319Z" fill="#e8b93e"/><path d="M338 531 346 543 354 535 360 548 357 558H338Z" fill="#b5852a"/><circle cx="338" cy="549" r="3" fill="#d8412f"/></g>`;
  const t=v>=20?['#ffe7a3','#e8b93e','#b5852a','#8a6220']:v>=10?['#f6faf8','#c3d0ce','#8b9f9e','#5d7271']:['#f0b58c','#c47c4c','#91522c','#66371c'];
  medal.innerHTML=`<svg viewBox="0 0 70 116"><path d="M17 0H35V56L17 44Z" fill="#d8412f"/><path d="M35 0H53V44L35 56Z" fill="#a82a22"/><path d="M29 0H35V52L29 48Z" fill="#f6efe0"/><path d="M35 0H41V48L35 52Z" fill="#b9b8a6"/><circle cx="35" cy="80" r="30" fill="${t[3]}"/><circle cx="35" cy="77" r="30" fill="${t[1]}"/><path d="M56 56A30 30 0 0 1 14 98Z" fill="${t[2]}"/><circle cx="35" cy="77" r="22" fill="${t[2]}"/><path d="M50.5 61.5A22 22 0 0 1 19.5 92.5Z" fill="${t[1]}"/><path d="M12 68A24.5 24.5 0 0 1 24 54.5" stroke="${t[0]}" stroke-width="3" fill="none" stroke-linecap="round"/>${v>=30?`<path d="M35 61 39.5 71 50 72 42 79 44.5 89.5 35 84 25.5 89.5 28 79 20 72 30.5 71Z" fill="${t[0]}"/>`:`<g transform="translate(35 78) scale(1.35)"><use href="#sH" fill="${t[0]}"/></g>`}</svg>`}
 else{$('endback').innerHTML='<rect y="400" width="400" height="200" fill="#1c0b10" opacity=".78"/><path d="M0 400H400V600H0Z M200 392C120 392 92 470 92 600H308C308 470 280 392 200 392Z" fill="#12070b" fill-rule="evenodd" opacity=".55"/><path class="glow" d="M96 600C96 470 130 402 200 402S304 470 304 600Z" fill="#a82a22" opacity=".55"/>';$('endfront').innerHTML='';medal.innerHTML=''}
 edie.set(res.hp);if(calm())return;edie.roll(res.hp,2.4,1,720,120);
 const txt=sc.textContent;sw.classList.add('run');so.textContent=w?'0':txt;
 if(w){const T=Math.min(820,250+v*24),t0=performance.now();const f=t=>{const q=Math.max(0,Math.min(1,(t-t0-60)/T));if(q>=1){done();so.textContent=txt;return}so.textContent=Math.round(v*(1-(1-q)**2.2));sraf=requestAnimationFrame(f)};sraf=requestAnimationFrame(f)}
 else so.animate([{opacity:0,transform:'scale(2.7) rotate(-9deg)'},{opacity:1,transform:'scale(1.9) rotate(-7deg)',offset:.35},{opacity:1,transform:'scale(.9) rotate(-3deg)',offset:.62},{transform:'scale(1.05) rotate(-3deg)',offset:.8},{opacity:1,transform:'none'}],{duration:460,delay:200,fill:'both',easing:'cubic-bezier(.4,0,.6,1)'}).finished.then(a=>{done();a.cancel()},()=>{});
 function done(){sw.classList.remove('run');if(w)sw.animate([{transform:'scale(1.16)'},{transform:'none'}],{duration:260,easing:'ease-out'})}
 particles(w)}
function endOff(){edie.stop();cancelAnimationFrame(eraf);cancelAnimationFrame(sraf);so.getAnimations().forEach(a=>a.cancel());sw.classList.remove('run');end.classList.remove('won','lost');bits=[];cv.width=cv.height=0}
function particles(win){const r=end.getBoundingClientRect(),W=end.clientWidth,H=end.clientHeight,ah=art.clientHeight||190,z=Math.min(2,devicePixelRatio||1),c=cv.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a);
 cv.width=W*z;cv.height=H*z;cv.style.width=W+'px';cv.style.height=H+'px';
 bits=[];if(win)for(let i=0;i<44;i++){const a=rnd(-2.75,-.4),s=rnd(230,560);bits.push({x:W/2,y:ah*.7,vx:Math.cos(a)*s*(W/390),vy:Math.sin(a)*s,r:rnd(4,7.5),p:rnd(0,6),w:rnd(5,11),t:-rnd(0,.22),l:rnd(1.5,2.7)})}
 let born=0,last=0,age=0;
 const f=t=>{const dt=last?Math.min(.034,(t-last)/1000):0;last=t;age+=dt;c.setTransform(z,0,0,z,0,0);c.clearRect(0,0,W,H);
  if(!win&&age<6){born+=dt*9;while(born>1){born--;bits.push({x:rnd(W*.06,W*.94),y:ah+rnd(-8,4),vx:rnd(-9,9),vy:-rnd(28,70),r:rnd(1.2,2.7),p:rnd(0,6),w:rnd(2,4),t:0,l:rnd(1.6,3)})}}
  bits=bits.filter(b=>b.t<b.l&&b.y<H+10);
  for(const b of bits){b.t+=dt;if(b.t<0)continue;const k=b.t/b.l;
   if(win){b.vy+=720*dt;b.vx*=1-.7*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.p+=b.w*dt;const q=Math.cos(b.p),h=Math.max(.14,Math.abs(q))*b.r;c.globalAlpha=Math.min(1,(1-k)*3);
    c.fillStyle='#8a6220';c.beginPath();c.ellipse(b.x,b.y+1.6,b.r,h,.3,0,7);c.fill();c.fillStyle=q>0?'#e8b93e':'#c9982f';c.beginPath();c.ellipse(b.x,b.y,b.r,h,.3,0,7);c.fill();
    if(q>.45){c.fillStyle='#ffe7a3';c.beginPath();c.ellipse(b.x-b.r*.25,b.y-h*.3,b.r*.4,h*.28,.3,0,7);c.fill()}}
   else{b.x+=(b.vx+Math.sin(b.p+=b.w*dt)*12)*dt;b.y+=b.vy*dt;c.globalAlpha=Math.min(1,k*6,(1-k)*1.8);c.fillStyle=k<.4?'#ffb38f':k<.75?'#ff5a43':'#a82a22';c.beginPath();c.moveTo(b.x,b.y-b.r*1.5);c.lineTo(b.x+b.r,b.y);c.lineTo(b.x,b.y+b.r*1.5);c.lineTo(b.x-b.r,b.y);c.fill()}}
  c.globalAlpha=1;if(end.open&&(bits.length||(!win&&age<6)))eraf=requestAnimationFrame(f);else c.clearRect(0,0,W,H)};
 eraf=requestAnimationFrame(f)}
SC.on('dialog',e=>{if(e.id==='end')endOn()});
}
