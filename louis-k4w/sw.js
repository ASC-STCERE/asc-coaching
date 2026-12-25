// Coquille gardée sur le téléphone pour ouvrir l'app sans réseau. Aucune donnée personnelle ici.
const V='asc-louis-1',F=['./','app.js','prog.js','config.js','icone-192.png','icone-512.png','logo-asc.png','manifest.json','terrain1.jpg','terrain2.jpg','terrain3.jpg','terrain4.jpg','mer1.jpg','mer2.jpg','mer3.jpg','mer4.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('asc-louis-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Réseau d'abord pour la page et le programme (les mises à jour du coach arrivent), mémoire du téléphone sinon
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\.(png|jpg)$/.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
