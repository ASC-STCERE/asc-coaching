const JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const r25=x=>Math.round(x/2.5+1e-9)*2.5;
function charge(e,max,poids,nom){
  if(e.traineau)return{t:fr(r25(poids*e.traineau))+' kg',k:[r25(poids*e.traineau)],info:e.traineau*100+' % de ton poids'};
  if(!e.base||!e.pct)return null;
  const v=e.vars&&e.vars.find(v=>v[0]===nom),co=v?v[1]:e.coef||1,b=v&&v[2]||e.base,m=max[b];
  if(!m)return null;
  const mv=m*co;
  const k=e.pct.map(p=>e.lest?Math.max(0,r25(mv*p-poids)):r25(mv*p));
  const pc=e.pct.map(p=>fr(p*100)).join('-')+' %';
  return{t:(e.lest?'lest ':'')+[...new Set(k)].map(v=>fr(v)).join('–')+' kg',k,mv,info:e.lest?`${pc} de ${fr(mv)} kg (corps + lest)`:`${pc} de ${fr(mv)} kg`+(co<1?`, soit ${fr(co*100)} % de ton max ${b.toLowerCase()}`:'')};
}
function fr(x,d=1){return Number(x).toLocaleString('fr-FR',{maximumFractionDigits:d})}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function jour(s,n){const a=s.split('-').map(Number);return iso(new Date(a[0],a[1]-1,a[2]+n,12))}
function ecart(a,b){return Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/864e5)}
function lundi(s){const a=s.split('-').map(Number),d=new Date(a[0],a[1]-1,a[2],12);return jour(s,-((d.getDay()+6)%7))}
function muscles(n){
  if(typeof IDX!=='undefined'&&IDX[n])return FAM[IDX[n][0]].m;
  n=n.toLowerCase();
  if(/extension triceps/.test(n))return['Triceps'];if(/extension lombaire/.test(n))return['Lombaires','Fessiers','Ischios'];if(/écarté/.test(n))return['Pectoraux'];if(/oiseau/.test(n))return['Épaules','Dos'];if(/élévation/.test(n))return['Épaules'];if(/adduction/.test(n))return['Adducteurs'];if(/dips/.test(n))return['Pectoraux','Triceps'];if(/presse/.test(n))return['Quadriceps','Fessiers'];if(/développé haltère/.test(n))return['Épaules','Triceps'];if(/sit-up/.test(n))return['Abdos'];
  if(/nordic|leg curl|hamstring/.test(n))return['Ischios'];
  if(/curl/.test(n))return['Biceps'];
  if(/deadlift|soulevé|rdl|stiff|rack pull/.test(n))return['Ischios','Fessiers','Lombaires'];
  if(/squat|step up|lunge|fente/.test(n))return['Quadriceps','Fessiers'];
  if(/ohp|militaire|z-press|btn|push press/.test(n))return['Épaules','Triceps'];
  if(/french|triceps/.test(n))return['Triceps'];
  if(/bench|pin press|board press|floor press|larson|incline|couché/.test(n))return['Pectoraux','Triceps','Épaules'];
  if(/chin|traction/.test(n))return['Dos','Biceps'];
  if(/row|tirage|pulldown/.test(n))return['Dos','Trapèzes','Biceps'];
  if(/oblique|sit up|crunch/.test(n))return['Abdos'];
  if(/clean|jerk/.test(n))return['Trapèzes','Quadriceps','Fessiers'];
  return[];
}
function lireClasseur(X,b64){
  const wb=X.read(b64,{type:'base64'});
  const D=v=>{if(typeof v==='number'){const p=X.SSF.parse_date_code(v);return p.y+'-'+String(p.m).padStart(2,'0')+'-'+String(p.d).padStart(2,'0')}return String(v||'').slice(0,10)};
  const T=n=>wb.Sheets[n]?X.utils.sheet_to_json(wb.Sheets[n],{defval:null}).filter(r=>r.Code===''):[];
  const N=v=>v===null||v===''||isNaN(+v)?null:+(+v).toFixed(2),J=v=>{try{return JSON.parse(v)}catch(e){return[]}};
  const sp=T('Suivi perso').filter(r=>r.Moment==='Après musculation'),rp=T('Reponses');
  const o={};
  o.seances=rp.filter(r=>r.Moment==='Après musculation').map(r=>{
    const p=sp.find(q=>Math.abs(q.Horodatage-r.Horodatage)<2/1440);
    return{d:D(r.Date),ty:r['Type séance'],ok:r['Séance réalisée'],rpe:N(r.RPE),min:N(r['Durée (min)']),ua:N(r['Charge (UA)']),fn:N(r['Fatigue nerveuse']),fm:N(r['Fatigue musculaire']),sf:N(r['Sensation de force']),w:p?N(p.Semaine):1,j:p?N(p.Jour):null,ex:p?J(p['Exercices principaux']).map(e=>({n:e.fait,r:e.rpe,f:e.ressenti||null})):[],why:r.Raison||null,c:r.Commentaire||null}});
  o.activites=T('Activités perso').map(r=>({d:D(r.Date),a:r['Activité'],m:N(r['Distance (m)']),min:N(r['Durée (min)']),al:r.Allure,fc:N(r['FC moyenne']),fx:N(r['FC max']),z:[1,2,3,4,5].map(i=>N(r[`Z${i} (min)`])),rpe:N(r['Ressenti (RPE)'])}));
  o.matins=T('Matin perso').map(r=>({d:D(r.Date),som:N(r['Score sommeil']),vfc:N(r['VFC (ms)']),fc:N(r['FC moy.']),ev:N(r['Réveillé (min)']),ind:N(r['Indice de forme']),rep:[['Qualité de nuit',r['Qualité de nuit']],['Énergie',r['Énergie']],['Humeur',r['Humeur']],['Envie',r['Envie']],['Stress',r['Stress']],['Appétit',r['Appétit']]].map(([k,v])=>[k,N(v)]).filter(x=>x[1]!=null)}));
  o.poids=rp.filter(r=>r.Moment==='Pesée du matin'&&N(r['Poids (kg)'])).map(r=>({d:D(r.Date),kg:N(r['Poids (kg)'])}));
  o.douleurs=T('Douleurs').map(r=>({d:D(r.Date),z:r.Zone,c:r['Côté']||null,i:N(r['Intensité'])}));
  o.max={};o.maxh={};T('Tests').sort((a,b)=>a.Horodatage-b.Horodatage).forEach(r=>{o.max[r.Test]={v:N(r.Valeur),d:D(r.Date)};(o.maxh[r.Test]=o.maxh[r.Test]||[]).push({v:N(r.Valeur),d:D(r.Date)})});
  o.terrain=T('Terrain perso').filter(r=>r['Séance réalisée']!=='Non').length;
  return o;
}
const duree=t=>{const m=/(?:(\d+)h)?\s*(?:(\d+)\s*min)?/.exec((t||'').trim());return m?(+m[1]||0)*60+(+m[2]||0):null};
function corosTexte(r){let b='';(function f(x){if(typeof x==='string'){if(x.length>b.length)b=x}else if(x&&typeof x==='object')Object.values(x).forEach(f)})(r);if(b[0]==='"')try{b=JSON.parse(b)}catch(e){}return b}
function corosNuits(t){const o={};t.split(/\n(?=\d{4}-\d\d-\d\d\n)/).forEach(b=>{const d=/^(\d{4}-\d\d-\d\d)\n/.exec(b),q=re=>(re.exec(b)||[])[1],sc=+q(/Sleep Score: (\d+)/);if(!d||!sc)return;
  o[d[1]]={s:sc,m:duree(q(/Daily Sleep: ([\dhmin ]+)/)),p:+q(/Deep Sleep Ratio: (\d+)/)||0,l:+q(/Light Sleep Ratio: (\d+)/)||0,r:+q(/REM Ratio: (\d+)/)||0,e:duree(q(/Awake Time: ([\dhmin ]+)/)),c:q(/Main Sleep Window: \S+ (\d\d:\d\d)/),v:q(/Main Sleep Window: .* - \S+ (\d\d:\d\d)/),si:duree(q(/Naps Total \(asleep\): ([\dhmin ]+)/)),n:+q(/Awake Count[^:]*: (\d+)/)||0}});return o}
function corosVfc(t){const o={},re=/(\d{4}-\d\d-\d\d):\s+HRV Avg: (\d+) ms[^\n]*\s+Normal Range: (\d+) - (\d+)/g;let m;while(m=re.exec(t.split('Sleep HRV Time Series')[0]))o[m[1]]=[+m[2],+m[3],+m[4]];return o}
function corosJours(t){const o={};t.split(/\n(?=--- \d{8} ---)/).forEach(b=>{const d=/^--- (\d{4})(\d\d)(\d\d) ---/.exec(b);if(!d)return;const q=re=>+((re.exec(b)||[])[1]||'').replace(/,/g,'')||null;o[`${d[1]}-${d[2]}-${d[3]}`]=[q(/Sleep HR: Avg (\d+)/),q(/Test RHR: (\d+)/),q(/Steps: ([\d,]+)/),q(/Calories: ([\d,]+)/),q(/Average Stress: (\d+)/),q(/\nHeart Rate: Avg (\d+)/),q(/\nHeart Rate: Avg \d+ bpm \| Min (\d+)/),q(/\nHeart Rate: .*Max (\d+)/),q(/Sleep HR: .*Min (\d+)/)]});return o}
function corosPhases(t){const o={},K={awake:'A',light:'L',deep:'P',rem:'R'};t.split(/(?=Sleep stages, wake-up day )/).forEach(b=>{const d=/^Sleep stages, wake-up day (\d{4}-\d\d-\d\d)/.exec(b),m=/Main sleep \S+ (\d\d):(\d\d):\d\d[^\n]*\n((?:  .*\n?)*)/.exec(b);if(!d||!m)return;
  const l=[];for(const x of m[3].matchAll(/(\d\d):(\d\d):(\d\d)–(\d\d):(\d\d):(\d\d) (\w+)/g)){let n=(+x[4]*60+ +x[5]+x[6]/60)-(+x[1]*60+ +x[2]+x[3]/60);if(n<0)n+=1440;if(n<=0)continue;const k=K[x[7]]||'?';l.length&&l.at(-1)[0]===k?l.at(-1)[1]+=n:l.push([k,n])}
  if(l.length)o[d[1]]={c:+m[1]*60+ +m[2],l:l.map(x=>[x[0],Math.round(x[1])])}});return o}
function corosFc(t){const d=/^Heart rate (\d{4}-\d\d-\d\d)/.exec(t);if(!d)return null;const v=Array(144).fill(null),a=Array.from({length:144},()=>[]);for(const m of t.matchAll(/^(\d\d):00 (.*)$/gm))m[2].trim().split(/\s+/).forEach((x,i)=>x.split('/').forEach(y=>{const n=parseInt(y);if(n>25&&i<60)a[+m[1]*6+Math.floor(i/10)].push(n)}));a.forEach((x,i)=>{if(x.length)v[i]=Math.round(x.reduce((p,q)=>p+q,0)/x.length)});return{d:d[1],v}}
function corosEvo(t){const q=re=>(re.exec(t)||[])[1]||null;return{vo2:+q(/VO2max: (\d+)/)||null,niv:+q(/Running Level: (\d+)/)||null,seuil:q(/Threshold Pace: ([\d:]+)/),k5:q(/5 km Prediction: ([\d:]+)/),k10:q(/10 km Prediction: ([\d:]+)/),semi:q(/Half Marathon Prediction: ([\d:]+)/)}}
function corosActs(t){const N=n=>/Strength/.test(n)?'Muscu':/Run/.test(n)?'Course':/Swim/.test(n)?'Natation':/Bike|Cycl|Ride/.test(n)?'Vélo':/Walk|Hike/.test(n)?'Marche':/Row/.test(n)?'Rameur':n;
  return t.split(/\n(?=\d+\. )/).map(b=>{const h=/^\d+\. (.+?) — (\d{4}-\d\d-\d\d)/.exec(b);if(!h)return;const q=re=>(re.exec(b)||[])[1],u=(q(/Duration: ([\d:]+)/)||'0').split(':').reduce((a,x)=>a*60+ +x,0),k=/Distance: ([\d.]+) (km|m)/.exec(b),a=N(h[1]);
    return{id:q(/LabelId: (\d+)/),d:h[2],a,min:+(u/60).toFixed(1),m:k?Math.round(k[1]*(k[2]==='km'?1000:1)):null,fc:+q(/Avg HR: (\d+)/)||null,sets:+q(/Sets: (\d+)/)||null,al:q(/Average Pace: ([\d:]+)/)?q(/Average Pace: ([\d:]+)/)+(a==='Natation'?' /100 m':' /km'):null}}).filter(Boolean)}
function fusion(ret,mus){
  const libre=[...mus].sort((a,b)=>a.d<b.d?-1:1).map(x=>({...x})),par={};ret.forEach(s=>(par[s.d]=par[s.d]||[]).push(s));const out=[];
  Object.keys(par).sort().forEach(d=>{const g=par[d].sort((a,b)=>((a.w||0)*7+(a.j??0))-((b.w||0)*7+(b.j??0))),c=libre.filter(x=>!x.pris&&x.d<=d&&ecart(x.d,d)<=3).slice(-g.length),dec=g.length-c.length;
    g.forEach((s,i)=>{const m=!s.remplace&&!s.terrain&&c[i-dec];if(m){m.pris=1;const min=s.min||m.min;out.push({...s,cid:m.id,d:m.d,min,ua:s.rpe&&min?s.rpe*min:null,fc:m.fc,sets:m.sets})}else out.push(s)})});
  libre.filter(x=>!x.pris).forEach(m=>out.push({cid:m.id,d:m.d,ty:'Muscu',montre:true,j:null,w:null,ex:[],min:m.min,fc:m.fc,sets:m.sets,ua:null,rpe:null}));
  return out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:((a.w||0)*7+(a.j||0))-((b.w||0)*7+(b.j||0)))}
const GRP={Pectoraux:'Pectoraux','Épaules':'Épaules',Triceps:'Bras',Biceps:'Bras',Dos:'Dos','Trapèzes':'Dos',Quadriceps:'Jambes',Ischios:'Jambes',Fessiers:'Jambes',Lombaires:'Dos',Abdos:'Abdos'};
const grp=n=>GRP[muscles(n)[0]]||(/chest/i.test(n)?'Pectoraux':/shoulder/i.test(n)?'Épaules':/arm/i.test(n)?'Bras':/back/i.test(n)?'Dos':/leg|hip|glute/i.test(n)?'Jambes':/core|abs|abdom|waist/i.test(n)?'Abdos':n?'Autre':'Sans groupe');
function corosSeries(r){let L=null;(function f(x){if(L)return;if(typeof x==='string'){if(/^\s*[{["]/.test(x)&&x.includes('exerciseNameKey'))try{f(JSON.parse(x))}catch(e){}}else if(x&&typeof x==='object'){if(Array.isArray(x.lapGroups)){L=x.lapGroups.flatMap(g=>g.laps||[]);return}Object.values(x).forEach(f)}})(r);
  if(!L)return null;const o=new Map();L.filter(l=>l.mode===14&&l.reps>0).forEach(l=>{const k=l.exerciseIndex;if(!o.has(k))o.set(k,[grp(l.exerciseNameKey||''),[]]);o.get(k)[1].push([+l.weight||0,l.reps,Math.round(l.time||0)])});return[...o.values()]}
const cumul=s=>s[1]>=25; // répétitions de plusieurs séries saisies en une fois
function serTxt(l){const o=[];l.forEach(([k,r])=>{const d=o.at(-1);if(d&&d[0]===k&&d[1]===r)d[2]++;else o.push([k,r,1])});return o.map(([k,r,n])=>`${n>1?`${n} × ${r}`:cumul([k,r])?`${r} reps en tout`:`1 × ${r}`}${k?` à ${fr(k)} kg`:''}`).join(', ')}
if(typeof module!=='undefined')module.exports={charge,r25,fr,lireClasseur,lundi,jour,ecart,muscles,corosTexte,corosNuits,corosVfc,corosJours,corosActs,corosPhases,corosFc,corosEvo,fusion,corosSeries,serTxt,grp};
