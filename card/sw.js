// Keeps the card working offline, so it opens instantly when you show it to someone.
const CACHE='akhaly-card-v5',FILES=['./','index.html','ali-khamis-ali.vcf','manifest.webmanifest','icon-192.png','logo.png','icon-512.png',
 '../assets/fonts/inter-latin-400-normal.woff2','../assets/fonts/inter-latin-600-normal.woff2','../assets/fonts/inter-latin-800-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
