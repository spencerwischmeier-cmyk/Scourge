// Offline play. Newest version first when online, saved copy when not.
const NAME='scourge-5e3bb483';
const FILES=["./", "art.js", "audio-data.js", "audio.js", "bus.js", "combat.css", "combat.js", "game.js", "index.html", "manifest.webmanifest", "motion.css", "motion.js", "scene.css", "scene.js", "ui.css", "ui.js", "web.css", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png"];
const AUDIO=["audio/air-crypt-8ff9261b.mp3", "audio/air-ember-1885ad69.mp3", "audio/air-flood-64dae033.mp3", "audio/crypt-4a8245e6.mp3", "audio/dead-e0db1c63.mp3", "audio/ember-4368b5a2.mp3", "audio/flood-56d8315d.mp3", "audio/sfx-fc97edfa.mp3", "audio/title-e54769a0.mp3", "audio/win-b001fef8.mp3"];
const sound=async q=>{const c=await caches.open('scourge-audio'),hit=await c.match(q);if(hit)return hit;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r};
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('scourge-')&&n!==NAME&&n!=='scourge-fonts'&&n!=='scourge-audio').map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
  caches.open('scourge-audio').then(async c=>{for(const k of await c.keys())if(!AUDIO.some(f=>k.url.endsWith(f)))c.delete(k);for(const f of AUDIO)if(!await c.match(f))await c.add(f).catch(()=>{})})});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('scourge-fonts').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);c.put(e.request,r.clone());return r}));return}
  if(u.origin!==location.origin)return;
  if(u.pathname.includes('/audio/')){e.respondWith(sound(e.request));return} // their names change when they do
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(NAME).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
