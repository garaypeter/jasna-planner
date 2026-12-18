// Offline support: app shell cached, live data network-first, map tiles stale-while-revalidate.
const V='jasna-v16';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='jasna-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(/\/(status|geo)(-[a-z]+)?\.json$/.test(u.pathname)||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request.url.split('?')[0],c));return r}).catch(()=>caches.match(e.request.url.split('?')[0])));return}
  if(/tile\.openstreetmap\.org|tiles\.opensnowmap\.org/.test(u.host)){
    e.respondWith(caches.open('jasna-tiles').then(c=>c.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net})));return}
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
