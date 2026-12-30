const TYPES={jambes:['Jour jambes',140,'Grosses masses musculaires, tonnage plus élevé : plus de glucides, surtout autour de la séance.'],haut:['Jour haut du corps',-60,'Moins de masse musculaire engagée : un peu moins de glucides, protéines identiques.'],terrain:['Jour cardio',0,'Cardio on feet ou off feet : glucides à leur niveau moyen, bien placés avant et après.'],repos:['Jour de repos',-250,'Pas de séance à alimenter : moins de glucides, protéines identiques pour récupérer.']};
const TYJ=['jambes','haut','haut','repos','jambes','haut','repos'];
let PROT=150,LIP=80;
function objectif(base,type){const k=base+TYPES[type][1];return{k,p:PROT,l:LIP,g:Math.round((k-PROT*4-LIP*9)/4)}}
let EXCLUS=[];
const POOL={pdj:['EMP-001','EMP-003','EMP-002','EMP-004'],avant:['EMP-018','EMP-019'],dej:['EMP-007','EMP-006','EMP-015','EMP-009','EMP-005','EMP-017','EMP-008','EMP-020'],din:['EMP-006','EMP-009','EMP-008','EMP-005','EMP-007','EMP-020'],col:['EMP-012','EMP-014','EMP-011','EMP-013'],soir:['EMP-011','EMP-013','EMP-012','EMP-014']};
const NOMP={pdj:'Petit-déjeuner',avant:'Collation avant séance',apres:'Collation après séance',dej:'Déjeuner',col:'Collation',din:'Dîner',soir:'Collation du soir'};
const HEURES={tot:['8 h 30',[['pdj','07:00'],['S','08:30'],['apres','10:00'],['dej','12:30'],['col','16:00'],['din','20:00'],['soir','22:00']]],
 matin:['10 h 30',[['pdj','07:45'],['avant','09:30'],['S','10:30'],['apres','12:00'],['dej','13:00'],['col','16:30'],['din','20:00'],['soir','22:00']]],
 aprem:['16 h 30',[['pdj','07:45'],['col','10:30'],['dej','12:30'],['avant','15:30'],['S','16:30'],['apres','18:00'],['din','20:00'],['soir','22:00']]],
 repos:['',[['pdj','08:00'],['apres','10:30'],['dej','12:30'],['col','16:00'],['din','20:00'],['soir','22:00']]]};
const PART={pdj:.19,avant:.1,apres:.08,dej:.24,col:.13,din:.24,soir:.1};
const AJ=['ALI-046','ALI-013']; // whey et crème de riz de la bibliothèque
const val=(emp,q)=>AJ.reduce((a,c,i)=>a.map((t,j)=>t+(emp.al[c].v[j]||0)*q[i]/100),[0,0,0,0]);
function totRec(emp,c,k){const x=emp.rec.find(r=>r.c===c);return x.ing.reduce((a,i)=>a.map((t,j)=>t+(emp.al[i[0]].v[j]||0)*i[2+k]/100),[0,0,0,0,0])}
function menu(emp,date,type,heure,base,choix={},ad){ // ad : adaptation du jour, g = glucides en plus, a = glucides regroupés autour de la séance
  const o=objectif(base,type),av=ad?.g?menu(emp,date,type,heure,base,choix):null,vise=av?{k:av.tot[0]+ad.g*4,p:av.tot[1],g:av.tot[2]+ad.g,l:av.tot[3]}:o;if(av){o.g+=ad.g;o.k+=ad.g*4}
  const jn=Math.round(Date.parse(date+'T12:00Z')/864e5),pr=[];
  const pris=new Set(Object.values(choix).map(x=>x.c).filter(Boolean));
  const pick=(s,m,dec)=>{const L=POOL[s];let i=((jn*m+dec)%L.length+L.length)%L.length,n=0;while(n++<L.length&&(EXCLUS.includes(L[i])||pris.has(L[i])))i=(i+1)%L.length;pris.add(L[i]);return L[i]};
  const M={pdj:[1,0],avant:[1,1],dej:[3,0],din:[3,2],col:[1,0],soir:[1,3]};
  for(const[s,h]of HEURES[type==='repos'?'repos':heure][1]){const x=choix[s]||{};
    pr.push(s==='S'?{s,h}:x.saute?{s,h,saute:true,v:[0,0,0,0]}:x.maison?{s,h,maison:true,v:x.v||[o.k,o.p,o.g,o.l].map(v=>Math.round(v*PART[s])),est:!x.v}:s==='apres'?{s,h,aj:true,f:x.w!=null?[x.w,x.r]:null}:{s,h,c:x.c||pick(s,...M[s]),kf:x.k})}
  const iS=pr.findIndex(q=>q.s==='S'),pres=q=>{const i=pr.indexOf(q);return iS>=0&&i>=iS-1&&i<=iS+2},proche=ad?.a&&iS>=0,fg=proche?pr.filter(q=>q.v&&pres(q)).reduce((a,q)=>a+q.v[2],0):0;
  const lib=pr.filter(q=>q.c),T=lib.map(q=>[0,1,2].map(k=>totRec(emp,q.c,k))),ap=pr.find(q=>q.aj),fixe=pr.filter(q=>q.v).reduce((a,q)=>a.map((t,j)=>t+q.v[j]),[0,0,0,0]);
  const A=(ap?ap.f?[ap.f]:av?[0,30,45].flatMap(w=>Array.from({length:16},(_,i)=>[w,i*10])):[[0,0],[30,0],[45,0],[30,40],[30,60],[45,60],[45,80],[45,100]]:[[0,0]]).map(q=>[q,val(emp,q)]);let best=null;
  const fin=(t,ks)=>{for(const[q,a]of A){const k=t[0]+a[0],p=t[1]+a[1],g=t[2]+a[2],l=t[3]+a[3],e=Math.abs(k-vise.k)/vise.k*12+Math.abs(g-vise.g)/vise.g*(av?20:3)+Math.abs(p-vise.p)/vise.p*(p<vise.p?5:2)+Math.abs(l-vise.l)/vise.l*1.5+(av?ks.filter((x,i)=>x!==(av.lignes.find(q=>q.s===lib[i].s)?.k??-1)).length*.08:0)-(proche?(fg+a[2]+ks.reduce((x,kk,i)=>x+(kk>=0&&pres(lib[i])?T[i][kk][2]:0),0))/(g||1)*2:0);if(!best||e<best.e)best={e,ks,q,a}}};
  const go=(i,t,ks)=>{if(i===lib.length)return fin(t,ks);const q=lib[i],op=q.kf!=null?[q.kf]:q.s==='soir'?[-1,0,1,2]:[0,1,2];for(const k of op)go(i+1,k<0?t:t.map((v,j)=>v+T[i][k][j]),[...ks,k])};
  go(0,fixe,[]);lib.forEach((q,i)=>{q.k=best.ks[i];if(q.k>=0)q.v=T[i][q.k].slice(0,4)});if(ap){ap.w=best.q[0];ap.r=best.q[1];ap.v=best.a}
  const out=pr.filter(q=>q.k!==-1&&!(q.aj&&!q.w&&!q.r));
  return{o,type,lignes:out,tot:out.filter(q=>q.v).reduce((a,q)=>a.map((t,j)=>t+q.v[j]),[0,0,0,0])}}
function courses(menus,emp){const o={},p=(c,g)=>{if(g&&c!=='ALI-015')o[c]=(o[c]||0)+g};menus.forEach(m=>m.lignes.forEach(q=>{if(q.aj){p(AJ[0],q.w);p(AJ[1],q.r)}else if(q.c)emp.rec.find(r=>r.c===q.c).ing.forEach(i=>p(i[0],i[2+q.k]))}));return o}
if(typeof module!=='undefined')module.exports={objectif,menu,courses,TYPES,POOL,HEURES,totRec};
