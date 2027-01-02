// ASC Athlète : coquille gardée sur le téléphone, aucune donnée personnelle dedans
const V='asc-athlete-4d8afc61a7',F=["./", "app.js", "barlow-200.woff2", "barlow-400.woff2", "barlow-500.woff2", "barlow-600.woff2", "boite.js", "core.js", "data.js", "familles.js", "icone-192.png", "icone-512.png", "lab.js", "logo-asc.png", "manifest.json", "mer1.jpg", "mer2.jpg", "mer3.jpg", "mer4.jpg", "mont1.jpg", "mont2.jpg", "mont3.jpg", "mont4.jpg", "plan.js", "terrain1.jpg", "terrain2.jpg", "terrain3.jpg", "terrain4.jpg", "v-cardio.jpg", "v-force.jpg", "v-perfs.jpg", "v-repas.jpg", "v-sauts.jpg", "v-seance.jpg", "v-vitesse.jpg"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('asc-athlete-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
