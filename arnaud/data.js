const $=s=>document.querySelector(s),app=$('#app');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP='#';
const COL=['matin','seance','repas','act','prog','hist','reg'];
const S=Object.fromEntries(COL.map(c=>[c,{}]));
let pend={},db=null,sample=null,mcp=null,dict=null,dirty=false;
const U={w:null,j:null,choix:null,matin:{z:[]},fin:{},act:{},repas:null,q:'',a:'',txt:'',occ:'',dlg:null,sem:null};
const auj=()=>iso(new Date());
try{const c=JSON.parse(localStorage.getItem('ascos')||'{}');for(const k of COL)Object.assign(S[k],c[k]);pend=c.pend||{}}catch(e){}
const cache=()=>{try{localStorage.setItem('ascos',JSON.stringify({...S,pend}))}catch(e){}};
const net=(t,ms)=>{$('#net').textContent=t;clearTimeout(net.t);if(ms)net.t=setTimeout(()=>$('#net').textContent='',ms)};

function put(c,id,v){_pl=_se=null;if(v)S[c][id]=v;else delete S[c][id];pend[c+'/'+id]=v||0;cache();flush()}
let busy=false;
async function flush(){
  if(busy||!db)return;busy=true;
  try{for(const k of Object.keys(pend)){const v=pend[k],r=db.doc('os_'+k);
    if(v)await r.set(v);else await r.delete();
    if(pend[k]===v)delete pend[k]}cache();if(Object.keys(pend).length)setTimeout(flush,50)}
  catch(e){net('Gardé sur ce téléphone. J\'enregistre en ligne dès que ça repasse.',5000);setTimeout(flush,20000)}
  busy=false;
}

let _h=null;
const H=()=>{const b=S.hist.base||{seances:[],activites:[],matins:[],poids:[],douleurs:[],max:{},maxh:{},terrain:0},t=S.reg.tests?.l;if(!t?.length)return b;if(_h&&_h.b===b&&_h.t===t)return _h.r;
  const mh={};for(const k in b.max||{})mh[k]=[...(b.maxh?.[k]||[b.max[k]])];t.forEach(x=>(mh[x.t]=mh[x.t]||[]).push({v:x.v,d:x.d,id:x.id}));const mx={...b.max};for(const k in mh){mh[k].sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:(p.id?1:0)-(q.id?1:0));mx[k]={v:mh[k].at(-1).v,d:mh[k].at(-1).d}}
  _h={b,t,r:{...b,max:mx,maxh:mh}};return _h.r}; // le dernier test noté règle les charges
const R=()=>({kcal:2500,obj:80,...(S.reg.app||{})});
const max=()=>Object.fromEntries(Object.entries(H().max).map(([k,v])=>[k,v.v]));
const poidsL=()=>{const o={};H().poids.forEach(p=>o[p.d]=p.kg);Object.values(S.matin).forEach(m=>{if(m.kg)o[m.d]=m.kg});return Object.entries(o).map(([d,kg])=>({d,kg})).sort((a,b)=>a.d<b.d?-1:1)};
const poids=()=>poidsL().at(-1)?.kg||80;
const laps=id=>id&&S.hist.muscu?.s?.[id]||null;
const tonne=id=>{const G=laps(id);return G?G.reduce((a,[,l])=>a+l.reduce((p,x)=>p+x[0]*x[1],0),0):null};
const tonL=()=>(coros().acts||[]).filter(a=>a.a==='Muscu'&&laps(a.id)).map(a=>({d:a.d,v:tonne(a.id),id:a.id})).sort((a,b)=>a.d<b.d?-1:1);
const tonP=(a,b)=>tonL().filter(x=>x.d>a&&x.d<=b).reduce((p,x)=>p+x.v,0); // jours après a, jusqu'à b compris
let _se=null;
const brouillons=l=>Object.entries(S.reg).flatMap(([k,b])=>{const m=/^l(\d+)-(\d+)$/.exec(k);if(!m||!b?.ex||!b.d||b.d>=auj())return[];const w=+m[1],j=+m[2],n=b.ex.filter(e=>e.ok).length;if(!n||l.some(s=>s.w===w&&s.j===j))return[];if(n<b.ex.length/2&&!(coros().acts||[]).some(a=>a.a==='Muscu'&&a.d===b.d))return[];return[{w,j,d:b.d,ty:S.prog['s'+w]?.jours?.[j]?.s||'',ok:null,rpe:null,min:null,ua:null,ex:b.ex.map(e=>({...e,r:null,f:null})),brouillon:true}]});
function seances(){ // historique ASC + saisies ici ; la montre n'apporte que la durée, la FC et le nombre de séries
  if(_se)return _se;
  const l=H().seances.map(s=>({...s}));
  Object.values(S.seance).forEach(s=>{const i=l.findIndex(x=>x.w===s.w&&x.j===s.j&&s.j!=null);const n={...s,ici:true,ua:s.rpe&&s.min?s.rpe*s.min:null};if(i>=0)l[i]={...l[i],...n};else l.push(n)});
  brouillons(l).forEach(b=>l.push(b));
  const f=relie(l,(coros().acts||[]).filter(a=>a.a==='Muscu'));
  f.forEach((s,i)=>{const r=s.montre&&s.cid&&S.act['c'+s.cid];if(r?.rpe)f[i]={...s,rpe:r.rpe,fm:r.fm,fn:r.fn,c:r.c,ua:s.min?r.rpe*s.min:null,brouillon:false,retour:1}});
  return _se=f}
const coros=()=>S.hist.coros||{};
const acts=()=>{const l=[...H().activites,...Object.values(S.act).filter(x=>x.a!=='Muscu')].map(x=>({...x})),pr=new Set();(coros().acts||[]).filter(a=>a.a!=='Muscu').forEach(m=>{let i=l.findIndex(x=>x.cid&&x.cid===m.id);if(i<0)i=l.findIndex((x,k)=>!x.cid&&!pr.has(k)&&x.d===m.d&&x.a===m.a);if(i>=0)pr.add(i);if(i<0){l.push({...m,cid:m.id,montre:true});pr.add(l.length-1)}else l[i]={...m,...Object.fromEntries(Object.entries(l[i]).filter(([,v])=>v!=null))}});return l.sort((a,b)=>a.d<b.d?-1:1)};
const faite=(w,j)=>seances().some(s=>s.w===w&&s.j===j);
const REPOS=i=>i%7===3||i%7===6,apres=i=>{do i++;while(REPOS(i));return i};
let _pl=null;
const DEB='2026-11-02'; // lundi de la semaine 1
const pauses=()=>S.reg.cal?.p||[]; // [semaine, nombre de semaines de décalage à partir d'elle]
const lunS=w=>jour(DEB,7*(w-1+pauses().reduce((a,[k,n])=>a+(w>=k?n:0),0)));
const calS=(w,j)=>jour(lunS(w),j);
const semD=d=>{for(let w=1,F=FW();w<=F;w++){const n=ecart(lunS(w),d);if(n>=0&&n<7)return{w,j:n}}return null}; // null : semaine de pause ou programme fini
const semC=()=>semD(auj())?.w??(auj()<DEB?1:Array.from({length:FW()},(_,i)=>i+1).filter(w=>lunS(w)<=auj()).at(-1)||1);
const dateS=s=>{if(s.j==null||!s.w||REPOS(s.j))return s.d;const c=calS(s.w,s.j);return s.d<c?s.d:c}; // faite en avance : sa vraie date, sinon son jour du programme
function relie(l,mus){const li=[...mus].sort((a,b)=>a.d<b.d?-1:1).map(x=>({...x})),out=[],reste=[];
  const pose=(s,m)=>{if(m){m.pris=1;const min=s.min||m.min;out.push({...s,cid:m.id,min,ua:s.rpe&&min?s.rpe*min:null,fc:m.fc,sets:m.sets})}else out.push(s)};
  l.forEach(s=>{const q={...s,note:s.d,d:dateS(s)};if(s.terrain||s.remplace)return out.push(q);const m=li.find(x=>!x.pris&&x.d===q.d);m?pose(q,m):reste.push(q)});
  reste.forEach(s=>pose(s,s.note>s.d?li.filter(x=>!x.pris&&x.d>s.d&&x.d<=s.note&&!(z=>z&&!REPOS(z.j)&&!l.some(k=>k.w===z.w&&k.j===z.j))(semD(x.d))).at(-1):s.j==null?li.filter(x=>!x.pris&&x.d<=s.d&&ecart(x.d,s.d)<=3).at(-1):null));
  li.filter(x=>!x.pris).forEach(m=>{const z=semD(m.d),p=z&&!REPOS(z.j)&&!out.some(s=>s.w===z.w&&s.j===z.j)&&!out.some(s=>s.d===m.d&&s.montre)?z:null;out.push({cid:m.id,d:m.d,ty:'Muscu',montre:true,brouillon:!!p&&ecart(m.d,auj())<=4,j:p?p.j:null,w:p?p.w:null,ex:[],min:m.min,fc:m.fc,sets:m.sets,ua:null,rpe:null})});
  return out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:((a.w||0)*7+(a.j||0))-((b.w||0)*7+(b.j||0)))}
function suivante(){for(let i=0,d=auj();i<400;i++,d=jour(d,1)){const z=semD(d);if(z&&!REPOS(z.j)&&!faite(z.w,z.j)&&plan(d).type!=='repos')return z}return{w:FW(),j:5}}
const retard=()=>{const z=semD(auj());return z?[0,1,2,4,5].filter(j=>j<z.j&&!faite(z.w,j)).map(j=>({w:z.w,j})):[]};
const terrainN=()=>H().terrain+Object.values(S.seance).filter(s=>s.terrain).length+1;
const cle=(w,j,i)=>`${w}-${j}-${i}`;
const PRGS=[{k:'hoss',n:'HOSS Anabolic',a:1,b:18},{k:'test',n:'Semaine de test',a:19,b:19},{k:'hh',n:'Hammer & Hoss',a:20,b:31}],prgD=w=>PRGS.find(p=>w>=p.a&&w<=p.b)||PRGS[0];
let _fw=null;const FW=()=>_fw&&_fw.p===S.prog?_fw.n:(_fw={p:S.prog,n:Math.max(18,...Object.keys(S.prog).filter(k=>/^s\d+$/.test(k)).map(k=>+k.slice(1)))}).n;
const chip=w=>w<19?'S'+w:w===19?'Test':'H'+(w-19),semT=w=>w<19?'Semaine '+w:w===19?'Semaine de test':'Hammer & Hoss, semaine '+(w-19),semL=w=>w<19?`semaine ${w} sur 18`:w===19?'semaine de test':`Hammer & Hoss, semaine ${w-19} sur 12`;
const TYW=(w,j)=>S.prog['s'+w]?.jours?.[j]?.t||TY0[j],TY0=['Lower','Push','Pull','Repos','Lower','Upper','Repos'];
const pdsA=d=>poidsL().filter(p=>p.d<=d).at(-1)?.kg||poids(),saisi=(w,j,i)=>(S.seance[`s${w}-${j}`]||S.reg[`l${w}-${j}`])?.ex?.[i]||{};
// Max d'un exercice pour la semaine w de Hammer & Hoss : tests faits à partir de la fin de HOSS, puis recalcul chaque semaine avec la meilleure série
function maxHH(e,w){const de=calS(18,6),ev=(H().maxh?.[e.base]||[]).filter(t=>(t.d>=de||/^tw/.test(t.id||''))&&t.d<=calS(w,6)).map(t=>({d:t.d,v:t.v,t:1}));
  if(e.pr)for(let k=20;k<w;k++)Object.entries(S.prog['s'+k]?.jours||{}).forEach(([j,J])=>J.ex.forEach((q,i)=>{if(!q.pr||q.base!==e.base||S.reg.var?.[cle(k,+j,i)])return;const x=saisi(k,+j,i),ad=!!adS(k,+j);if(x.kg==null||!x.reps)return;const c=calS(k,+j);ev.push({d:c,w:k,ad,v:((q.lest?pdsA(c):0)+x.kg)*(1+x.reps/30)})}));
  let m=null,bad=null;ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.t||0)-(b.t||0)).forEach(x=>{if(x.ad&&m&&x.v<m.v)return;if(!x.t&&(x.v<20||x.v>450||m&&(x.v<m.v*.75||x.v>m.v*1.25)))bad=x;else{m=x;bad=null}});return m&&{...m,bad}}
function CH(e,M){if(!e.hh)return charge(e,M||max(),poids(),e.n);const m=maxHH(e,e.w);if(!m)return null;const k=e.pct.map(p=>r25(m.v*p-(e.lest?poids():0))),u=[...new Set(k)],f=l=>l.map(x=>fr(Math.abs(x))).join('–')+' kg';
  const t=!e.lest?f(u):u.every(x=>x>=0)?(u.at(-1)?'lest '+f(u):'poids du corps'):u.every(x=>x<=0)?'assistance '+f(u):`assistance ${f([u[0]])} à lest ${f([u.at(-1)])}`;
  return{t,k,mv:m.v,m,info:`${e.pct.map(p=>fr(p*100)).join('-')} % de ${fr(m.v)} kg${e.lest?' (corps + lest)':''}, ${m.t?'testé':'recalculé'} le ${dc(m.d)}`}}
// Adaptation du jour : elle ne vaut que pour la séance acceptée, le jour même. Le programme écrit n'est jamais modifié
const adS=(w,j)=>{const a=S.reg['ad'+w+'-'+j];return a&&(a.d===auj()||S.seance[`s${w}-${j}`]||S.reg[`l${w}-${j}`]?.d===a.d)?a:null};
function serAd(sr,n,four){const m=/^(\d+)(?:-(\d+))?( ×.*)$/.exec(sr||'');if(!m)return sr;const a=+m[1],b=m[2]&&+m[2];if(n==='moyen')return four||!b?sr:a+m[3];
  if(a===1&&!b)return sr.replace(/puis (\d+) ×/,(q,x)=>x>1?`puis ${x-1} ×`:q);const a2=Math.max(1,a-1);return(four&&b?a2+'-'+(b-1):a2)+m[3]}
const exAd=(e,n)=>{if(!n||!(e.base||e.base0)||e.tst)return e;const four=e.pct?.length>1,sr=serAd(e.sr,n,four||!e.pct);return sr===e.sr&&!four?e:{...e,sr,sr0:e.sr,pct0:e.pct,...(four?{pct:[Math.min(...e.pct)]}:{}),ad:n}};
const jourDe=(w,j,sans)=>{const J=S.prog['s'+w]?.jours?.[j],n=sans?null:adS(w,j)?.n;return J&&{...J,ex:J.ex.map((e,i)=>{const v=S.reg.var?.[cle(w,j,i)];const p={...e,w,prevu:e.n},x=v&&!e.vars?.some(x=>x[0]===v)&&remplDe(p,v);return exAd(x?remplace(p,x):v&&!e.tst&&e.vars?.some(x=>x[0]===v)?{...p,n:v}:p,n)})}};
const forme=m=>Math.round(['som','en','ja','st','en2'].reduce((a,k)=>a+(m[k]||3),0)/5*25-25);
function douleurs(){const l=[...H().douleurs];Object.values(S.matin).forEach(m=>(m.z||[]).forEach(z=>l.push({d:m.d,z,c:null,i:2})));Object.values(S.seance).forEach(s=>Object.entries(s.dl||{}).forEach(([z,i])=>l.push({d:dateS(s),z,c:null,i})));Object.values(S.act).forEach(s=>Object.entries(s.dl||{}).forEach(([z,i])=>l.push({d:s.d,z,c:null,i})));return l.filter(x=>ecart(x.d,auj())<=30).sort((a,b)=>a.d<b.d?1:-1)}
function dernier(){const o={};seances().forEach(s=>(s.ex||[]).forEach(e=>muscles(e.n||'').forEach(m=>o[m]=s.d)));return o}
function charges(){const o={};seances().forEach(s=>{const k=lundi(s.d);o[k]=o[k]||{ua:0,n:0,sans:0};o[k].n++;s.ua?o[k].ua+=s.ua:o[k].sans++});
  acts().forEach(a=>{const k=lundi(a.d);o[k]=o[k]||{ua:0,n:0,sans:0};o[k].n++;if(uaA(a))o[k].ua+=uaA(a);else o[k].sans++});return o}
// Charge d'une activité : durée × effort noté, sinon effort estimé d'après la FC moyenne (part de 220 − âge)
const effE=a=>{if(!a.fc)return null;const n=S.reg.profil?.ne||'1990-01-01',p=a.fc/(220-(+a.d.slice(0,4)-+n.slice(0,4)));return p<.6?2:p<.7?3:p<.8?5:p<.9?7:9};
const uaA=a=>a.min?(a.rpe||effE(a)||0)*a.min:0;
const repasJ=d=>Object.values(S.repas).filter(r=>r.d===d);
const tot=l=>l.reduce((a,r)=>({k:a.k+r.k,p:a.p+r.p,g:a.g+r.g,l:a.l+r.l}),{k:0,p:0,g:0,l:0});
const dc=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const ago=s=>{const n=ecart(s,auj());return n<=0?"aujourd'hui":n===1?'hier':`il y a ${n} jours`};
const terrain=()=>false; // plus de séances sprint, haltéro ou cardio dans le programme : ce sont des repos
const cardio=x=>/Course/.test(x.a)?'Cardio on feet':/Natation|Vélo|Rameur/.test(x.a)?'Cardio off feet':x.a;

const memo=new Map(),plan=d=>S.reg['j'+d]||{};
const heure=d=>plan(d).heure||R().heure||'matin';
// Séance avancée : annoncée (av) ou déjà faite un autre jour, elle quitte son jour prévu et compte le jour où elle est faite
const avance=(w,j)=>Object.entries(S.reg).find(([k,v])=>/^j\d{4}-/.test(k)&&k.slice(1)>=auj()&&v?.av?.w===w&&v.av.j===j)?.[0].slice(1);
function progDe(d){if(d<auj()||plan(d).type==='repos')return null;const a=plan(d).av;if(a)return{w:a.w,j:a.j};const z=semD(d),ok=z&&!REPOS(z.j)&&!avance(z.w,z.j)&&!seances().some(s=>s.w===z.w&&s.j===z.j&&!s.brouillon&&s.d<d);if(ok)return z;
  if(d===auj()){const s=seances().find(s=>s.d===d&&s.j!=null&&s.w&&!s.brouillon);if(s)return{w:s.w,j:s.j}}return null}
function planJ(d){const p=progDe(d),c=plan(d),type=c.type||(p?TYJ[p.j]:acts().some(x=>x.d===d&&x.min>=20&&/^Cardio/.test(cardio(x)))?'terrain':'repos'),h=heure(d),e=S.hist.empyria;if(!e)return null;
  const k=JSON.stringify([d,type,h,R().kcal,c.choix||{},c.ad||0]);if(!memo.has(k))memo.set(k,menu(e,d,type,h,R().kcal,c.choix||{},c.ad));const m=memo.get(k),q=type==='repos'?null:p;return{...m,lignes:q?m.lignes:m.lignes.filter(x=>x.s!=='S'),d,p:q,h}}
const regJ=(d,o)=>put('reg','j'+d,{...plan(d),...o});
const mange=(d,s)=>S.repas['p'+d+s];

function contexte(){const n=suivante(),d14=jour(auj(),-14);return JSON.stringify({aujourdhui:auj(),prochaine_seance:{semaine:n.w,jour:JOURS[n.j],contenu:jourDe(n.w,n.j)?.ex?.map(e=>({nom:e.n,series:e.sr,charge:CH(e)?.t||e.ch}))},max:max(),poids:poidsL().slice(-6),seances_14j:seances().filter(s=>s.d>=d14),activites:acts().slice(-4),formes_du_matin:Object.values(S.matin).filter(m=>m.d>=d14).map(m=>({...m,score:forme(m)})),douleurs:douleurs().slice(0,8),tonnage_coros_kg:tonL().slice(-15).map(x=>({d:x.d,kg:Math.round(x.v)})),fatigue:(f=>({niveau:f.n,raisons:f.l.filter(x=>!x.ok).map(x=>x.l+' : '+x.v)}))(fatigue()),montre_coros:{nuits_7j:Object.entries(coros().nuits||{}).filter(([d])=>ecart(d,auj())<7).map(([d,n])=>({d,score:n.s,sommeil_min:n.m,eveil_min:n.e})),vfc_7j:Object.entries(coros().vfc||{}).filter(([d])=>ecart(d,auj())<7).map(([d,v])=>({d,ms:v[0],normale:v[1]+'-'+v[2]})),recuperation:coros().rec,jours_7j:Object.entries(coros().jours||{}).filter(([d])=>ecart(d,auj())<7).map(([d,v])=>({d,fc_repos:v[1],pas:v[2],kcal_actives:v[3],stress_moyen:v[4]}))},repas_du_jour:tot(repasJ(auj())),plan_du_jour:(q=>q&&{type:TYPES[q.type][0],objectif:q.o,repas:q.lignes.filter(x=>x.s!=='S').map(x=>({heure:x.h,repas:NOMP[x.s],kcal:Math.round(x.v[0]),mange:!!mange(auj(),x.s)}))})(planJ(auj())),recettes_empyria_kcal_proteines_par_portion:(S.hist.empyria?.rec||[]).map(x=>{const q=k=>x.ing.reduce((a,i)=>[a[0]+S.hist.empyria.al[i[0]].v[0]*i[2+k]/100,a[1]+S.hist.empyria.al[i[0]].v[1]*i[2+k]/100],[0,0]).map(v=>Math.round(v)).join('/');return x.n+' : petite '+q(0)+', standard '+q(1)+', grande '+q(2)})})}
async function ask(){
  if(!sample)return net('Le coach répond dans Claude : touche « Ouvrir le coach ».',6000);
  if(!U.q.trim())return net('Écris ta question d\'abord.',3000);
  U.occ='ask';U.a='';draw();
  U.occ='';draw()}
async function estime(){
  if(!U.txt.trim())return net('Écris ce que tu as mangé d\'abord.',3000);
  if(!sample){U.repas={n:U.txt.slice(0,60),k:'',p:'',g:'',l:''};draw();return net('Calcul indisponible ici : entre les chiffres toi-même.',6000)}
  U.occ='est';draw();
  try{const r=await sample.json(`Estime les valeurs nutritionnelles de ce repas avec les valeurs moyennes de la table Ciqual. Les féculents (riz, pâtes) sont pesés cuits sauf précision. Réponds uniquement en JSON : {"n":"nom court du repas, 40 caractères max","k":kcal total,"p":protéines g,"g":glucides g,"l":lipides g,"det":"détail par aliment avec la quantité retenue et ses kcal, en une phrase ; signale toute quantité que tu as supposée"}. Repas : ${U.txt}`);
    const n=v=>Math.max(0,Math.round(+v||0));U.repas={n:String(r.n||U.txt).slice(0,60),k:n(r.k),p:n(r.p),g:n(r.g),l:n(r.l),det:String(r.det||'')}}
  catch(e){net('Calcul impossible cette fois. Réessaie ou entre les chiffres toi-même.',5000)}
  U.occ='';draw()}

function gros(o){let b='';(function f(x){if(typeof x==='string'){if(x.length>b.length&&/^[A-Za-z0-9+/=\s_-]+$/.test(x))b=x}else if(x&&typeof x==='object')Object.values(x).forEach(f)})(o);
  if(b.length<1000)(function g(x){if(typeof x==='string'&&x.trim()[0]==='{'){try{const y=gros(JSON.parse(x));if(y.length>b.length)b=y}catch(e){}}else if(x&&typeof x==='object')Object.values(x).forEach(g)})(o);return b}
const lib=()=>window.XLSX?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=ko;document.head.append(s)});
async function sync(){
  if(!mcp)return net('Ton classeur se relit depuis Claude. Ouvre la page depuis Claude, connecté à ton compte.',7000);
  U.occ='sync';draw();
  try{await lib();const r=await mcp.callTool('Google Drive','download_file_content',{fileId:'',exportMimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const b=gros(r).replace(/-/g,'+').replace(/_/g,'/');const h=lireClasseur(XLSX,b);
    if(!h.seances.length||!h.max['Front squat'])throw new Error('vide');
    put('hist','base',h);const d=new Date();put('reg','app',{...R(),sync:d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})});net('Tes données ASC sont à jour.',4000)}
  catch(e){net('Lecture impossible : tes données d\'avant sont gardées. Détail : '+(e?.code||e?.message||'inconnu'),9000)}
  U.occ='';draw()}


let page,garde,draw,redraw;
function estim(base){let b=null;const x=Object.values(S.prog).flatMap(p=>p.jours?Object.values(p.jours).flatMap(j=>j.ex):p.ex||[]).filter(e=>e.base===base);
  Object.values(S.seance).forEach(s=>(s.ex||[]).forEach(e=>{if(!e.kg||!e.reps||e.reps>10)return;const d=x.find(q=>q.n===e.n||q.vars?.some(v=>v[0]===e.n));const V=d?.vars?.find(v=>v[0]===e.n);if(!d||V?.[2]&&V[2]!==base)return;const c=V?.[1]||d.coef||1,v=((d.lest?poids():0)+e.kg)*(e.reps>1?1+e.reps/30:1)/c;if(!b||v>b.v)b={v,d:dateS(s)}}));const m=max()[base]||0;return b&&b.v>m&&b.v<=m*1.2?b:null} // affiché seulement s'il dépasse le max testé


let syncC=false;
async function syncMuscu(){const lu=S.hist.muscu?.s||{},l=(coros().acts||[]).filter(a=>a.a==='Muscu'&&a.id).sort((a,b)=>a.d<b.d?1:-1),av=l.filter(a=>ecart(a.d,auj())<=3),re=l.filter(a=>!lu[a.id]&&!av.includes(a)).slice(0,12),n={};
  for(const a of[...av,...re]){try{const g=corosSeries(await mcp.callTool('COROS','queryActivityLapData',{labelId:a.id,sportType:402}));if(g)n[a.id]=g}catch(e){if(/denied|permission|consent/i.test(e?.code||''))break}}
  if(!Object.keys(n).length||Object.entries(n).every(([k,v])=>JSON.stringify(v)===JSON.stringify(lu[k])))return;
  let c=S.hist.muscu?.s||{};try{const s=await db?.doc('os_hist/muscu').get(),v=s&&(typeof s.data==='function'?s.data():s.data);if(v?.s)c={...v.s,...c}}catch(e){}
  const ok=new Set(l.slice(0,130).map(a=>a.id));put('hist','muscu',{s:Object.fromEntries(Object.entries({...c,...n}).filter(([k])=>ok.has(k)))})}
async function syncCoros(auto){
  if(window.ASCAPP){if(!auto){U.occ='coros';draw()}await ASCAPP.lire(!auto);if(!auto)U.occ='';redraw();return}
  if(!mcp){if(!auto)net('Coros n\'est pas disponible ici. Ouvre la page depuis Claude, connecté à ton compte.',7000);return}
  if(syncC||auto&&!coros().maj)return;syncC=true;if(!auto){U.occ='coros';draw()}
  try{const c0=coros(),n=Math.min(50,Math.max(3,c0.maj?ecart(c0.maj.slice(0,10),auj())+2:50)),j=d=>d.replace(/-/g,''),q=async(t,i)=>corosTexte(await mcp.callTool('COROS',t,i)),d0=j(jour(auj(),-n)),d1=j(auj());
    const nu=corosNuits(await q('querySleepOverview',{startDate:d0,endDate:d1})),vf=corosVfc(await q('querySleepHrv',{days:7})),jo=corosJours(await q('queryDailyHealthData',{startDate:d0,endDate:d1})),ac=corosActs(await q('querySportRecords',{startDate:d0,endDate:d1,limit:60})),rt=await q('queryEvoLab',{section:'recovery'});
    if(!Object.keys(nu).length&&!ac.length)throw new Error('réponse vide');
    const plus=async(t,i,f)=>{try{return f(await q(t,i))}catch(e){return null}},hier=j(jour(auj(),-1)); // détails : une lecture refusée n'empêche pas le reste
    const ph=await plus('querySleepStages',{startDate:j(jour(auj(),-Math.min(6,n))),endDate:d1},corosPhases),f1=await plus('queryHeartRateTimeSeries',{startDate:hier,endDate:hier},corosFc),f2=await plus('queryHeartRateTimeSeries',{startDate:d1,endDate:d1},corosFc),ev=await plus('queryEvoLab',{section:'overview'},corosEvo);
    const garde=(o,k)=>Object.fromEntries(Object.entries(o).sort().slice(-k));
    const ids=new Set(ac.map(a=>a.id)),rec=/Recovery: (\d+)%/.exec(rt);
    let c=coros();try{const s=await db?.doc('os_hist/coros').get(),v=s&&(typeof s.data==='function'?s.data():s.data);if(v?.nuits&&Object.keys(v.nuits).length>=Object.keys(c.nuits||{}).length)c=v}catch(e){}
    if(!c.maj&&!window.confirmeCoros){window.confirmeCoros=1;throw new Error('historique pas encore chargé, réessaie dans quelques secondes')}
    put('hist','coros',{nuits:{...c.nuits,...nu},vfc:{...c.vfc,...vf},jours:{...c.jours,...jo},ph:garde({...c.ph,...ph},14),fc:garde({...c.fc,...(f1?{[f1.d]:f1.v}:{}),...(f2?{[f2.d]:f2.v}:{})},3),evo:ev?.vo2?ev:c.evo||null,acts:[...(c.acts||[]).filter(a=>!ids.has(a.id)),...ac],rec:rec?+rec[1]:c.rec??null,maj:auj()+' '+new Date().toTimeString().slice(0,5)});
    await syncMuscu();if(!auto)net('Ta Coros est à jour.',3500)}
  catch(e){if(!auto)net('Coros n\'a pas répondu : tes dernières données sont gardées. Détail : '+(e?.code||e?.message||'inconnu'),8000)}
  syncC=false;if(!auto)U.occ='';redraw()}
