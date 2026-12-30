// Fighters as flexible pictures. Each painting is a fine grid that bends every frame: capes ripple, wings beat, heads sway,
// bodies breathe, and everything loose trails behind when the body moves. battle.js says who stands where and who does what.
{
const VS=`precision highp float;precision highp int;attribute vec2 a;uniform vec2 V;uniform vec4 P,X,Q;uniform vec3 I;uniform vec2 D;uniform vec4 B[10];uniform int M;varying vec2 u;
void main(){u=a;float s=P.z/P.w;vec2 p=vec2(a.x*s,a.y),o=vec2(0.);
if(M==0){for(int i=0;i<5;i++){vec4 b=B[i*2],c=B[i*2+1];if(c.x==0.)continue;vec2 f=vec2(b.x*s,b.y),d=vec2(b.z*s,b.w)-f;float L=length(d);d/=L;vec2 n=vec2(-d.y,d.x),r=p-f;
float g=dot(r,d)/L,w=smoothstep(0.,1.1,g)*(1.-smoothstep(.45,1.,abs(dot(r,n))/abs(c.x)));
if(c.x>0.){float k=w*(c.y*sin(I.x*c.z+c.w-g*.9)-D.x*.55*sign(d.y+.001)*abs(d.y));float S=sin(k),C=cos(k);o+=vec2(C*r.x-S*r.y,S*r.x+C*r.y)-r;o+=D*w*w*.35;}
else{float h=I.x*c.z+c.w;o+=n*c.y*w*(sin(h-g*4.6)+.45*sin(h*1.7-g*8.+1.3))+d*c.y*.4*w*cos(h*.8-g*3.);o+=D*w*w;}}
p+=o;float q=1.-p.y,z=I.y;p.y-=z*q*sin(I.x*1.75+I.z)*.5+z*q*.5;p.x+=(p.x-s*.5)*z*.8*sin(I.x*1.75+I.z-.5)*smoothstep(0.,.6,q)*(1.-smoothstep(.7,1.1,q));p.x+=z*.35*sin(I.x*.83+I.z)*q*q;p.x+=X.w*q*q;}
vec2 m=vec2((p.x-Q.x*s)*X.y,(p.y-Q.y)*X.z);float S=sin(X.x),C=cos(X.x);m=vec2(C*m.x-S*m.y,S*m.x+C*m.y)*P.w;vec2 g=(P.xy+m)/V*2.-1.;gl_Position=vec4(g.x,-g.y,0.,1.);}`;
const FS=`precision highp float;precision highp int;varying vec2 u;uniform sampler2D A,Z;uniform vec4 a0,a1,b0,b1,F,E,K;uniform vec3 G;uniform float mx,al,ds,as;uniform int M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec4 s(sampler2D t,vec4 r,vec4 q){if(u.x<r.x||u.y<r.y||u.x>r.z||u.y>r.w)return vec4(0.);return texture2D(t,q.xy+(u-r.xy)*q.zw);}
void main(){if(M==1){float r=length(u*2.-1.);gl_FragColor=vec4(0.,0.,0.,al*(1.-smoothstep(.1,1.,r)));return;}
vec4 c=s(A,a0,a1);if(mx>0.)c=mix(c,s(Z,b0,b1),mx);float cut=1.;
if(K.w!=0.){float d=dot(vec2(u.x*as,u.y),K.xy)-K.z;if(d*K.w<0.)discard;cut=smoothstep(0.,.013,abs(d));}
if(ds>0.){float t=n(vec2(u.x*as,u.y)*9.)*.65+n(vec2(u.x*as,u.y)*27.)*.35,e=ds*1.12-.06;float k=smoothstep(e,e+.02,t),g=1.-smoothstep(e,e+.11,t);c.rgb=mix(c.rgb,E.rgb*c.a,g*min(1.,ds*6.));c*=k;}
c.rgb=mix(E.rgb*c.a,c.rgb,cut);float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,G.y)*G.x;c.rgb=mix(c.rgb,F.rgb*c.a,F.a);gl_FragColor=c*al;}`;
let gl=null,cv,U={},buf,cnt=0,tex=new Map(),lost=false;const bad={},NX=22,NY=22;
function init(c){cv=c;try{gl=c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'})}catch{}if(!gl)return false;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
 try{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
  U={};for(const k of ['V','P','X','Q','I','D','B','M','A','Z','a0','a1','b0','b1','F','E','K','G','mx','al','ds','as'])U[k]=gl.getUniformLocation(p,k)}catch(e){console.warn('puppets off',e);gl=null;return false}
 const v=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const q=[x/NX,y/NY,(x+1)/NX,(y+1)/NY];v.push(q[0],q[1],q[2],q[1],q[0],q[3],q[0],q[3],q[2],q[1],q[2],q[3])}
 buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);cnt=v.length/2;
 gl.uniform1i(U.A,0);gl.uniform1i(U.Z,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);tex=new Map();lost=false;return true}
// a picture on the graphics chip; decoded off the main thread so a new monster never causes a hitch
function load(src,mip=true){let t=tex.get(src);if(t)return t;t={w:0,h:0,id:null};tex.set(src,t);const own=gl;
 t.wait=fetch(src).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'premultiply'})).catch(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})).then(im=>{if(own!==gl||!gl||gl.isContextLost()||tex.get(src)!==t)return;
  const id=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(window.ImageBitmap&&im instanceof ImageBitmap));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  t.w=im.naturalWidth||im.width;t.h=im.naturalHeight||im.height;t.id=id;im.close&&im.close()}).catch(e=>{if(own!==gl)return;if(e&&e.name==='SecurityError'||(bad[src]=(bad[src]||0)+1)>3)PUP.bad=true;else setTimeout(()=>{if(tex.get(src)===t)tex.delete(src)},1500)});return t}
function drop(src){const t=tex.get(src);if(t&&t.id&&gl)gl.deleteTexture(t.id);tex.delete(src)}
/* ---------- movement: springs for where a fighter stands, smooth curves for what it does ---------- */
// damped spring, solved exactly, so it is steady at any frame rate and can be sent somewhere new halfway without a jerk
function spring(o,k,to,w,z,dt){const v=o['v'+k]||0,x=o[k]-to;if(Math.abs(x)<1e-4&&Math.abs(v)<1e-3){o[k]=to;o['v'+k]=0;return}
 if(z>=1){const e=Math.exp(-w*dt),b=v+w*x;o[k]=to+(x+b*dt)*e;o['v'+k]=(v-w*b*dt)*e}else{const d=w*Math.sqrt(1-z*z),e=Math.exp(-z*w*dt),c=Math.cos(d*dt),s=Math.sin(d*dt),b=(v+z*w*x)/d;o[k]=to+e*(x*c+b*s);o['v'+k]=e*((b*d-z*w*x)*c-(x*d+z*w*b)*s)}}
const REST={x:0,y:0,rot:0,sx:1,sy:1,lean:0},CH=Object.keys(REST);
class Puppet{constructor(o){Object.assign(this,{x:0,y:0,h:100,a:0,tx:0,ty:0,th:100,ta:1,dim:0,tdim:0,o:{...REST},tr:null,dg:{x:0,y:0},ph:Math.random()*6,fl:0,fc:[1,1,1],ds:0,cut:null,edge:[1,.8,.4],z:0,breath:.014,bones:[],hover:0,px:null,piv:[.5,1],glow:0,shadow:.62},o)}
 // keys: [ms,{x,y,rot,sx,sy,lean}] run as one curve through all of them; x and y are in pixels
 move(keys,hold){const c={...REST,...Object.fromEntries(CH.map(k=>[k,this.o[k]]))},K=[{t:0,...c}];for(const [t,v] of keys)K.push({...K[K.length-1],...v,t});this.tr={K,t:0,hold};return this}
 step(dt,snap){if(snap){this.x=this.tx;this.y=this.ty;this.h=this.th;this.a=this.ta;this.dim=this.tdim;Object.assign(this.o,REST);this.tr=null;this.fl=0;return}
  const w=this.w||13;spring(this,'x',this.tx,w,1,dt);spring(this,'y',this.ty,w,1,dt);spring(this,'h',this.th,w,.82,dt);spring(this,'a',this.ta,14,1,dt);spring(this,'dim',this.tdim,14,1,dt);
  const o=this.o;if(this.tr){const {K}=this.tr;this.tr.t+=dt*1000;const t=this.tr.t,n=K.length;if(t>=K[n-1].t){for(const k of CH)o[k]=K[n-1][k];if(!this.tr.hold)this.tr=null;else this.tr.t=K[n-1].t}
   else{let i=0;while(K[i+1].t<=t)i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(n-1,i+2)],D=c.t-b.t,s=(t-b.t)/D,s2=s*s,s3=s2*s;
    for(const k of CH){let m0=i?(c[k]-a[k])/(c.t-a.t)*D:0,m1=i+2<n?(d[k]-b[k])/(d.t-b.t)*D:0;const q=c[k]-b[k];if(q===0||m0*q<0)m0=0;if(q===0||m1*q<0)m1=0;m0=Math.sign(m0)*Math.min(Math.abs(m0),3*Math.abs(q));m1=Math.sign(m1)*Math.min(Math.abs(m1),3*Math.abs(q));
     const v=(2*s3-3*s2+1)*b[k]+(s3-2*s2+s)*m0+(3*s2-2*s3)*c[k]+(s3-s2)*m1;o['v'+k]=dt?(v-o[k])/dt:0;o[k]=v}}}
  else for(const k of CH)spring(o,k,REST[k],15,.6,dt);
  const X=this.x+o.x,Y=this.y+o.y;if(this.px!==null&&dt){const lim=v=>Math.max(-.22,Math.min(.22,v)),vx=(X-this.px)/dt/this.h,vy=(Y-this.py)/dt/this.h;spring(this.dg,'x',lim(-vx*.055),11,.38,dt);spring(this.dg,'y',lim(-vy*.045),11,.38,dt)}this.px=X;this.py=Y;
  if(this.fl>0)this.fl=Math.max(0,this.fl-dt*(this.fs||6));if(this.glow>0)this.glow=Math.max(0,this.glow-dt*1.7);if(this.ds>0||this.dying){this.ds+=dt*(this.dr||1.9)}this.tick&&this.tick(dt)}}
/* ---------- drawing ---------- */
const FULL=[0,0,1,1],ZERO=new Float32Array(40);let clock=0;
function begin(W,H){const z=Math.min(2,devicePixelRatio||1),w=Math.round(W*z),h=Math.round(H*z);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;cv.style.width=W+'px';cv.style.height=H+'px'}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.V,W,H)}
function shade(p){const lift=Math.max(0,(p.gy??p.ty)-p.y-p.o.y+(p.hv||0)),k=Math.max(.45,1-lift/(p.h*1.6)),w=p.h*p.shadow*k*(p.o.sx<0?-1:1)*Math.abs(p.o.sx),a=p.a*(1-Math.min(1,p.ds*1.5))*.72*k;if(a<.01)return;
 gl.uniform1i(U.M,1);gl.uniform1f(U.al,a);gl.uniform4f(U.P,p.x+p.o.x,p.gy??p.ty,Math.abs(w),Math.max(9,p.h*.075));gl.uniform4f(U.X,0,1,1,0);gl.uniform4f(U.Q,.5,.5,0,0);gl.drawArrays(gl.TRIANGLES,0,cnt)}
// f = {t:texture, r:[x0,y0,x1,y1] the part of the fighter's box it covers, q:[u,v,su,sv] where that is on the texture}
function draw(p,f,g,mix=0){if(!f||!f.t.id||p.a<.004)return false;const o=p.o,w=p.h*p.asp;if(p.shadow)shade(p);
 gl.uniform1i(U.M,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,f.t.id);gl.uniform4fv(U.a0,f.r);gl.uniform4fv(U.a1,f.q);
 if(g&&g.t.id&&mix>0){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.t.id);gl.uniform4fv(U.b0,g.r);gl.uniform4fv(U.b1,g.q)}else{mix=0;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,f.t.id)}
 gl.uniform1f(U.mx,mix);gl.uniform4f(U.P,p.x+o.x,p.y+o.y-(p.hv||0),w,p.h);gl.uniform4f(U.X,o.rot,o.sx,o.sy,o.lean);gl.uniform4f(U.Q,p.piv[0],p.piv[1],0,0);gl.uniform3f(U.I,clock,p.breath,p.ph);gl.uniform2f(U.D,p.dg.x*(o.sx<0?-1:1),p.dg.y);gl.uniform4fv(U.B,p.bv||ZERO);
 gl.uniform4f(U.F,...(p.fl>0?p.fc:p.gc||p.fc),p.fl>0?Math.min(1,p.fl):p.glow*.55);gl.uniform4f(U.E,...p.edge,1);gl.uniform4f(U.K,...(p.cut||[0,0,0,0]));gl.uniform3f(U.G,1-p.dim*.5,1-p.dim*.4,0);gl.uniform1f(U.al,p.a);gl.uniform1f(U.ds,Math.max(0,p.ds));gl.uniform1f(U.as,p.asp);gl.drawArrays(gl.TRIANGLES,0,cnt);return true}
const rig=l=>{const v=new Float32Array(40);l.slice(0,5).forEach((b,i)=>{v.set(b,i*8);v[i*8+5]*=1.3});return v};
window.PUP={Puppet,init,load,drop,begin,draw,rig,FULL,ok:()=>!!gl&&!gl.isContextLost(),time:t=>clock=t,free(){gl=null;tex=new Map()}};

/* ---------- what is loose on each monster: [from x,y, tip x,y, half-width (minus = cloth or flame), amount, speed, offset] ---------- */
const R=(a,b,c,d,r,k,s,o=0)=>[a,b,c,d,r,k,s,o],W=(a,b,c,d,r,k,s,o=0)=>[a,b,c,d,-r,k,s,o];
window.RIG={
S2:[R(.76,.45,1,.8,.4,.09,2.2),R(.36,.4,.02,.5,.4,.05,1.7,1),W(.8,.8,.95,1,.2,.01,3)],
S3:[R(.55,.6,.88,.08,.6,.2,5),R(.32,.62,.05,.2,.4,-.2,5),R(.35,.7,.2,.72,.2,.06,2.4,2),W(.6,.75,.72,1,.2,.02,3)],
S4:[W(.4,.5,1,.45,.6,.035,4.4),W(.45,.4,.68,-.02,.5,.035,4,1),W(.5,.65,.75,1.02,.4,.03,4.2,2),R(.38,.62,.2,.82,.2,.13,3.1)],
S5:[R(.5,.42,.05,.85,.28,.07,2.3),R(.5,.45,.33,1,.12,.06,2.3,1.2),R(.6,.5,.55,.88,.12,.05,2.3,2.2),R(.68,.45,.9,.85,.3,.1,1.9),W(.72,.2,1,.25,.3,.02,3)],
S6:[W(.4,.35,1,.8,.6,.035,2.1),W(.4,.5,.6,1.02,.45,.03,2.3,1),R(.3,.35,0,.36,.16,.1,1.6),R(.3,.32,.2,0,.3,.05,1.2,2)],
S7:[R(.38,.28,.05,.55,.22,.08,1.5),R(.66,.3,.78,.58,.2,.06,1.5,2),R(.38,.24,.12,.12,.28,.06,1.2,1),W(.78,.5,1,.78,.25,.025,2.4),W(.45,.55,.5,.95,.18,.012,2.2)],
S8:[W(.6,.35,.98,.85,.4,.03,2.2),R(.55,.35,.1,.32,.5,.02,1.4),R(.5,.35,.48,.12,.2,.05,1.3,2)],
S9:[W(.45,.3,1,.45,.5,.035,2.2),W(.45,.5,.8,1.02,.5,.03,2,1),R(.3,.35,0,.45,.16,.09,1.6),R(.75,.65,.98,.75,.2,.1,1.8,2),R(.32,.3,.22,0,.25,.05,1.2,1)],
S10:[R(.58,.35,.95,.3,.7,.075,1.5),R(.45,.4,.1,.42,.38,.045,1.2,1),R(.4,.2,.38,0,.2,.03,1.5)],
SJ:[W(.5,.4,.98,.95,.5,.028,2),R(.4,.75,.2,.04,.5,.04,1.1),R(.55,.4,.48,.18,.2,.05,1.2,2),W(.6,.6,.7,1,.3,.02,2.3,1)],
SQ:[W(.3,.17,.82,.28,.25,.03,2.6),W(.35,.45,1,.7,.35,.04,2.1),W(.35,.55,.8,1.02,.5,.03,1.9,1),R(.32,.34,0,.3,.14,.09,1.5),R(.35,.3,.28,.02,.2,.04,1.1)],
SK:[W(.65,.3,1,.98,.35,.028,1.9),R(.45,.5,0,.48,.3,.045,1.1),R(.42,.2,.36,0,.15,.04,1.1,2),W(.42,.6,.45,.9,.12,.012,2.2)],
SA:[R(.52,.42,.92,.05,.7,.085,1.8),R(.4,.4,.03,.6,.36,.07,1.3),R(.72,.7,1,.85,.28,.07,1.6),R(.14,.55,.03,.66,.14,.08,2.2,2)],
C2:[R(.4,.45,.08,.2,.4,.03,1.3),W(.2,.35,.16,.6,.15,.01,2)],
C3:[R(.42,.4,.04,.75,.4,.045,3.6),R(.6,.4,.96,.75,.4,.045,3.6,2.4),R(.52,.5,.55,1,.12,.03,3.6,1),R(.5,.35,.4,.5,.2,.04,2)],
C4:[R(.45,.4,.02,.58,.4,.065,1.7),R(.74,.35,1,.7,.35,.08,2.1),W(.35,.2,.4,-.02,.3,.012,2.6)],
C5:[R(.45,.5,.08,.05,.5,.05,1.4),R(.45,.6,.05,.9,.2,.04,3),R(.65,.6,.95,.9,.22,.04,3,2)],
C6:[R(.42,.75,.2,.05,.7,.1,1.5),W(.18,.35,.08,.62,.1,.035,6),R(.3,.2,.03,.25,.25,.08,1.9,1)],
C7:[R(.5,.4,.04,.65,.45,.05,1.6),R(.84,.4,1,.62,.25,.09,2.4),W(.4,.2,.45,-.02,.4,.01,2.4)],
C8:[R(.52,.65,.22,.12,.6,.09,1.6),R(.42,.42,.08,.42,.14,-.07,2.4),W(.58,.42,.95,.2,.45,.035,2.1),R(.4,.65,.03,.85,.3,.07,1.7,1),R(.62,.68,.92,.95,.35,.07,1.7,2.5)],
C9:[R(.48,.4,.1,.38,.4,.05,1.4),R(.32,.5,.08,.82,.22,.06,1.4,1.2),W(.6,.2,.65,-.02,.35,.012,1.8)],
C10:[R(.42,.3,.12,.78,.32,.07,1.2),R(.74,.28,.92,.72,.24,.05,1.2,2),R(.4,.22,.25,.12,.25,.05,1.4,1),W(.6,.45,.65,.8,.35,.012,2)],
CJ:[R(.4,.16,.56,.02,.16,.16,1.9),R(.38,.42,0,.55,.2,.1,1.8),W(.55,.5,.62,.85,.2,.02,2.4),R(.62,.3,.82,.65,.2,.06,1.6,2),R(.4,.25,.25,.22,.16,.05,1.5)],
CQ:[W(.38,.14,.12,.18,.3,.045,2.2),W(.45,.12,.7,.15,.32,.045,2.4,1),R(.72,.72,.88,.48,.22,.12,1.4),R(.32,.42,0,.47,.16,.08,1.4),W(.55,.45,.72,.75,.2,.02,2)],
CK:[R(.14,.7,.1,.0,.22,.04,1.1),W(.6,.3,1,.7,.5,.016,2.2),W(.35,.15,.45,-.02,.4,.016,1.7),R(.3,.3,.25,.1,.25,.03,1.1,2)],
CA:[R(.52,.38,.92,.08,.75,.085,1.7),R(.42,.45,.05,.52,.34,.065,1.3),R(.7,.85,.98,.7,.26,.07,1.5),W(.16,.5,.05,.74,.16,.05,6)]};
}
