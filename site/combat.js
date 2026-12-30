// owner: combat
// Strikes, monster attacks, blocked blows and the death sequence. Two canvases drawn by one loop
// (A inside #fx over the cards, B over the whole app for edge flash and death), plus short-lived
// card "ghosts" (clones of the face) that split or shatter while the real card travels to its pile.
{
const $=i=>document.getElementById(i), TAU=Math.PI*2, {PAL}=window.CARDART;
const BONE='#f6efe0',BSH='#cfc6b2',INK='#12151c',RED='#ff5a43',RED2='#d8412f',RED3='#8f2119',GOLD='#e8b93e',GOLD2='#a87a1c',MIST='#8fd0c6';
const rnd=(a,b)=>a+Math.random()*(b-a), cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>cl((t-a)/(b-a)), outC=t=>1-(1-t)**3, inQ=t=>t*t, back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
const P=d=>new Path2D(d);

/* ---------- canvases and loop ---------- */
const mk=(id,host)=>{const c=document.createElement('canvas');c.className='cbt';c.id=id;c.setAttribute('aria-hidden','true');host.append(c);return{c,x:c.getContext('2d'),w:0,h:0,d:1,fx:[],dirty:false}};
const A=mk('cbtA',$('fx')),B=mk('cbtB',$('app'));
function size(L,w,h,cap){const d=Math.min(window.devicePixelRatio||1,cap);if(L.w===w&&L.h===h&&L.d===d)return;L.w=w;L.h=h;L.d=d;L.c.width=Math.round(w*d);L.c.height=Math.round(h*d);L.c.style.width=w+'px';L.c.style.height=h+'px'}
let parts=[],raf=0,last=0,stop=0,W=390,H=500,C=150,off=[0,0];
// fx: {d:duration ms, f(ctx,t ms,progress), rt:ignores hit-stop, k:kind}
const add=(L,d,f,o={})=>{const e={t:-(o.at||0),d,f,rt:o.rt,k:o.k||''};L.fx.push(e);kick();return e};
function kick(){if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(loop)}}
function wipe(L){L.x.setTransform(1,0,0,1,0,0);L.x.clearRect(0,0,L.c.width,L.c.height)}
function layer(L,rt,dt){
 if(!L.fx.length&&!(L===A&&parts.length)){if(L.dirty){wipe(L);L.dirty=false;if(L===B)L.c.style.visibility='hidden'}return false}
 wipe(L);if(L===B&&!L.dirty)L.c.style.visibility='visible';L.dirty=true;const x=L.x;
 for(const e of L.fx){e.t+=(e.rt?rt:dt)*(e.v||1);if(e.t<0||e.t>e.d)continue;x.setTransform(L.d,0,0,L.d,0,0);x.globalAlpha=1;e.f(x,e.t,e.t/e.d)}
 L.fx=L.fx.filter(e=>e.t<=e.d);
 if(L===A){x.setTransform(L.d,0,0,L.d,0,0);drawParts(x,dt)}
 return true}
function loop(now){raf=0;const rt=last?Math.min(120,now-last):16;last=now;let dt=rt;if(stop>0){const s=Math.min(stop,rt);stop-=s;dt=rt-s}
 const a=layer(A,rt,dt),b=layer(B,rt,dt);if(a||b)raf=requestAnimationFrame(loop)}

/* ---------- particles: flat shards, drops, sparks, dust ---------- */
const HUES=new Map();
function part(k,x,y,vx,vy,s,life,col,o={}){if(parts.length<170)parts.push({k,x,y,vx,vy,s,t:0,l:life,col,r:rnd(0,TAU),w:rnd(-11,11),g:o.g??1500,dr:o.dr??1.8,sh:rnd(.5,1)})}
function drawParts(x,dt){const s=dt/1000;let n=0;for(const p of parts){p.t+=dt;if(p.t>=p.l)continue;parts[n++]=p;const q=1-p.dr*s;p.vx*=q;p.vy=p.vy*q+p.g*s;p.x+=p.vx*s;p.y+=p.vy*s;p.r+=p.w*s;
  const u=p.t/p.l,z=p.s*(u>.55?1-(u-.55)/.45:1);if(z<.3)continue;x.fillStyle=p.col;
  if(p.k==='spark'){const v=Math.hypot(p.vx,p.vy)||1,l=Math.min(z*9,4+v*.045),a=p.vx/v,b=p.vy/v;x.beginPath();x.moveTo(p.x+a*3,p.y+b*3);x.lineTo(p.x-b*z*.5,p.y+a*z*.5);x.lineTo(p.x-a*l,p.y-b*l);x.lineTo(p.x+b*z*.5,p.y-a*z*.5);x.fill();continue}
  if(p.k==='drop'){const v=Math.hypot(p.vx,p.vy)||1,a=Math.atan2(p.vy,p.vx),l=1+Math.min(1.6,v/420);x.beginPath();x.ellipse(p.x,p.y,z*l,z/Math.sqrt(l),a,0,TAU);x.fill();continue}
  if(p.k==='dust'){x.globalAlpha=.85*(1-u);x.beginPath();x.arc(p.x,p.y,p.s*(.5+u),0,TAU);x.fill();x.globalAlpha=1;continue}
  // shard: a triangle with a lit and a shaded plane
  const c=Math.cos(p.r),d=Math.sin(p.r),f=(a,b)=>[p.x+(a*c-b*d)*z,p.y+(a*d+b*c)*z],a1=f(-1,.55*p.sh),b1=f(1.1,.2),c1=f(-.2,-.9),m=f(-.05,.05);
  x.beginPath();x.moveTo(...a1);x.lineTo(...b1);x.lineTo(...c1);x.fill();x.fillStyle=HUES.get(p.col)||'#0003';x.beginPath();x.moveTo(...a1);x.lineTo(...b1);x.lineTo(...m);x.fill()}
 parts.length=n}
for(const s of 'SC'){HUES.set(PAL[s].b,PAL[s].a);HUES.set(PAL[s].c,PAL[s].b)}HUES.set(BONE,BSH);HUES.set('#dfeceb','#8ea6a8');HUES.set('#4f8f90','#1d545c');
const burst=(k,n,x,y,a,sp,v0,v1,s0,s1,life,cols,o)=>{for(let i=0;i<n;i++){const q=a+rnd(-sp,sp),v=rnd(v0,v1);part(k,x,y,Math.cos(q)*v,Math.sin(q)*v,rnd(s0,s1),rnd(life*.6,life),cols[i%cols.length],o)}};

/* ---------- shapes ---------- */
// units: 100 = one card width. Blade points along +x, hand at the origin.
const swords={};
function sword(v){if(swords[v])return swords[v];const L=66+v*7,w=4.6+v*.62,t=w*1.9,g=9+v*1.9,big=v>=8,sm=v<=4;
 return swords[v]={L:L+10,
 sil:P(`M-22-4H4L4-${g+2}H14V-${w+2}H${10+L-t}L${14+L} 0 ${10+L-t} ${w+2}H14V${g+2}H4V4H-22Z`),
 l:[[P(`M10-${w}H${10+L-t}L${10+L} 0H10Z`),'#f8fcfa'],[P(`M10 ${w}H${10+L-t}L${10+L} 0H10Z`),'#9db4b6'],[P(`M14-1.300H${10+L*.68}L${14+L*.68} 0 ${10+L*.68} 1.300H14Z`),big?RED3:'#5f7f84'],
 [P(`M-18-3.200H6V3.200H-18Z`),RED3],[P('M-15-3.200-12 3.200M-9-3.200-6 3.200M-3-3.200 0 3.200'),0],[P(`M-18 0H6V3.200H-18Z`),'#5d1512'],
 [big?P(`M4-${g}C12-${g+2} 14-${g-4} 11-${g-8}L12 0H4Z`):P(`M5-${g}H11V0H5Z`),sm?BONE:GOLD],[big?P(`M4 ${g}C12 ${g+2} 14 ${g-4} 11 ${g-8}L12 0H4Z`):P(`M5 ${g}H11V0H5Z`),sm?BSH:GOLD2],
 [P(`M8-${3+v*.3}L${11+v*.3} 0 8 ${3+v*.3} ${5-v*.3} 0Z`),RED2],[P('M-24 0A4.600 4.600 0 0 1-15 0Z'),sm?BONE:GOLD],[P('M-24 0A4.600 4.600 0 0 0-15 0Z'),sm?BSH:GOLD2]]}}
function drawSword(x,v,px,py,a,k){const s=sword(v);x.save();x.translate(px,py);x.rotate(a);x.scale(k,k);
 x.save();x.globalAlpha*=.55;x.rotate(-a);x.translate(3,5);x.rotate(a);x.fillStyle=INK;x.fill(s.sil);x.restore();
 // keep the lit edge towards the top left
 if(Math.sin(a+.8)<0===false)x.scale(1,-1);
 for(const [p,c] of s.l)if(c){x.fillStyle=c;x.fill(p)}else{x.strokeStyle='#d8a08a';x.lineWidth=1.200;x.stroke(p)}x.restore()}
// tapered crescent between two radii, tail (thin) at a0 and head at a1
function crescent(x,cx,cy,R,a0,a1,w,o=0){const n=26;x.beginPath();for(let i=0;i<=n;i++){const u=i/n,a=mix(a0,a1,u);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R)}
 for(let i=n;i>=0;i--){const u=i/n,a=mix(a0,a1,u),f=Math.sin(Math.PI*u**1.5)**.9,r=R-w*f-o*0;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.fill()}
// gash: tapered curved cut from p to q, bulging by b
function gash(x,x0,y0,x1,y1,w,b,h0=0,h1=1){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=16,pt=(u,s)=>{const f=Math.sin(Math.PI*cl((u-h0)/(h1-h0||1))**.8),c=b*4*u*(1-u);return[x0+dx*u+nx*(c+s*w*f),y0+dy*u+ny*(c+s*w*f)]};
 x.beginPath();for(let i=0;i<=n;i++)x.lineTo(...pt(mix(h0,h1,i/n),.5));for(let i=n;i>=0;i--)x.lineTo(...pt(mix(h0,h1,i/n),-.5));x.closePath();x.fill()}
function star(x,cx,cy,r,n,inner,rot,seed=0){x.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*inner:r*(.72+.28*Math.abs(Math.sin(i*2.7+seed)));x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()}
function blot(x,cx,cy,r,seed){x.beginPath();const n=11,pt=[];for(let i=0;i<n;i++){const a=i/n*TAU+seed,q=r*(i%2?.62:.86+.4*Math.abs(Math.sin(i*3.1+seed*7)));pt.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}
 for(let i=0;i<n;i++){const a=pt[i],b=pt[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?0:x.moveTo((pt[n-1][0]+a[0])/2,(pt[n-1][1]+a[1])/2);x.quadraticCurveTo(a[0],a[1],m[0],m[1])}x.closePath();x.fill()}
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};

const FIST=[[P('M-25 22-34 110H34L25 22Z'),RED2],[P('M6 22 10 110H34L25 22Z'),'#a82a22'],[P('M-28 14H28L30 34H-30Z'),BONE],[P('M10 14H28L30 34H10Z'),BSH],[P('M-29 24 29 20'),1],
 [P('M-32-6C-34 10-28 20-20 20H20C30 20 34 8 32-8Z'),'#e3a877'],[P('M12 20H20C30 20 34 8 32-8H18Z'),'#b9794f'],
 ...[-32,-16,0,16].flatMap((q,i)=>[[P(`M${q} 2V-${22+[2,7,6,0][i]}a8 8 0 0 1 16 0V2Z`),i===3?'#cf9164':'#efbb8d'],[P(`M${q+10} 2V-${29+[2,7,6,0][i]}a8 8 0 0 1 6 7V2Z`),'#b9794f']]),
 [P('M-33-9H33V1H-33Z'),BONE],[P('M14-9H33V1H14Z'),BSH],[P('M-33-4H33'),1],[P('M-34 2C-30-2-8-2 4 4 12 8 10 17 2 17-10 17-30 18-34 12Z'),'#efbb8d'],[P('M-34 9C-20 13-6 14 6 13 4 17 2 17 2 17-10 17-30 18-34 12Z'),'#b9794f']];
const DAGGER=[[P('M-9-4C-11 26-7 58 1 84 9 58 12 26 9-4Z'),BONE],[P('M2-4C5 26 5 58 1 84 9 58 12 26 9-4Z'),BSH],[P('M-6 12H3M-5 26H4M-4 40H4'),2],[P('M-27-12C-31-22-19-26-16-16H16C19-26 31-22 27-12 31-2 19 2 16-6H-16C-19 2-31-2-27-12Z'),BONE],[P('M0-16H16C19-26 31-22 27-12 31-2 19 2 16-6H0Z'),BSH],[P('M-5-50H5V-15H-5Z'),'#c8281c'],[P('M1-50H5V-15H1Z'),RED3],[P('M-10-62C-10-74 10-74 10-62 10-56 7-55 6-49H-6C-7-55-10-56-10-62Z'),BONE],[P('M3-70.500C8-70 10-67 10-62 10-56 7-55 6-49H1C4-56 5-64 3-70.500Z'),BSH],[P('M-6.500-62A2.600 2.600 0 1 0-1.300-62 2.600 2.600 0 1 0-6.500-62ZM1.300-62A2.600 2.600 0 1 0 6.500-62 2.600 2.600 0 1 0 1.300-62Z'),INK]];
// maul: hand at origin, head at +x
const MAUL=[[P('M-6-5H92V5H-6Z'),'#7a4a2c'],[P('M-6 0H92V5H-6Z'),'#4c2b19'],[P('M78-46 126-50V0H74Z'),'#93a7ab'],[P('M126 50 78 46 74 0H126Z'),'#53666c'],[P('M78-46 126-50 121-36H80Z'),'#d6e2e1'],[P('M75-26H126V-16H75ZM75 16H126V26H75Z'),GOLD],[P('M75 16H126V26H75Z'),GOLD2],[P('M102-9 111 0 102 9 93 0Z'),'#c8281c']];
const SHIELD=[[P('M0-46C14-36 28-33 42-33 43 4 32 34 0 52-32 34-43 4-42-33-28-33-14-36 0-46Z'),INK],[P('M0-40C13-31 25-28 37-28 38 3 28 30 0 46-28 30-38 3-37-28-25-28-13-31 0-40Z'),BONE],[P('M0-40C13-31 25-28 37-28 38 3 28 30 0 46Z'),BSH],[P('M0-30C10-24 20-21 29-20.500 29 3 21 24 0 36-21 24-29 3-29-20.500-20-21-10-24 0-30Z'),'#2f7c80'],[P('M0-30C10-24 20-21 29-20.500 29 3 21 24 0 36Z'),'#1d545c'],[P('M0-16 12 2 0 20-12 2Z'),RED],[P('M0-16 12 2 0 20Z'),'#a82a22']];
function prop(x,list,px,py,a,kx,ky=kx){x.save();x.translate(px,py);x.rotate(a);x.scale(kx,ky);x.lineJoin='round';for(const [p,c] of list)if(c===1||c===2){x.strokeStyle=c===1?'#a99f88':BSH;x.lineWidth=2;x.stroke(p)}else{x.fillStyle=c;x.fill(p)}x.restore()}

/* ---------- card ghosts ---------- */
let G=[],anims=[];
function dropGhosts(){for(const g of G)g.remove();G=[];for(const a of anims)a.cancel();anims=[]}
function anim(el,k,o){const a=el.animate(k,o);anims.push(a);a.onfinish=()=>{anims=anims.filter(z=>z!==a)};return a}
function ghost(r,polys){const g=document.createElement('div');g.className='cg';g.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
 for(const p of polys){const d=document.createElement('div');if(p)d.style.clipPath=`polygon(${p.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')})`;d.append(r.face.cloneNode(true));g.append(d)}return g}
const halfPolys=(r,a)=>{const c=Math.cos(a)*999,s=Math.sin(a)*999,m=[r.w/2,r.h/2];return[1,-1].map(q=>[[m[0]+c,m[1]+s],[m[0]-c,m[1]-s],[m[0]-c-s*q,m[1]-s+c*q],[m[0]+c-s*q,m[1]+s+c*q]])};
function spokes(r){const n=7,a0=rnd(0,TAU),o=[r.w*rnd(.44,.56),r.h*rnd(.42,.52)],S=[];for(let i=0;i<n;i++){const a=a0+(i+rnd(-.24,.24))/n*TAU,j=a+rnd(-.3,.3);S.push([o,[o[0]+Math.cos(j)*r.w*.3,o[1]+Math.sin(j)*r.w*.3],[o[0]+Math.cos(a)*r.w*2,o[1]+Math.sin(a)*r.w*2]])}return S}

/* ---------- monster attacks. T = where the blow lands ---------- */
const target=r=>{const x=mix(r.cx,W/2,.35),y=cl(r.cy+C*.95,C*.6,H-C*.38);return{x,y}};
function impactMark(x,X,Y,s,t,d,seed){const u=seg(t,0,70),o=seg(t,d*.45,d);if(o>=1)return;x.globalAlpha=1-inQ(o);x.fillStyle=INK;star(x,X+2,Y+4,s*1.08*back(u),9,.44,.2,seed);x.fillStyle=RED2;star(x,X,Y,s*back(u),9,.42,.2,seed);x.fillStyle=BONE;star(x,X-s*.03,Y-s*.04,s*.5*back(u)*(1-o*.6),9,.42,.35,seed);x.globalAlpha=1}
const attacks={
 claw(r,p,n){ // spades: a rake that grows with the damage
  const big=n>=10,k=n<=3?2:big?4:3,len=C*(n<=3?.75:big?2.5:1.05+n*.09),w=C*(n<=3?.055:big?.17:.075+n*.006),s=r.cx<W/2?1:-1,T=big?{x:mix(r.cx,W/2,.6),y:mix(r.cy,H*.5,.4)}:{x:r.cx+s*C*.05,y:Math.min(H-len*.4,r.cy+C*.5)},g=w*(n<=3?3.2:2.5);
  add(A,430,(x,t)=>{const h=outC(seg(t,0,95)),z=inQ(seg(t,150,430)),L=[];for(let i=0;i<k;i++){const o=(i-(k-1)/2),e=1-Math.abs(o)*.13;L.push([T.x+s*len*.32*e+o*g*1.05,T.y-len*.47*e+o*g*.35*s,T.x-s*len*.32*e+o*g*1.05,T.y+len*.47*e+o*g*.35*s,i])}
   const each=f=>{for(const q of L){const a=cl(h*1.25-q[4]*.07);if(a>.03)f(q,a)}},b=-s*len*.07,W1=w*(1-z);
   x.fillStyle=INK;each((q,a)=>gash(x,q[0]+2,q[1]+4,q[2]+2,q[3]+4,W1*1.5,b,0,a));x.fillStyle=RED2;each((q,a)=>gash(x,...q.slice(0,4),W1,b,0,a));x.fillStyle='#ffc2b0';each((q,a)=>gash(x,q[0]-W1*.18,q[1]-W1*.1,q[2]-W1*.18,q[3]-W1*.1,W1*.26,b,.04,a*.94))},{k:'atk',at:35});
  burst('drop',4+n*2,T.x,T.y,Math.PI/2+s*.6,.7,120,420+n*25,1.6,2.4+n*.18,430,[RED2,RED])},
 bite(r,p,n){ // clubs: jaws snap shut
  const big=n>=10,k=C*(n<=3?.3:big?.95:.36+n*.045),T={x:r.cx,y:Math.min(H-k*1.1,r.cy+C*.52)},N=n<=3?4:6;
  add(A,430,(x,t)=>{const c=t<75?inQ(t/75):1,o=outC(seg(t,190,400)),gap=k*(mix(.95,.05,c)+o*.75),al=1-seg(t,280,420);
   if(t>75){const z=1-seg(t,250,430);x.fillStyle=RED2;for(let i=0;i<N;i++){const u=(i+.5)/N*2-1;gash(x,T.x+u*k*.8,T.y-k*.24*z+u*u*k*.1,T.x+u*k*.8+1,T.y+k*.24*z+u*u*k*.1,k*.12*z,0)}}
   x.globalAlpha=al;for(const s of [-1,1]){x.save();x.translate(T.x,T.y+s*gap);x.scale(1,s);const arc=u=>-u*u*k*.1;
    x.fillStyle=p.a;x.beginPath();x.moveTo(-k*1.12,k*.02);x.quadraticCurveTo(0,k*.92,k*1.12,k*.02);x.quadraticCurveTo(0,-k*.08+k*.16,-k*1.12,k*.02);x.fill();x.fillStyle=p.b;x.beginPath();x.moveTo(-k*1.12,k*.02);x.quadraticCurveTo(0,k*.62,k*1.12,k*.02);x.quadraticCurveTo(0,k*.12,-k*1.12,k*.02);x.fill();
    for(let i=0;i<N;i++){const u=(i+.5)/N*2-1,X=u*k*.92,w=k*.92/N,l=k*(i===1||i===N-2?.62:.4),Y=k*.2*(1-u*u)+k*.04;x.fillStyle=BONE;x.beginPath();x.moveTo(X-w,Y);x.lineTo(X+w,Y);x.lineTo(X,Y-l);x.fill();x.fillStyle=BSH;x.beginPath();x.moveTo(X+w*.1,Y);x.lineTo(X+w,Y);x.lineTo(X,Y-l);x.fill()}x.restore()}},{k:'atk'});
  burst('drop',4+n*2,T.x,T.y,-Math.PI/2,1.9,120,380+n*25,1.6,2.4+n*.18,430,[RED2,RED])},
 J(r){const T=target(r),s=r.cx<W/2?-1:1,k0=C/100;
  add(A,520,(x,t)=>{const u=seg(t,0,95),e=inQ(u),out=seg(t,360,520);
   if(u<1){x.fillStyle=BONE;x.globalAlpha=.75;for(const o of[-.16,.16])gash(x,r.cx+o*C,r.cy-C*.1,mix(r.cx,T.x,e)+o*C*.8,mix(r.cy,T.y,e)-C*.55,C*.05,0);x.globalAlpha=1}
   else impactMark(x,T.x,T.y,C*.66,t-95,420,3);
   if(u>=1){x.globalAlpha=1-out;x.fillStyle=INK;gash(x,T.x-C*.3,T.y+C*.02,T.x+C*.3,T.y-C*.03,C*.17,0)}
   const j=u>=1?Math.sin((t-95)*.12)*.09*(1-seg(t,95,260)):0;x.globalAlpha=1-inQ(out);x.save();if(u>=1){x.beginPath();x.rect(0,0,W,T.y);x.clip()}
   const k=k0*mix(.7,1.55,e);prop(x,DAGGER,mix(r.cx,T.x,e),mix(r.cy-C*.35,T.y-C*.95,e)-out*C*.1,s*.2+j,k);x.restore()},{k:'atk'});
  setAt(95,()=>burst('shard',9,T.x,T.y,-Math.PI/2,1.3,160,460,3,C*.05,420,[BONE,'#4f8f90']))},
 Q(r,p){const T=target(r),snakes=[[T.x,T.y,1,0],[cl(T.x-C*.95,C*.3,W),T.y-C*.42,.66,20],[cl(T.x+C*.95,0,W-C*.3),T.y-C*.36,.66,35]];
  const one=(x,t,X,Y,k,i)=>{const g=t<100?outC(t/100):1-outC(seg(t,270,480));if(g<.03)return;const ox=r.cx,oy=r.cy-C*.1,dx=X-ox,dy=Y-oy,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,am=C*.2*k*(1.25-g*.5),sg=i%2?1:-1,w=C*.2*k,n=26,q=u=>{const v=u*g,o=Math.sin(v*7.5)*am*sg*Math.sin(Math.PI*cl(v/g));return[ox+dx*v+nx*o,oy+dy*v+ny*o]};
   const rib=(ww,o,c)=>{x.fillStyle=c;x.beginPath();const R=[];for(let j=0;j<=n;j++){const u=j/n,a=q(u),b=q(Math.min(1,u+.02)),b0=q(Math.max(0,u-.02)),tx=b[0]-b0[0],ty=b[1]-b0[1],m=Math.hypot(tx,ty)||1,h=ww*(.55+.45*u)*.5,ax=-ty/m,ay=tx/m;x.lineTo(a[0]+ax*h+o[0],a[1]+ay*h+o[1]);R.push([a[0]-ax*h+o[0],a[1]-ay*h+o[1]])}for(const z of R.reverse())x.lineTo(...z);x.fill()};
   rib(w*1.12,[3,5],INK);rib(w,[0,0],p.b);rib(w*.42,[-w*.16,-w*.14],p.c);
   const h=q(1),b=q(.93),a=Math.atan2(h[1]-b[1],h[0]-b[0]),op=t<100?.62:mix(.62,.12,seg(t,100,135));x.save();x.translate(h[0],h[1]);x.rotate(a);x.scale(C*k/100,C*k/100);
   for(const s of[-1,1]){x.save();x.scale(1,s);x.rotate(-op);x.fillStyle=INK;x.fill(HEAD0);x.fillStyle=s*Math.cos(a+.6)>0?p.c:p.b;x.fill(HEAD1);x.fillStyle='#a51d17';x.fill(HEAD2);x.fillStyle=BONE;x.fill(HEAD3);x.fillStyle='#ffd166';x.fill(HEAD4);x.fillStyle=INK;x.fill(HEAD5);x.restore()}x.restore()};
  add(A,560,(x,t)=>{one(x,t-snakes[1][3],...snakes[1].slice(0,3),1);one(x,t-snakes[2][3],...snakes[2].slice(0,3),2);if(t>100)impactMark(x,T.x,T.y+C*.12,C*.62,t-100,380,5);one(x,t,...snakes[0].slice(0,3),2);
   if(t>135){const z=1-seg(t,300,540);x.fillStyle=RED;for(const s of[-1,1]){gash(x,T.x+s*C*.13,T.y+C*.02,T.x+s*C*.1,T.y+C*.4*z+C*.05,C*.07*z,s*3)}}},{k:'atk'});
  setAt(105,()=>burst('drop',14,T.x,T.y,-Math.PI/2,1.5,160,460,2,C*.035,440,[RED2,RED,'#b9d65a']))},
 K(r){const T=target(r),s=r.cx<=W/2?1:-1,k=C/100*1.5,hx=T.x+s*C*1.5,hy=T.y+C*.02;
  add(A,600,(x,t)=>{const u=seg(t,0,105),a=mix(-1.75,.0,inQ(u)),o=seg(t,400,600);
   if(t<230){x.save();x.translate(hx,hy);x.scale(-s,1);x.fillStyle='#d6e2e1';x.globalAlpha=.8*(1-seg(t,105,230));crescent(x,0,0,C*1.8,mix(-1.75,-.05,inQ(seg(t,60,230))),a,C*.6);x.restore();x.globalAlpha=1}
   if(u>=1){const q=t-105,g=outC(seg(q,0,120));x.globalAlpha=1-inQ(o);x.fillStyle=INK;for(let i=0;i<7;i++){const an=.15+i/6*(Math.PI-.3)+Math.sin(i*5)*.12,l=C*(.8+.5*Math.abs(Math.sin(i*2.3)))*g,mx=T.x+Math.cos(an)*l*.5+Math.sin(i*9)*C*.07,my=T.y+C*.55+Math.sin(an)*l*.32;gash(x,T.x+Math.cos(an)*C*.2,T.y+C*.5,mx,my,C*.1,0,0,1);gash(x,mx-Math.cos(an)*3,my-2,T.x+Math.cos(an)*l*1.25,T.y+C*.55+Math.sin(an)*l*.62,C*.075,0)}
    x.save();x.translate(T.x,T.y+C*.5);x.scale(1,.36);impactMark(x,0,0,C*1.35,q,440,8);x.restore()}
   x.globalAlpha=1-inQ(o);const kick=u>=1?-.13*Math.sin(Math.PI*seg(t,105,210)):0;x.save();x.translate(hx,hy);x.scale(-s,1);prop(x,MAUL,0,0,a+kick,k);x.restore();x.globalAlpha=1},{k:'atk'});
  setAt(108,()=>{burst('shard',14,T.x,T.y+C*.5,-Math.PI/2,1.2,260,640,3,C*.06,520,['#4f8f90',BONE,'#2f7c80']);for(let i=0;i<10;i++){const d=i%2?1:-1;part('dust',T.x+d*C*.3,T.y+C*.5,d*rnd(120,420),rnd(-90,-10),rnd(5,C*.09),rnd(280,460),i%3?'#8fb9b4':'#cfc6b2',{g:-60,dr:4})}})},
 A(r){const ox=r.cx,oy=r.cy+C*.14,tx=mix(r.cx,W/2,.7),ty=H-C*.1,an=Math.atan2(ty-oy,tx-ox),len=Math.max(C*1.5,Math.hypot(tx-ox,ty-oy)),N=26,q=[];
  // a jet of flame licks, every colour drawn as its own pass so the licks merge into one flat shape
  for(let i=0;i<N;i++)q.push({at:i*11,a:rnd(-1,1)*.3+(i%2?.12:-.12),s:rnd(.75,1.15),w:rnd(-.35,.35),f:i%2?1:-1});
  const pass=(x,t,c,k,sh)=>{x.fillStyle=c;for(const p of q){const u=(t-p.at)/265;if(u<=0||u>=1)continue;const e=outC(u)*.55+u*.45,d=len*e*(1-sh*.32),z=C*p.s*(.09+.5*Math.sqrt(e))*k*(u>.6?1-inQ((u-.6)/.4):1);if(z<1)continue;
    const a=an+p.a*(.35+.65*e)*(1-sh*.35)+Math.sin(t*.02+p.at)*.03,X=ox+Math.cos(a)*d,Y=oy+Math.sin(a)*d,g=a+p.w*e+p.f*.22,cs=Math.cos(g)*z,sn=Math.sin(g)*z,P2=(m,n)=>[X+m*cs-n*sn,Y+m*sn+n*cs],f=p.f;
    x.beginPath();x.moveTo(...P2(1.55,.32*f));x.bezierCurveTo(...P2(.75,.12*f),...P2(.62,-.62*f),...P2(-.1,-.62*f));x.bezierCurveTo(...P2(-.85,-.62*f),...P2(-.85,.55*f),...P2(-.1,.62*f));x.bezierCurveTo(...P2(.35,.66*f),...P2(.6,.62*f),...P2(.95,.95*f));x.bezierCurveTo(...P2(.85,.6*f),...P2(1.05,.38*f),...P2(1.55,.32*f));x.fill()}};
  add(A,560,(x,t)=>{pass(x,t,'#8f2119',1.24,0);pass(x,t,RED,1,0);pass(x,t,'#ff9a3d',.72,.3);pass(x,t,'#ffd166',.47,.65);pass(x,t,'#fff6d8',.25,1)},{k:'atk'});
  const e=()=>burst('shard',8,mix(ox,tx,.6),mix(oy,ty,.6),an,1.3,120,460,2,C*.035,460,['#ffd166',RED,'#ff9a3d'],{g:-500,dr:2.4});setAt(90,e);setAt(200,e)}};
const HEAD0=P('M-12 3C-8-16 16-18 34-4L33 4-10 5Z'),HEAD1=P('M-11 2C-7-13 15-15 31-3L30 2Z'),HEAD2=P('M-8 1 30 0 26 3-8 4Z'),HEAD3=P('M19 1H26L21 13ZM8 2H12L9 8Z'),HEAD4=P('M5-9A4 4 0 1 1 13-7Z'),HEAD5=P('M8-10H10V-6H8Z');
const setAt=(ms,g)=>{let o=false;add(A,ms+200,(x,t)=>{if(!o&&t>=ms){o=true;g()}},{k:'cue'})};

/* ---------- edge flash and shake ---------- */
function edge(depth,ms){const sx=rnd(0,9);add(B,ms,(x,t)=>{const u=t<45?t/45:1-inQ(seg(t,90,ms)),w=B.w,h=B.h;if(u<=0)return;const ring=(d,c)=>{x.fillStyle=c;x.beginPath();x.rect(0,0,w,h);const go=(ax,ay,bx,by,nx,ny,n)=>{for(let i=0;i<n;i++){const v=i/n,j=14+d*(i%2?.18:.45+.6*Math.abs(Math.sin(i*2.1+sx+ax*.01+ay*.02)));x.lineTo(mix(ax,bx,v)+nx*j,mix(ay,by,v)+ny*j)}};
   const nx=Math.round(w/26),ny=Math.round(h/26);x.moveTo(14,14);go(0,0,0,h,1,0,ny);go(0,h,w,h,0,-1,nx);go(w,h,w,0,-1,0,ny);go(w,0,0,0,0,1,nx);x.closePath();x.fill('evenodd')};
  ring(depth*u,RED3);ring(depth*.62*u,RED)},{rt:1,k:'edge'})}
function shake(n,v){const a=$('app');if(n<1){a.classList.remove('hit');return}const m=n<=3?2:n<10?3+n*.35:Math.min(12,7+(n-10)*1.1);a.style.setProperty('--hx',(v?m*.25:m).toFixed(1)+'px');a.style.setProperty('--hy',(v?m*1.25:m*.55).toFixed(1)+'px');a.style.setProperty('--ht',n<=3?'.18s':n<10?'.26s':'.4s');a.classList.remove('hit');void a.offsetWidth;a.classList.add('hit')}

/* ---------- the strike ---------- */
let cur=null;
const box=el=>{const s=$('stage').getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,cx:r.left-s.left+r.width/2,cy:r.top-s.top+r.height/2,sx:s.left,sy:s.top}};
function measure(){const s=$('stage'),a=$('app');W=s.clientWidth;H=s.clientHeight;size(A,W,H,2);size(B,a.clientWidth+28,a.clientHeight+28,1.5)}
SC.on('act',e=>{if(e.kind!=='weapon'&&e.kind!=='bare')return;if(SC.calm())return;
 clear(true);measure();const r=box(e.el);r.face=e.el.querySelector('.face');C=r.w;const pic=e.card.v>10,s=cur={e,r,hit:null,D:e.kind==='weapon'?205:170};
 const inn=e.el.querySelector('.in'),lunge=e.amount<0;
 anim(inn,lunge?[{transform:'translateY(-8px) scale(1.04)'},{transform:'translateY(-14px) scale(.98) rotate(-2deg)',offset:.35},{transform:`translateY(4px) scale(${pic?1.2:1.12}) rotate(1.5deg)`}]:[{transform:'translateY(-8px) scale(1.04)'},{transform:'translateY(-3px) scale(.99)'}],{duration:s.D+30,easing:'ease-in'});
 e.kind==='weapon'?swing(s):punch(s);return s.D});

function swing(s){const {e,r}=s,v=e.weaponEl?+(e.weaponId-26+2):5,k=C/100*(.98+v*.012),L=sword(v).L*k,side=r.cx<=W/2?1:-1,th=side>0?.88:Math.PI-.88,R=L*.86,p0=e.weaponEl?box(e.weaponEl):{cx:r.cx,cy:H};
 const X=r.cx+Math.cos(th)*R,Y=r.cy+Math.sin(th)*R,mid=th+Math.PI,a0=mid+side*1.35,a1=mid-side*1.35;s.cut=th+Math.PI/2;s.dir=th+Math.PI/2*side;s.mid=mid;
 const lethal=e.lethal,spin={};
 s.fx=add(A,2000,(x,t)=>{let hx=X,hy=Y,a,sc=1,al=1,tail=a0,wd=1,h=s.hit;
  if(h===null){const p=cl(t/s.D),u=seg(p,0,.52),q=seg(p,.5,1);hx=mix(p0.cx,X,outC(u));hy=mix(p0.cy,Y,outC(u))-Math.sin(Math.PI*u)*C*.15;sc=mix(.62,1,outC(u));a=mix(-Math.PI/2+(side>0?0:0),a0,back(u));if(q>0)a=mix(a0,a1,.7*inQ(q))}
  else{const p=t-h;a=mix(mix(a0,a1,.7),a1,outC(seg(p,0,120)));tail=mix(a0,a1,inQ(seg(p,40,270)));wd=1-seg(p,60,270)**1.5;al=1-seg(p,110,230);
   if(p>280)return void(s.fx.t=9e9);
   if(lethal){if(p>=0){hx=X+side*p*C*.0035;hy=Y-p*C*.005+p*p*C*.000016;a=a0+side*p*.024;al=1-seg(p,160,280);wd*=.6}}}
  if(Math.abs(a-tail)>.06&&(h!==null||t>s.D*.5)){const Ro=L*1.02,w=L*(.24+v*.008)*wd,he=h===null||!lethal?a:mix(a0,a1,.7);if(he*-side>tail*-side){x.globalAlpha=.6;x.fillStyle=INK;crescent(x,X+3,Y+6,Ro+2,tail,he,w*1.1);x.globalAlpha=1;x.fillStyle=MIST;crescent(x,X,Y,Ro,tail,he,w);x.fillStyle='#fffdf6';crescent(x,X,Y,Ro,mix(tail,he,.12),he,w*.55);
    x.globalAlpha=.8*wd;x.fillStyle=BONE;crescent(x,X,Y,Ro*1.09,mix(tail,he,.35),mix(tail,he,.93),L*.035);crescent(x,X,Y,Ro*.62,mix(tail,he,.45),mix(tail,he,.9),L*.03)}}
  if(al>0){x.globalAlpha=al;drawSword(x,v,hx,hy,a,k*sc)}},{k:'swing'})}

function punch(s){const {r}=s,side=r.cx<=W/2?1:-1,k=C/100*1.12,x0=r.cx+side*C*.75,y0=Math.min(H+C*.4,r.cy+C*1.7),x1=r.cx+side*C*.1,y1=r.cy+C*.36,a=-side*.36;s.cut=0;
 s.fx=add(A,2000,(x,t)=>{const h=s.hit;let u,o=0;if(h===null){const p=cl(t/s.D);u=p<.35?-.12*Math.sin(p/.35*Math.PI/2):mix(-.12,1,inQ(seg(p,.35,1)))}else{const p=t-h;u=1-.75*outC(seg(p,90,260));o=seg(p,120,260);if(p>270)return void(s.fx.t=9e9)}
  const X=mix(x0,x1,u),Y=mix(y0,y1,u);if(h===null&&u>.15){x.fillStyle=BONE;x.globalAlpha=.6;for(const q of[-.34,0,.34])gash(x,X+q*C-(x1-x0)*.75*u,Y+C*.3-(y1-y0)*.55*u,X+q*C,Y+C*.1,C*.055,0)}
  x.globalAlpha=1-o;const sq=h!==null&&t-h<70?.86:1;prop(x,FIST,X,Y+(1-sq)*-C*.1,a,k*(2-sq),k*sq)},{k:'swing'})}

SC.on('resolved',e=>{number(e);if(e.kind!=='weapon'&&e.kind!=='bare')return;if(SC.calm()||!cur||cur.e.id!==e.id)return;
 const s=cur,r=s.r,n=-e.amount,pic=e.card.v>10,p=PAL[e.card.s],weapon=e.kind==='weapon',hs=e.lethal?130:pic?95:n>=10?80:n>=4?45:30;cur=null;s.hit=s.fx.t;stop=hs;
 // the real card slips to its pile unseen while its ghost takes the blow
 for(const q of['.in','.tag']){const el=e.el.querySelector(q);if(el)anim(el,[{opacity:0},{opacity:0,offset:.62},{opacity:q==='.in'?1:0}],{duration:e.lethal?900:hs+430})}
 const fast='cubic-bezier(.12,.7,.35,1)',end=g=>a=>a.finished.then(()=>g.remove(),()=>{});
 if(e.lethal){const g=ghost(r,[null]);$('fx').prepend(g);G.push(g);s.g=g;dead={g,r};anim(g,[{transform:'scale(1.12)'},{transform:'scale(1.04) rotate(-2deg)',offset:.12},{transform:'scale(1.08)',offset:.3},{transform:'scale(1.22)'}],{duration:2300,easing:'ease-out',fill:'forwards'})}
 else if(weapon){const g=ghost(r,halfPolys(r,s.cut));$('fx').prepend(g);G.push(g);[...g.children].forEach((d,i)=>{const q=i?-1:1,nx=-Math.sin(s.cut)*q,ny=Math.cos(s.cut)*q,f=C*(.2+Math.min(.16,e.blocked*.016));
   const a=anim(d,[{transform:'none',opacity:1},{transform:`translate(${nx*f*1.15}px,${ny*f*1.15}px) rotate(${q*(nx>0?1:-1)*12}deg)`,opacity:1,offset:.86},{transform:`translate(${nx*f*1.5}px,${ny*f*1.5+C*.22}px) rotate(${q*(nx>0?1:-1)*17}deg)`,opacity:0}],{duration:430,delay:hs,easing:fast,fill:'both'});if(i)end(g)(a)})}
 else{const S=spokes(r),g=ghost(r,S.map((q,i)=>{const z=S[(i+1)%S.length];return[q[0],q[1],q[2],z[2],z[1]]}));$('fx').prepend(g);G.push(g);
  [...g.children].forEach((d,i)=>{const z=S[(i+1)%S.length],a=S[i][2],mx=(a[0]+z[2][0])/2-S[i][0][0],my=(a[1]+z[2][1])/2-S[i][0][1],l=Math.hypot(mx,my)||1,f=C*rnd(.22,.4);
   const q=anim(d,[{transform:'none',opacity:1},{transform:`translate(${mx/l*f}px,${my/l*f}px) rotate(${rnd(-12,12)}deg)`,opacity:1,offset:.86},{transform:`translate(${mx/l*f*1.3}px,${my/l*f*1.3+C*.35}px) rotate(${rnd(-34,34)}deg)`,opacity:0}],{duration:440,delay:hs,easing:fast,fill:'both'});if(!i)end(g)(q)});
  add(A,hs+60,x=>{x.strokeStyle=INK;x.lineJoin='miter';x.save();rr(x,r.x,r.y,r.w,r.h,C*.07);x.clip();x.lineWidth=C*.022;for(const q of S){x.beginPath();q.forEach((z,i)=>x[i?'lineTo':'moveTo'](r.x+z[0],r.y+z[1]));x.stroke()}x.restore()},{rt:1})}
 // impact
 add(A,55,(x,t,u)=>{x.globalAlpha=.9*(1-u);x.fillStyle='#fffdf6';rr(x,r.x,r.y,r.w,r.h,C*.07);x.fill()},{rt:1});
 if(weapon&&!e.lethal){const c=Math.cos(s.cut),d=Math.sin(s.cut);add(A,150,(x,t)=>{const u=outC(seg(t,0,40)),z=1-seg(t,40,150),l=C*.95*u,w=C*.1*z;x.fillStyle=INK;gash(x,r.cx-c*l+2,r.cy-d*l+4,r.cx+c*l+2,r.cy+d*l+4,w*1.5,0);x.fillStyle='#fffdf6';gash(x,r.cx-c*l,r.cy-d*l,r.cx+c*l,r.cy+d*l,w,0)},{k:'hit'})}
 const seed=rnd(0,6),bl=C*(weapon?.3:.34);
 add(A,360,(x,t)=>{const u=outC(seg(t,0,90)),o=inQ(seg(t,150,360));x.globalAlpha=1;const z=bl*u*(1-o);if(z<2)return;x.fillStyle=p.a;blot(x,r.cx+2,r.cy+4,z*1.12,seed);x.fillStyle=p.b;blot(x,r.cx,r.cy,z,seed);x.fillStyle=p.c;blot(x,r.cx-z*.2,r.cy-z*.22,z*.36,seed+1)},{k:'hit'});
 A.fx.unshift(A.fx.pop()); // ink lies under the slash
 const cols=[p.b,p.c,p.b,BONE];
 if(weapon){for(const q of[0,Math.PI]){burst('shard',5+Math.min(5,e.blocked>>1),r.cx,r.cy,s.dir+q,.5,180,620,3,C*.055,480,cols);burst('drop',5,r.cx,r.cy,s.dir+q,.6,200,560,2,C*.03,420,[p.b,p.c])}}
 else{burst('shard',14,r.cx,r.cy,-Math.PI/2,Math.PI,200,600,3,C*.055,480,cols);
  add(A,330,(x,t)=>{const u=back(seg(t,0,60)),o=inQ(seg(t,110,330)),z=C*.72*u*(1-o);if(z<2)return;const y=r.cy-C*.02;x.fillStyle=INK;star(x,r.cx+3,y+5,z*1.08,10,.5,.1,seed);x.fillStyle=GOLD;star(x,r.cx,y,z,10,.5,.1,seed);x.fillStyle='#fffdf6';star(x,r.cx,y,z*.66,10,.5,.25,seed)},{k:'hit'});const e2=A.fx.pop();A.fx.splice(Math.max(0,A.fx.indexOf(s.fx)),0,e2);
  for(let i=0;i<10;i++){const a=i/10*TAU;part('dust',r.cx+Math.cos(a)*C*.35,r.cy+C*.5+Math.sin(a)*C*.2,Math.cos(a)*rnd(80,300),Math.sin(a)*60-40,rnd(4,C*.08),rnd(280,460),i%3?'#8fb9b4':'#cfc6b2',{g:-60,dr:4})}}
 if(n<=0){ // fully blocked: shield, clang, sparks
  const X=r.cx,Y=r.cy+C*.12;add(A,560,(x,t)=>{const u=back(seg(t,0,90)),o=inQ(seg(t,330,560)),j=Math.sin(t*.075)*.09*(1-seg(t,0,240));
   if(t<260){x.globalAlpha=1;const z=C*.95*back(seg(t,0,70))*(1-inQ(seg(t,90,260)));x.fillStyle=GOLD;star(x,X,Y,z,12,.36,.13,2);x.fillStyle='#fffdf6';star(x,X,Y,z*.72,12,.4,.13,2)}
   x.globalAlpha=1-o;prop(x,SHIELD,X,Y+o*C*.1,j,C/100*.95*u*(1-o*.12));
   const g=seg(t,60,240);if(g>0&&g<1){x.save();x.translate(X,Y);x.rotate(j);x.scale(C/100*.95,C/100*.95);x.clip(SHIELD[1][0]);x.fillStyle='#ffffffb0';const m=mix(-70,80,g);x.beginPath();x.moveTo(m,-60);x.lineTo(m+16,-60);x.lineTo(m-14,60);x.lineTo(m-30,60);x.fill();x.restore()}},{k:'hit'});
  burst('spark',26,X,Y,-Math.PI/2,Math.PI,260,820,2.5,5,420,['#ffd166','#fffdf6',GOLD],{g:900,dr:2.4})}
 else{const f=pic?'JQKA'[e.card.v-11]:e.card.s==='S'?'claw':'bite';attacks[f](r,p,n);
  shake(n,e.card.v===13);if(n>=7||e.lethal)edge(e.lethal?C*.5:n>=10?Math.min(48,Math.min(B.w,B.h)*.11):6+(n-7)*3,n>=10?430:240);if(weapon)burst('spark',10,r.cx,r.cy,s.dir,.9,260,640,2,4,320,['#ffd166','#fffdf6'],{g:900})}
 });

/* number: size and mood from the amount, kept inside the stage */
let calmT=0;
function number(e){const p=$('pop'),n=-e.amount;if(!p.classList.contains('go'))return;const k=e.amount>0?'heal':n>=10?'huge':n>0?'hurt':'block';
 p.dataset.k=k;const c=SC.calm()?110:C,big=cl(c/150,.62,1.05);p.style.setProperty('--ps',Math.round((k==='block'?44:k==='heal'?62:58+Math.min(14,n)*3.4)*big)+'px');
 const w=p.offsetWidth/2+8,x=parseFloat(p.style.left)||0,sw=$('stage').clientWidth;p.style.left=cl(x,w,Math.max(w,sw-w))+'px';if(k==='block'&&!SC.calm())p.style.top=parseFloat(p.style.top)+C*.62+'px';
 if(SC.calm()){p.style.opacity=1;p.style.transform='translate(-50%,0)';clearTimeout(calmT);calmT=setTimeout(()=>{p.style.opacity='';p.style.transform=''},850)}}

/* ---------- death ---------- */
let dead=null;
function cracks(cx,cy,R){const out=[],n=9;for(let i=0;i<n;i++){let a=(i+rnd(-.25,.25))/n*TAU,x=cx,y=cy,l=0;const pts=[[x,y,0]];while(l<R){const s=rnd(.08,.17)*R;a+=rnd(-.42,.42);x+=Math.cos(a)*s;y+=Math.sin(a)*s;l+=s;pts.push([x,y,l/R]);if(rnd(0,1)<.5&&l<R*.8){const b=a+(rnd(0,1)<.5?-1:1)*rnd(.5,.95),q=rnd(.08,.2)*R;out.push({w:.5,p:[[x,y,l/R],[x+Math.cos(b)*q*.5+rnd(-5,5),y+Math.sin(b)*q*.5+rnd(-5,5),(l+q*.5)/R],[x+Math.cos(b+.25)*q,y+Math.sin(b+.25)*q,(l+q)/R]]})}a=mix(a,Math.atan2(y-cy,x-cx),.5)}out.push({w:1,p:pts})}return out}
SC.on('dead',()=>{if(SC.calm()||!dead)return 0;const {r}=dead,a=$('app').getBoundingClientRect(),X=r.sx-a.left+r.cx+14,Y=r.sy-a.top+r.cy+14,far=Math.hypot(B.w,B.h),K=cracks(X,Y,far*.72),J=Array.from({length:22},()=>rnd(.86,1.14));
 // slow crack through the whole screen, in three jolts
 add(B,4000,(x,t)=>{const g=.2*outC(seg(t,90,190))+.28*outC(seg(t,430,560))+.55*outC(seg(t,760,1000));if(g<=0)return;
  const line=(q,w,ox,oy,c)=>{const p=q.p,m=[];for(let i=0;i<p.length;i++){if(p[i][2]<=g)m.push(p[i]);else{if(i){const u=(g-p[i-1][2])/(p[i][2]-p[i-1][2]);if(u>0)m.push([mix(p[i-1][0],p[i][0],u),mix(p[i-1][1],p[i][1],u),g])}break}}if(m.length<2)return;const n=m.length-1,L=[],R=[];m.forEach((z,i)=>{const b=m[Math.min(n,i+1)],a=m[Math.max(0,i-1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=w*q.w*(1-i/n)*(.65+.35*Math.abs(Math.sin(i*4)))+.3;L.push([z[0]-dy/l*h+ox,z[1]+dx/l*h+oy]);R.push([z[0]+dy/l*h+ox,z[1]-dx/l*h+oy])});x.fillStyle=c;x.beginPath();for(const z of L)x.lineTo(...z);for(const z of R.reverse())x.lineTo(...z);x.fill()};
  x.save();x.beginPath();x.rect(0,0,B.w,B.h);const z=mix(1.04,1.22,outC(t/2300)),cw=r.w*z,ch=r.h*z;x.rect(X-cw/2,Y-ch/2,cw,ch);x.clip('evenodd'); // the killer stays whole
  for(const q of K)line(q,5.500,1.800,2.200,'#ffb7a8');for(const q of K)line(q,5.500,0,0,'#0a0c10');x.restore()},{rt:1,k:'dead'});
 // the dark closes in around the killer
 add(B,4000,(x,t)=>{const u=seg(t,620,1450),v=seg(t,1750,2020);if(u<=0)return;const e=u<.5?4*u**3:1-(-2*u+2)**3/2,R=mix(far,C*1.02,e)*(1-inQ(v));const hole=(q,o,c)=>{x.fillStyle=c;x.beginPath();x.rect(0,0,B.w,B.h);if(q>1){const n=J.length;for(let i=0;i<=n;i++){const a=i/n*TAU+o,k=q*J[i%n]*(i%2?.94:1.07);x[i?'lineTo':'moveTo'](X+Math.cos(a)*k,Y+Math.sin(a)*k*1.12)}x.closePath()}x.fill('evenodd')};
  x.globalAlpha=.55;hole(R*1.32,.1,'#4e100c');x.globalAlpha=.8;hole(R*1.14,.2,'#0a2428');x.globalAlpha=1;hole(R,0,'#050c0e')},{rt:1,k:'dead'});
 setTimeout(()=>{if(dead)shakeSoft()},440);setTimeout(()=>{if(dead)shakeSoft()},770);
 return 2080});
function shakeSoft(){shake(6,false)}

/* ---------- housekeeping ---------- */
// keep: the player is already on the next card, so hurry the last effects out instead of cutting them
function clear(keep){cur=null;stop=0;dead=null;
 if(keep){for(const a of anims)a.playbackRate=2.6;G=G.filter(g=>g.isConnected);while(G.length>2)G.shift().remove();for(const e of[...A.fx,...B.fx])e.v=2.6;A.fx=A.fx.filter(e=>e.k!=='swing').slice(-14)}
 else{dropGhosts();A.fx=[];B.fx=[];parts=[]}kick()}
SC.on('dialog',d=>{if(d.id==='end')setTimeout(()=>clear(),120)});
SC.on('undo',()=>clear());SC.on('start',()=>clear());
SC.on('avoid',()=>clear(true));
SC.on('draw',d=>{if((A.fx.length||parts.length)&&(d.W!==A.w||d.H!==A.h)&&!dead)clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;if(!dead)clear();else{A.fx=[];parts=[]}}else kick()});
}
