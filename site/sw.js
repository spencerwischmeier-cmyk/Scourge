// Offline play. Newest version first when online, saved copy when not.
const NAME='scourge-13aea124';
const FILES=["./", "art.js", "bus.js", "combat.css", "combat.js", "game.js", "index.html", "manifest.webmanifest", "motion.css", "motion.js", "scene.css", "scene.js", "ui.css", "ui.js", "web.css", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('scourge-')&&n!==NAME&&n!=='scourge-fonts').map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('scourge-fonts').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);c.put(e.request,r.clone());return r}));return}
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(NAME).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
