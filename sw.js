// Garde l'app entière sur le téléphone : elle s'ouvre sans réseau.
const V='mes-cartes-d0d7db20',FILES=['./','manifest.webmanifest','store.js','lib/bwip.js','lib/zxing.js','fonts/archivo.woff2','fonts/archivo-i.woff2','fonts/bodoni.woff2','fonts/bodoni-i.woff2','fonts/inter-tight.woff2','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mes-cartes-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
