// Application installée. Aucune donnée ici : tout vient du Drive privé du propriétaire, ouvert par la clé gardée sur le téléphone.
(()=>{
const $i=id=>document.getElementById(id),lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const m=/^#acces=([\w-]+)\.([\w-]{43})$/.exec(location.hash);if(m){ecrire('asc_acces',{u:m[1],k:m[2]});history.replaceState(null,'',location.pathname)}
const acces=lire('asc_acces'),alerte=(t,p)=>{const c=$i('cle');c.children[0].textContent=t;c.children[1].textContent=p;c.style.display='grid'};
if(!acces)alerte('Ton lien personnel manque','Ouvre l\'app une première fois avec le lien complet.');
let base=lire('asc_base')||{},moi=lire('asc_moi')||{},aEnvoyer=lire('asc_envoi')||{},ec={},vu=0;
if(base.prenom)$i('bvn').textContent=base.prenom;
{const d=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});$i('bvd').textContent=d[0].toUpperCase()+d.slice(1)}
const vue=c=>{const o={...(base[c]||{})},p=moi[c]||{};for(const k in p)if(p[k]&&p[k].v!=null)o[k]=p[k].v;else delete o[k];return o};
const envoi=c=>(ec[c]||[]).forEach(f=>f({metadata:{fromCache:false},docs:Object.entries(vue(c)).map(([id,v])=>({id,data:()=>v}))}));
const regle=()=>{const p=base.plan;if(p){PROT=p.prot;LIP=p.lip;EXCLUS=p.exclus||[]}};
async function appel(o){const t=new AbortController(),h=setTimeout(()=>t.abort(),25000);try{const r=await fetch('https://script.google.com/macros/s/'+acces.u+'/exec',{method:'POST',body:JSON.stringify({k:acces.k,...o}),signal:t.signal});if(!r.ok)throw new Error('réseau');const j=await r.json();if(j.erreur)throw new Error(j.erreur);return j}finally{clearTimeout(h)}}
// Chaque saisie porte son heure : la plus récente l'emporte, des deux côtés
const fond=d=>{for(const c in d||{})for(const id in d[c]){const a=moi[c]?.[id],b=d[c][id];if(!a||b.t>a.t)(moi[c]=moi[c]||{})[id]=b}};
let enCours=false;
async function pousse(){if(enCours||!acces||!Object.keys(aEnvoyer).length)return;enCours=true;try{while(Object.keys(aEnvoyer).length){const lot={...aEnvoyer},s={};for(const p in lot){const[c,id]=p.split('/');(s[c]=s[c]||{})[id]=moi[c][id]}await appel({a:'ecrire',s});for(const p in lot)if(aEnvoyer[p]===lot[p])delete aEnvoyer[p];ecrire('asc_envoi',aEnvoyer)}}catch(e){setTimeout(pousse,30000)}enCours=false}
async function charge(force){if(!acces||!force&&Date.now()-vu<3e5)return false;const j=await appel({a:'lire',maj:base.maj||''});vu=Date.now();const neuf=!!j.base;if(neuf){base=j.base;ecrire('asc_base',base);regle()}fond(j.saisies);ecrire('asc_moi',moi);['os_hist','os_prog','os_reg','os_matin','os_seance','os_repas','os_act'].forEach(envoi);pousse();return neuf}
regle();const deja=!!base.os_hist;
const frais=acces?charge(true).catch(e=>{if(!deja)alerte(/clé/.test(e.message)?'Clé non reconnue':'Pas de connexion',/clé/.test(e.message)?'Rouvre l\'app avec le lien complet.':'Vérifie ton réseau puis rouvre l\'app.')}):Promise.resolve(),pret=deja?Promise.resolve():frais;
const db={collection:c=>({onSnapshot(f){(ec[c]=ec[c]||[]).push(f);pret.then(()=>f({metadata:{fromCache:false},docs:Object.entries(vue(c)).map(([id,v])=>({id,data:()=>v}))}))}}),
  doc:p=>{const[c,id]=p.split('/'),w=async v=>{const t=Date.now();(moi[c]=moi[c]||{})[id]={t,v};aEnvoyer[p]=t;if(!ecrire('asc_moi',moi)||!ecrire('asc_envoi',aEnvoyer))throw new Error('mémoire pleine');envoi(c);pousse()};return{set:v=>w(JSON.parse(JSON.stringify(v))),delete:()=>w(null),get:async()=>({exists:!!vue(c)[id],data:()=>vue(c)[id]})}}};
window.claude={use:async n=>n==='db'?(await pret,acces?db:null):null};
window.ASCAPP={attente:()=>Object.keys(aEnvoyer).length,async lire(dit){try{const n=await charge(true);if(dit)net(n?'Tes données Coros sont à jour.':'Déjà à jour.',3500)}catch(e){if(dit)net('Pas de connexion : tes dernières données sont gardées.',5000)}}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){charge().catch(()=>{});pousse()}});addEventListener('online',pousse);
navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
