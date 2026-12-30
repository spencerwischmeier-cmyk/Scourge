// Event bus between the rules engine (game.js) and the visual modules.
// SC.on(name, fn): fn(detail). For 'act', 'avoid', 'start', 'win', 'dead' a handler may return
// a number of ms the engine should wait before it goes on; the longest wins (capped by the engine).
window.SC=(()=>{const h={};return{
 on(n,f){(h[n]??=[]).push(f)},
 emit(n,d){let w=0;for(const f of h[n]||[])try{const r=f(d);if(typeof r==='number'&&r>w)w=r}catch(e){console.error(n,e)}return w},
 calm:()=>matchMedia('(prefers-reduced-motion: reduce)').matches}})();
