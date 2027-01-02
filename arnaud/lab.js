// My Lab : mesures à partir d'une vidéo au ralenti. La vidéo est lue sur le téléphone et n'est jamais envoyée.
window.LABO=(()=>{
const G=9.81;let X=null,el=null,Z=null,AUTO=null;
// Focales équivalentes 24x36 relevées sur les fiches techniques ; null = à vérifier par l'étalonnage
const TEL={
 s26u:{n:'Samsung Galaxy S26 Ultra',f:23,g:13,m:/SM-S948/},
 i17p:{n:'iPhone 17 Pro / Pro Max',f:24,g:13},
 i17:{n:'iPhone 17',f:26,g:13},
 autre:{n:'Autre téléphone',f:26,g:13}};
const TST={
 cmj:{n:'Saut vertical',s:'Temps de vol, hauteur',ic:'<path d="M12 21V4M6 10l6-6 6 6M4 21h16"/>',
  cons:['Ralenti <b>240 images/s</b>, zoom 1x','Téléphone posé au ras du sol, calé, à <b>1,5 m</b>, de face','Les deux pieds et un peu d’espace au-dessus bien visibles','Atterris jambes tendues, sur la pointe, comme au décollage'],
  pas:['Décollage : 1re image où plus rien ne touche le sol','Atterrissage : 1re image où un pied retouche le sol']},
 drop:{n:'Drop jump',s:'Temps de contact, réactivité',ic:'<path d="M3 5h6v6M9 11l3 9 4-13M13 9l3-3 3 3"/>',
  cons:['Ralenti <b>240 images/s</b>, zoom 1x','Téléphone au ras du sol, calé, à <b>1,5 m</b> de la zone d’appui','Laisse-toi tomber de la box, sans sauter','Contact le plus court possible, puis saute au maximum'],
  pas:['Contact : 1re image où un pied touche le sol','Décollage : 1re image où plus rien ne touche le sol','Atterrissage : 1re image où un pied retouche le sol']},
 sprint:{n:'Sprint',s:'Temps de passage, vitesse',ic:'<path d="M3 18h18M5 18V7M12 18V7M19 18V7M5 7l4 2-4 2M12 7l4 2-4 2"/>'},
 vbt:{n:'Vitesse de barre',s:'Chaque répétition, en test',ic:'<path d="M2 12h20M6.500 6v12M17.500 6v12"/>',
  cons:['Ralenti <b>240 ou 120 images/s</b>, zoom 1x','Téléphone calé à <b>3 m</b>, face au bout de la barre','Objectif à mi-hauteur du trajet de la barre','Le disque reste visible en entier, rien ne passe devant']},
 cal:{n:'Étalonnage',s:'',cons:['Affiche un <b>chronomètre</b> avec les centièmes sur un autre écran','Lance-le, puis filme-le au ralenti pendant <b>5 secondes</b>','Utilise le même réglage que pour tes tests'],
  pas:['Une image au début, où tu lis bien le chrono','Une image à la fin, où tu lis bien le chrono']}};
const VAR={bras:'Bras libres',hanches:'Mains aux hanches',sj:'Squat jump'};
const lab=()=>X.lab()||{},tel=()=>TEL[lab().tel]?lab().tel:AUTO,fn=(v,d=1)=>v.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const maj=o=>X.put('reg','lab',{...lab(),...o});
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null};

/* ---------- Calculs ---------- */
const hauteur=t=>G*t*t/8*100;                       // cm, temps de vol en s
const errH=(t,i)=>G*t/4*i*100;                      // cm pour une image d'erreur
const portes=d=>[5,10,15,20,30,40].filter(x=>x<=d);
const demi=f=>17.31/f;                              // demi-largeur de champ / distance (capteur 4:3, vidéo en largeur)
const recul=(d,f)=>Math.ceil((d+2)/(2*demi(f)*.85)*2)/2; // 1 m de marge de chaque côté, 15 % perdus par la stabilisation
const plot=(x,d,D)=>d/2+(x-d/2)*(D-1)/D;            // plots 1 m devant le couloir : correction de parallaxe
function modele(t,x){                               // x(t)=Vm(t+τe^(-t/τ)-τ)
  let b=null;for(let u=.3;u<=2.5;u+=.005){let a=0,c=0;t.forEach((s,i)=>{const q=s+u*Math.exp(-s/u)-u;a+=q*x[i];c+=q*q});const V=a/c;let e=0;t.forEach((s,i)=>{const q=s+u*Math.exp(-s/u)-u;e+=(V*q-x[i])**2});if(!b||e<b.e)b={e,V,u}}return b}
function reps(y,t,mini=15){                         // y en cm vers le haut, t en s
  const n=y.length,S=y.map((_,i)=>{let s=0,w=0;for(let k=-3;k<=3;k++){const j=i+k;if(j<0||j>=n)continue;const g=Math.exp(-k*k/4);s+=y[j]*g;w+=g}return s/w}),
    V=S.map((_,i)=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);return(S[b]-S[a])/(t[b]-t[a])/100}),out=[];
  let lo=0,hi=0,dir=0;const clos=(a,b)=>{if(S[b]-S[a]<mini)return;let i=a,j=b;
      for(let k=a;k<b;k++)if(S[k]-S[a]<.3)i=k;for(let k=b;k>a;k--)if(S[b]-S[k]<.3)j=k;
      if(t[j]-t[i]<.1)return;out.push({v:(S[j]-S[i])/100/(t[j]-t[i]),p:Math.max(...V.slice(i,j+1)),a:S[b]-S[a],d:t[j]-t[i],i,j})};
  for(let i=1;i<n;i++){
    if(dir<=0){if(S[i]<S[lo])lo=i;if(S[i]-S[lo]>=Math.min(8,mini)){dir=1;hi=i}}
    if(dir>0){if(S[i]>S[hi])hi=i;if(S[hi]-S[i]>=Math.min(8,mini)){clos(lo,hi);dir=-1;lo=i}}}
  if(dir>0)clos(lo,hi);return{r:out,S,V}}

/* ---------- Lecture du fichier : vraie date de chaque image ---------- */
async function lireMp4(f){
  const V=async(a,n)=>new DataView(await f.slice(a,a+n).arrayBuffer()),ty=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
  let p=0,M=null;while(p+8<=f.size){const h=await V(p,16);let n=h.getUint32(0),k=ty(h,4);if(n===1&&h.byteLength>=16)n=Number(h.getBigUint64(8));if(n===0)n=f.size-p;if(n<8)break;if(k==='moov'){if(n>8e7)return null;M=await V(p,n);break}p+=n}
  if(!M)return null;
  const box=(a,b)=>{const o=[];while(a+8<=b){let n=M.getUint32(a),h=8;if(n===1){n=Number(M.getBigUint64(a+8));h=16}if(n===0)n=b-a;if(n<h||a+n>b)break;o.push({k:ty(M,a+4),a:a+h,b:a+n});a+=n}return o},un=(l,k)=>l.find(x=>x.k===k);
  const R=box(M.getUint32(0)===1?16:8,M.byteLength);let cap=null;
  const mvhd=un(R,'mvhd'),mts=mvhd?M.getUint32(mvhd.a+(M.getUint8(mvhd.a)?20:12)):1000;
  const me=un(R,'meta');if(me)try{let a=me.a;if(ty(M,a+4)!=='hdlr')a+=4;const B=box(a,me.b),K=un(B,'keys'),I=un(B,'ilst');if(K&&I){const n=M.getUint32(K.a+4),ks=[];let q=K.a+8;for(let i=0;i<n;i++){const l=M.getUint32(q);let s='';for(let j=8;j<l;j++)s+=String.fromCharCode(M.getUint8(q+j));ks.push(s);q+=l}
    for(let q=I.a;q+8<I.b;){const l=M.getUint32(q),i=M.getUint32(q+4);if(l<8)break;if(ks[i-1]==='com.android.capture.fps'){const d=box(q+8,q+l)[0],t=M.getUint32(d.a);cap=t===23?M.getFloat32(d.a+8):t===24?M.getFloat64(d.a+8):t===1?parseFloat(new TextDecoder().decode(new Uint8Array(M.buffer,M.byteOffset+d.a+8,d.b-d.a-8))):null}q+=l}}}catch(e){}
  for(const tr of R.filter(x=>x.k==='trak')){const T=box(tr.a,tr.b),md=un(T,'mdia');if(!md)continue;const D=box(md.a,md.b),hd=un(D,'hdlr');if(!hd||ty(M,hd.a+8)!=='vide')continue;
    const mh=un(D,'mdhd'),ts=M.getUint32(mh.a+(M.getUint8(mh.a)?20:12)),st=box(un(box(un(D,'minf').a,un(D,'minf').b),'stbl').a,un(box(un(D,'minf').a,un(D,'minf').b),'stbl').b);
    const S=un(st,'stts'),C=un(st,'ctts'),dts=[];let d=0,o=S.a+8;for(let i=0,n=M.getUint32(S.a+4);i<n;i++,o+=8){const c=M.getUint32(o),q=M.getUint32(o+4);if(dts.length+c>2e5)return null;for(let j=0;j<c;j++){dts.push(d);d+=q}}
    if(!dts.length)return null;let pts=dts;if(C){pts=[];o=C.a+8;for(let i=0,n=M.getUint32(C.a+4);i<n;i++,o+=8){const c=M.getUint32(o),q=M.getInt32(o+4);for(let j=0;j<c&&pts.length<dts.length;j++)pts.push(dts[pts.length]+q)}}
    let off=0;const ed=un(T,'edts');if(ed){const e=un(box(ed.a,ed.b),'elst');if(e&&M.getUint32(e.a+4)){const v=M.getUint8(e.a),n=M.getUint32(e.a+4),w=v?20:12;let vide=0;for(let i=0;i<n;i++){const q=e.a+8+i*w,du=v?Number(M.getBigUint64(q)):M.getUint32(q),mt=v?Number(M.getBigInt64(q+8)):M.getInt32(q+4);if(mt<0)vide+=du/mts*ts;else{off=mt-vide;break}}}}
    pts=pts.map(x=>(x-off)/ts).sort((a,b)=>a-b).filter(x=>x>-1e-6);return{pts,cap}}
  return null}
function cadence(p){const n=p.length,e=[];for(let i=1;i<n;i++)e.push(p[i]-p[i-1]);e.sort((a,b)=>a-b);return{f:(n-1)/(p[n-1]-p[0]),irr:n>20&&e[Math.floor(n*.9)]/e[Math.floor(n*.1)]>1.9}}

/* ---------- Accueil ---------- */
const rel=l=>l.k==='cmj'?`${fn(l.h)} cm`:l.k==='drop'?`RSI ${fn(l.rsi,2)}`:l.k==='sprint'?`${fn(l.t.at(-1),2)} s`:`${fn(Math.max(...l.r.map(x=>x[0])),2)} m/s`;
const det=l=>l.k==='cmj'?`${VAR[l.v]}, vol ${fn(l.tv*1000,0)} ms`:l.k==='drop'?`contact ${fn(l.tc*1000,0)} ms, ${fn(l.h)} cm`:l.k==='sprint'?`${l.lance?'lancé':l.cell?'comme aux cellules':'au 1er mouvement'}, ${fn(l.vm*3.6)} km/h`:`${X.E(l.n)}${l.kg?', '+fn(l.kg,l.kg%1?1:0)+' kg':''}, ${l.r.length} rep${l.r.length>1?'s':''}`;
const nom=l=>l.k==='sprint'?`Sprint ${l.x.at(-1)} m`:TST[l.k].n;
function page(){
  const L=lab(),t=tel(),c=L.cal?.[t],l=[...(L.l||[])].reverse();
  const carte=k=>`<button class="c fam1" data-a="lab" data-v="${k}"><span class="row" style="gap:14px"><svg class="ig" style="width:28px;height:28px" viewBox="0 0 24 24">${TST[k].ic}</svg><span><b>${TST[k].n}</b><br><span class="m">${TST[k].s}</span></span></span>${X.go}</button>`;
  return X.entete('My Lab','Ton téléphone mesure, à partir d’une vidéo au ralenti')+
   `<div class="g pfg">${X.C('s6','Ton téléphone','',`<label class="sel2"><select data-lab="tel" aria-label="Ton téléphone"><option value="">Choisis ton modèle</option>${Object.entries(TEL).map(([k,x])=>`<option value="${k}"${k===t?' selected':''}>${x.n}</option>`).join('')}</select></label>${t?c?`<div class="li"><span><b>Étalonné</b><br><span class="m">${fn(c.cap,0)} images/s, le ${X.dc(c.d)}</span></span>${X.bt('lab','Refaire','cal')}</div>`:`<p class="av2">Fais l’étalonnage une fois : il vérifie que ton ralenti donne le bon temps.</p>${X.bt('lab','Étalonner mon téléphone','cal','cr gb')}`:'<p class="m">Le modèle règle la distance à laquelle poser le téléphone.</p>'}`)}</div>
   <div style="display:grid;gap:12px">${['cmj','drop','sprint','vbt'].map(carte).join('')}</div>
   ${l.length?`<div class="g pfg">${X.C('s12','Tes mesures',l.length+(l.length>1?' mesures':' mesure'),l.slice(0,12).map(x=>`<div class="li"><span><b>${nom(x)}</b><br><span class="m">${X.dc(x.d)}, ${det(x)}</span></span><span class="row"><b class="jo" style="font-size:19px;white-space:nowrap">${rel(x)}</b>${X.bt('labx','Retirer',x.id)}</span></div>`).join(''))}</div>`:''}`}

/* ---------- Barèmes : uniquement des valeurs publiées, moyenne du groupe ---------- */
const PO=['Pilier','Talonneur','2e ligne','3e ligne','Demi','Centre','Ailier','Arrière'],AV=p=>p<4;
const SR='Pro, Super Rugby',UI='France U20, sélectionnés',UN='Pôles France U20';
// [avants, trois-quarts]
const MOY={'10 m':{[SR]:[1.78,1.66],[UI]:[1.73,1.65],[UN]:[1.75,1.70]},'20 m':{[SR]:[3.11,2.88]},'50 m':{[UI]:[6.64,6.23],[UN]:[6.71,6.38]},
 'CMJ':{[UI]:[39.3,43.5],[UN]:[37.0,41.4]},'Broad jump':{[SR]:[252,269]},'Yo-Yo IR1':{[SR]:[1517,2238]},
 'Développé couché':{[SR]:[146,135]},'Traction (poids de corps + charge)':{[SR]:[155,144]}};
const NOTE={'10 m':'Chrono aux cellules. Départ 50 cm derrière la ligne pour les U20, 30 cm pour le Super Rugby.','50 m':'Chrono aux cellules, départ 50 cm derrière la ligne.','20 m':'Chrono aux cellules, départ 30 cm derrière la ligne.','CMJ':'Mesuré au temps de vol, comme ici. L’étude ne précise pas la position des bras.','Broad jump':'Bras libres, mesure au talon le plus en arrière.','Traction (poids de corps + charge)':'Prise supination dans l’étude.'};
const XV=[1.70,1.65,1.68,1.60,1.58,1.54,1.54,1.54]; // 10 m, XV de France : temps du 20/20, puis un point par centième
const BR=[[305,315,322,329,335,341,347,354,365],[305,315,322,329,335,341,347,354,365],[295,301,306,310,313,317,321,325,332],[283,291,296,301,306,310,315,321,329],[271,276,279,283,285,288,292,295,300],[284,291,296,300,304,308,312,317,324],[278,286,291,296,301,305,310,315,323],[278,286,291,296,301,305,310,315,323]]; // Bronco, déciles Super Rugby
const TN=['10 m','20 m','50 m','CMJ','Broad jump','Bronco','Yo-Yo IR1','Développé couché','Traction (poids de corps + charge)'];
const moins=t=>/ m$/.test(t)||t==='Bronco';
function lignesN(t,p){const o=[];if(t==='10 m')o.push(['XV de France, 20/20',XV[p]],['XV de France, 10/20',XV[p]+.1]);if(t==='Bronco')o.push(['Top 10 % des pros',BR[p][0]],['Top 30 % des pros',BR[p][2]],['Moyenne des pros',BR[p][4]],['Top 80 % des pros',BR[p][7]]);
  for(const[k,v]of Object.entries(MOY[t]||{}))o.push([k,v[AV(p)?0:1]]);return o.sort((a,b)=>moins(t)?a[1]-b[1]:b[1]-a[1])}
function verdict(t,p,v){const L=lignesN(t,p),ok=x=>moins(t)?v<=x+1e-9:v>=x-1e-9;
  if(t==='10 m'){const n=Math.max(0,Math.min(20,Math.floor((XV[p]+.2-v)/.01+1e-6)));if(n)return`${n}/20 au barème du XV de France`}
  if(t==='Bronco'){const i=BR[p].findIndex(x=>v<=x);return i<0?'Dans les 10 % les plus lents des pros':`Dans les ${(i+1)*10} % les plus rapides des pros`}
  const h=L.find(x=>ok(x[1])&&!/20$/.test(x[0]));if(h)return`Moyenne atteinte : ${h[0]}`;const b=L.at(-1);return`Encore ${X.eT(t,v-b[1])} pour : ${b[0]}`}
const poste=()=>{const i=PO.indexOf(lab().poste);return i<0?null:i};
function corpsN(t,p){const l=X.lt(t),b=l.length?X.best(t,l).v:null,ok=x=>b!=null&&(moins(t)?b<=x+1e-9:b>=x-1e-9);
  return`${b!=null?`<p class="jo" style="font-size:19px">${verdict(t,p,b)}</p>`:''}${lignesN(t,p).map(x=>`<div class="li"><span>${ok(x[1])?'✓ ':''}${x[0]}</span><b class="${ok(x[1])?'jo':''}">${X.vT(t,x[1])}</b></div>`).join('')}${NOTE[t]?`<p class="m">${NOTE[t]}</p>`:''}`}
const selP=()=>`<label class="sel2"><select data-lab="poste" aria-label="Ton poste"><option value="">Choisis ton poste</option>${PO.map(x=>`<option${x===lab().poste?' selected':''}>${x}</option>`).join('')}</select></label>`;
function niveau(){const p=poste(),T=p==null?[]:[...TN].sort((a,b)=>!!X.lt(b).length-!!X.lt(a).length);
  return X.entete('Mon niveau','Tes meilleurs résultats face aux références de ton poste')+selP()+(p==null?'<p class="m">Le barème s’affiche dès que tu as choisi ton poste.</p>':
   `<div class="g pfg">${T.map(t=>{const l=X.lt(t);return X.C('s6',X.NT(t),l.length?'Toi : '+X.vT(t,X.best(t,l).v):'À tester',corpsN(t,p)+(l.length?'':X.bt('tst','Ajouter un résultat',t)))}).join('')}
   ${X.C('s12','D’où viennent ces chiffres','',`<p class="m">XV de France : barème 10 m de la FFR (Parcours État de Forme). Pôles et sélectionnés U20 : 1 423 joueurs FFR, 2010 à 2020. Super Rugby : franchise néo-zélandaise, 39 joueurs, 2020. Bronco : 303 joueurs de Super Rugby sur 10 ans. Hors 10 m et Bronco, la référence est par avants ou trois-quarts.</p>`)}</div>`)}
function carteN(t){if(!TN.includes(t))return'';const p=poste();return X.C('s4','Ton niveau',p==null?'':PO[p].toLowerCase(),p==null?selP():corpsN(t,p))}
const face=(t,v)=>{const p=poste();return p==null||!TN.includes(t)?'':`<p class="av2"><b>${PO[p]}, ${X.NT(t)} :</b> ${verdict(t,p,v)}.</p>`};
let clo=null;
function retire(id){if(clo!==id){clo=id;setTimeout(()=>clo=null,5000);return X.net('Touche encore « Retirer » pour supprimer cette mesure.',4500)}clo=null;maj({l:(lab().l||[]).filter(x=>x.id!==id)});X.oteTest(id);X.draw();X.net('Mesure retirée.',2500)}

/* ---------- Écran de mesure ---------- */
const B=(a,l,v='',c='')=>`<button class="${c}" data-l="${a}" data-v="${v}">${l}</button>`;
const CSS=`#lab{position:fixed;inset:0;z-index:25;background:#07090b;color:#fff;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))}#lab .in{max-width:720px;margin:auto;display:grid;gap:14px}#lab .t1{font-size:24px;font-weight:500}#lab ol{margin:0;padding:0;list-style:none;display:grid}#lab ol li{border-top:1px solid var(--line);padding:11px 0;font-size:16.5px;line-height:1.35}#lab ol li:first-child{border:0}#lab ol b{color:var(--jo);font-weight:500}
#lab .vu{position:relative;overflow:hidden;border-radius:18px;background:#000;display:grid;place-items:center;height:min(50vh,520px);touch-action:none}#lab .vu>div{position:relative;max-width:100%;max-height:100%;transform-origin:0 0}#lab video{display:block;max-width:100%;max-height:min(50vh,520px)}#lab .rg{position:absolute;border:2px solid var(--jo);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 0 1px #000}#lab .rg::after{content:"";position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:9px;background:var(--jo)}
#lab .cm{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#lab .cm button{font-size:18px;min-height:52px;padding:4px}#lab input[type=range]{padding:0;border:0;background:none;min-height:36px;accent-color:#ffe27a}#lab .mk{display:grid;gap:8px}#lab .mk button{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;border-radius:16px;padding:10px 14px;font-weight:400;background:none;min-height:54px}#lab .mk .on{border-color:var(--jo)}#lab .mk .ok{background:rgba(255,255,255,.12)}#lab .mk b{font-weight:500;white-space:nowrap;color:var(--jo)}
#lab .fic{position:relative;display:grid;place-items:center;align-content:center;min-height:58px;border-radius:24px;background:rgba(255,255,255,.94);color:#101316;font-size:17px;font-weight:500}#lab .fic input{position:absolute;inset:0;opacity:0;cursor:pointer;min-height:0}#lab .tb{width:100%;border-collapse:collapse;font-size:16px}#lab .tb td,#lab .tb th{padding:9px 4px;border-top:1px solid var(--line);text-align:right;font-weight:400}#lab .tb th{color:var(--mut);font-size:14px;border:0}#lab .tb td:first-child,#lab .tb th:first-child{text-align:left}`;
const tete=(t,r)=>`<div class="row sb"><span class="t1">${t}</span>${B('ferme','Fermer')}</div>${r?`<p class="m">${r}</p>`:''}`;
const schema=k=>k==='sprint'?'':k==='vbt'?svg('<path d="M20 86h260" stroke-opacity=".4"/><circle cx="215" cy="46" r="26"/><circle cx="215" cy="46" r="3"/><path d="M215 12V4M211 8l4-5 4 5M215 80v7"/><rect x="36" y="34" width="9" height="20" rx="2"/><path d="M40 54v32M52 44h130" stroke-dasharray="3 6"/>','3 m',118,38):k==='cal'?svg('<path d="M20 86h260" stroke-opacity=".4"/><rect x="180" y="20" width="74" height="46" rx="5"/><path d="M217 66v20"/><rect x="36" y="34" width="9" height="20" rx="2"/><path d="M40 54v32M52 44h120" stroke-dasharray="3 6"/>','00:03,27',217,48):svg('<path d="M20 86h260" stroke-opacity=".4"/><path d="M205 74h18M227 74h18M209 70V46M241 70V46M209 46l8-24h16l8 24"/><path d="M225 84v-8" /><rect x="36" y="66" width="9" height="20" rx="2"/><path d="M52 78h140" stroke-dasharray="3 6"/>','1,5 m',122,70);
const svg=(p,t,x,y)=>`<svg viewBox="0 0 300 96" style="width:100%;max-height:130px"><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</g><text x="${x}" y="${y}" text-anchor="middle" fill="#ffe27a" font-size="13">${t}</text></svg>`;
function piste(){const d=Z.d,P=portes(d),W=300,q=x=>20+x/d*260;return`<svg viewBox="0 0 ${W} 120" style="width:100%"><g stroke="#fff" fill="none" stroke-width="2" stroke-linecap="round"><path d="M20 22H280"/><path d="M272 16l8 6-8 6"/><path d="M150 52v44" stroke-dasharray="3 6"/><rect x="140" y="98" width="20" height="9" rx="2"/></g>${gates().map(x=>`<circle cx="${q(plot(x,d,Z.D))}" cy="42" r="4" fill="#ffe27a"/>`).join('')}<text x="20" y="14" fill="#dfe3e6" font-size="12">Couloir de course</text><text x="160" y="76" fill="#ffe27a" font-size="13">${fn(Z.D,Z.D%1?1:0)} m</text></svg>`}
const gates=()=>Z.lance?[0,Z.d]:Z.cell?[0,...portes(Z.d)]:portes(Z.d);
function consignes(){const k=Z.k,T=TEL[tel()]||TEL.autre;
  if(k!=='sprint')return`${schema(k)}<ol>${TST[k].cons.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  const f=Z.ga?T.g:T.f,p=gates();
  return`<div class="ch">${[10,20,30,40].map(d=>`<button data-l="dist" data-v="${d}" aria-pressed="${d===Z.d}">${d} m</button>`).join('')}</div><div class="ch">${[['c','Comme aux cellules'],['0','Au 1er mouvement'],['1','Lancé']].map(([v,n])=>`<button data-l="lance" data-v="${v}" aria-pressed="${v===(Z.lance?'1':Z.cell?'c':'0')}">${n}</button>`).join('')}</div><div class="ch">${[['0','Objectif 1x'],['1','Grand angle 0,6x']].map(([v,n])=>`<button data-l="ga" data-v="${v}" aria-pressed="${!!+v===Z.ga}">${n}</button>`).join('')}</div>
  ${piste()}<label>Distance entre le téléphone et le couloir (m)<input id="lD" inputmode="decimal" value="${fn(Z.D,Z.D%1?1:0)}"></label>
  <ol>${Z.cell?'<li>Départ debout, pied avant <b>50 cm derrière la ligne</b>, sans élan</li>':''}<li>Recul conseillé : <b>${fn(recul(Z.d,f),recul(Z.d,f)%1?1:0)} m</b>, face au milieu du parcours</li><li>Ralenti <b>240 images/s</b>, téléphone calé, à l’horizontale</li><li>Plots ou piquets <b>1 m devant le couloir</b>, côté téléphone, mesurés depuis la ligne de départ :</li></ol>
  <table class="tb"><tr><th>Passage</th><th>Où poser le plot</th></tr>${p.map(x=>`<tr><td>${x} m</td><td><b>${fn(plot(x,Z.d,Z.D),2)} m</b></td></tr>`).join('')}</table><p class="m">Ce petit décalage est voulu : il corrige l’angle de vue. Vu du téléphone, le plot tombe pile sur la vraie distance.</p>${Z.ga?'<p class="m">Vérifie que le ralenti accepte le 0,6x sur ton téléphone. Sinon, recule en 1x.</p>':''}`}
function rendu(){if(!Z)return;const k=Z.k,T=TST[k];let h='';
  if(Z.e==='cons')h=tete(T.n)+(k==='cmj'?`<div class="ch">${Object.entries(VAR).map(([v,n])=>`<button data-l="var" data-v="${v}" aria-pressed="${v===Z.v}">${n}</button>`).join('')}</div>`:'')+consignes()+`<label class="fic">Choisir ma vidéo<input type="file" accept="video/*" id="lF"></label><p class="m">Ta vidéo reste sur ton téléphone.</p>`;
  else if(Z.e==='att')h=tete(T.n)+'<p>Lecture de la vidéo…</p>';
  else if(Z.e==='err')h=tete(T.n)+`<p class="av2">${Z.m}</p>${B('recom','Choisir une autre vidéo','','cr gb')}`;
  else if(Z.e==='vit')h=tete('Comment as-tu filmé ?',`Le fichier est à ${fn(Z.c.f,0)} images/s et ne dit pas sa vitesse d’origine.`)+`<div class="mk">${[['240','Ralenti 240 images/s'],['120','Ralenti 120 images/s'],['n','Vidéo normale, sans ralenti']].map(([v,n])=>`<button data-l="vit" data-v="${v}">${n}</button>`).join('')}</div><p class="m">Après l’étalonnage, cette question disparaît.</p>`;
  else if(Z.e==='mes')return mesure();
  else if(Z.e==='res')h=tete(T.n)+Z.h;
  el.innerHTML=`<div class="in">${h}</div>`;el.scrollTop=0}

/* ---------- Visionneuse ---------- */
async function choisir(f){Z.e='att';rendu();let r=null;const z=Z;try{r=await lireMp4(f)}catch(e){}if(z!==Z)return;
  if(!r||r.pts.length<8){Z.e='err';Z.m='Je n’arrive pas à lire cette vidéo. Il me faut le fichier d’origine de ta galerie, en MP4 ou MOV.';return rendu()}
  const c=cadence(r.pts);Z.p=r.pts;Z.c=c;Z.f=f;const cal=lab().cal?.[tel()];
  if(Z.k==='cal'){Z.q=1;return ouvreVid()}
  if(c.f>=90){Z.q=1;Z.cap=c.f}else if(c.irr){Z.e='err';Z.m='Cette vidéo mélange vitesse normale et ralenti, le temps n’est pas mesurable. Sur ta galerie, mets toute la vidéo au ralenti ou renvoie l’original.';return rendu()}
  else if(r.cap>=90){Z.cap=r.cap;Z.q=c.f/r.cap}
  else if(cal&&Math.abs(cal.f/c.f-1)<.08){Z.cap=cal.cap;Z.q=c.f/cal.cap}
  else{Z.e='vit';return rendu()}
  ouvreVid()}
function ouvreVid(){if(Z.k!=='cal'&&Z.cap<50&&!Z.ok30){Z.e='err';Z.m=`Vidéo à ${fn(Z.cap,0)} images/s : trop peu d’images pour une mesure juste (plusieurs centimètres d’erreur sur un saut). Filme au ralenti 240 images/s.`;return rendu()}
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');Z.u=URL.createObjectURL(Z.f);const z=Z;
  v.onerror=()=>{if(z!==Z)return;Z.e='err';Z.m='Ton navigateur ne sait pas afficher cette vidéo. Dans l’appareil photo, choisis le format vidéo « haute compatibilité » (H.264), puis refilme.';rendu()};
  v.onloadeddata=()=>{if(z!==Z||Z.vid)return;Z.vid=v;Z.i=0;Z.mk=[];Z.zo=1;Z.px=Z.py=0;Z.e='mes';if(Z.k==='vbt'){Z.ph=0;Z.pl={x:.5,y:.5,r:.14}}rendu();va(0)};v.src=Z.u;v.load()}
const pas=()=>Z.k==='sprint'?[...(Z.lance||Z.cell?['Plot 0 m : ton buste est aligné avec lui']:['Départ : 1re image où ton corps bouge']),...gates().filter(x=>x).map(x=>`${x} m : ton buste est aligné avec le plot`)]:Z.k==='vbt'?['Début de la série','Fin de la série']:TST[Z.k].pas;
function mesure(){
  el.innerHTML=`<div class="in">${tete(TST[Z.k].n)}<div class="vu"><div></div></div><input type="range" id="lR" min="0" max="${Z.p.length-1}" value="${Z.i}" aria-label="Position dans la vidéo"><div class="cm">${B('av','−10','-10')}${B('av','−1','-1')}${B('av','+1','1')}${B('av','+10','10')}</div><div class="row sb"><span class="m" id="lI"></span>${B('zoom','Loupe')}</div><div id="lB" style="display:grid;gap:14px"></div></div>`;
  const b=el.querySelector('.vu>div');b.append(Z.vid);if(Z.k==='vbt'){const r=document.createElement('div');r.className='rg';b.append(r)}bas();zoom()}
function bas(){const P=pas(),c=Z.mk.findIndex((_,i)=>Z.mk[i]==null),n=P.findIndex((_,i)=>Z.mk[i]==null);let h='';
  if(Z.k==='vbt'&&Z.ph===0)h=`<p>Place-toi <b>au début de la série</b>, puis touche le centre du disque et règle le cercle sur son bord.</p><label>Taille du cercle<input type="range" id="lT" min="20" max="400" value="${Math.round(Z.pl.r*1000)}"></label><label>Diamètre réel du disque (cm)<input id="lDi" inputmode="decimal" value="${Z.di||45}"></label>${B('suiv','Le cercle est bien calé','','cr gb')}`;
  else{h=`<div class="mk">${P.map((t,i)=>`<button data-l="mk" data-v="${i}" class="${Z.mk[i]!=null?'ok':''} ${i===n?'on':''}"><span>${t}</span><b>${Z.mk[i]!=null?'✓ Revoir':''}</b></button>`).join('')}</div>`;
    if(Z.k==='cal'&&n<0)h+=`<div class="g2"><label>Chrono, 1re image (s)<input id="lA" inputmode="decimal" placeholder="1,20"></label><label>Chrono, 2e image (s)<input id="lZ" inputmode="decimal" placeholder="5,35"></label></div>`;
    if(Z.k==='vbt')h+=`<label>Exercice<input id="lN" value="${X.E(Z.n||'Front squat')}"></label><label>Charge (kg)<input id="lK" inputmode="decimal" value="${Z.kg||''}"></label>`;
    h+=n>=0?B('poser','C’est cette image','','cr gb'):B('calc','Calculer','','cr gb')+B('refaire','Remettre à zéro')}
  if(Z.al)h+=`<p class="av2" role="alert">${Z.al}</p>`;el.querySelector('#lB').innerHTML=h;rond()}
function rond(){const r=el.querySelector('.rg');if(!r)return;r.style.left=Z.pl.x*100+'%';r.style.top=Z.pl.y*100+'%';const d=Z.pl.r*2*Z.vid.clientWidth;r.style.width=r.style.height=d+'px'}
const attend=v=>new Promise(r=>{let f=0;const g=()=>{if(!f){f=1;r()}};v.addEventListener('seeked',g,{once:true});setTimeout(g,1500)});
const tI=i=>{const p=Z.p,a=p[i],b=i+1<p.length?p[i+1]:a+(a-p[i-1]);return a+(b-a)*.5};
let occ=false;
async function va(i){Z.i=Math.max(0,Math.min(Z.p.length-1,i));info();if(occ)return;occ=true;const z=Z;let d=-1;try{while(z===Z&&Z.vid&&d!==Z.i){d=Z.i;Z.vid.currentTime=tI(d);await attend(Z.vid)}}finally{occ=false}}
function info(){const a=el.querySelector('#lI'),r=el.querySelector('#lR');if(!a)return;a.textContent=`Image ${Z.i+1} sur ${Z.p.length}${Z.cap?`, ${fn(Z.cap,0)} images/s`:''}`;if(r&&+r.value!==Z.i)r.value=Z.i}
function zoom(){const b=el.querySelector('.vu>div');if(!b)return;const v=el.querySelector('.vu'),w=b.offsetWidth,h=b.offsetHeight;const mx=(s,c,o)=>Math.max(Math.min(0,c-s*Z.zo-o),Math.min(-o+0,0)+0);
  if(Z.zo===1){Z.px=Z.py=0}else{const ox=b.offsetLeft,oy=b.offsetTop;Z.px=Math.min(-ox+0,Math.max(v.clientWidth-w*Z.zo-ox,Z.px));Z.py=Math.min(-oy+0,Math.max(v.clientHeight-h*Z.zo-oy,Z.py))}
  b.style.transform=`translate(${Z.px}px,${Z.py}px) scale(${Z.zo})`}
const dT=(a,b)=>(Z.p[b]-Z.p[a])*Z.q; // temps réel entre deux images

/* ---------- Résultats ---------- */
const gros=(v,u,t,s='')=>`<div class="hero"><div class="xl">${v}<small>${u}</small></div><p>${t}</p>${s?`<div class="m">${s}</div>`:''}</div>`;
const li=(a,b)=>`<div class="li"><span>${a}</span><b>${b}</b></div>`;
const ral=()=>li('Ralenti utilisé',fn(Z.cap,0)+' images/s');
const boutons=()=>B('garde','Enregistrer','','cr gb')+B('revoir','Corriger mes repères')+B('recom','Autre vidéo');
const alerte=m=>{Z.al=m;bas()};
function calcule(){Z.al=null;const m=Z.mk;for(let i=1;i<m.length;i++)if(m[i]<=m[i-1])return alerte('Les repères ne sont pas dans l’ordre. Touche-les un par un pour vérifier.');const im=1/Z.cap,k=Z.k;
  if(k==='cmj'){const t=dT(m[0],m[1]),h=hauteur(t);if(t<.15||t>.95)return alerte(`Temps de vol de ${fn(t*1000,0)} ms : ce n’est pas possible pour un saut. Vérifie tes repères et la vitesse de ton ralenti.`);
    Z.r={k,v:Z.v,tv:+t.toFixed(4),h:+h.toFixed(1)};Z.h=gros(fn(h),'cm',VAR[Z.v],`à ± ${fn(errH(t,im))} cm`)+li('Temps de vol',fn(t*1000,0)+' ms')+li('Vitesse au décollage',fn(G*t/2,2)+' m/s')+ral()+(Z.v==='bras'?face('CMJ',h):'')+(h<18?'<p class="av2">C’est très bas. Vérifie que tu as bien filmé en 240 images/s, comme à l’étalonnage : en 120, la hauteur affichée est quatre fois trop petite.</p>':'')+boutons()}
  else if(k==='drop'){const c=dT(m[0],m[1]),t=dT(m[1],m[2]),h=hauteur(t);if(c<.08||c>1||t<.15||t>.95)return alerte('Ces temps ne sont pas possibles pour un drop jump. Vérifie tes trois repères.');
    const r=h/100/c;Z.r={k,tc:+c.toFixed(4),tv:+t.toFixed(4),h:+h.toFixed(1),rsi:+r.toFixed(2)};Z.h=gros(fn(r,2),'RSI','Réactivité','hauteur en mètres divisée par le temps de contact')+li('Temps de contact',fn(c*1000,0)+' ms')+li('Hauteur',fn(h)+' cm')+li('Temps de vol',fn(t*1000,0)+' ms')+ral()+boutons()}
  else if(k==='sprint'){const x=gates().filter(q=>q),t=x.map((_,i)=>dT(m[0],m[i+1])),sg=x.map((d,i)=>({a:i?x[i-1]:0,b:d,v:(d-(i?x[i-1]:0))/(t[i]-(i?t[i-1]:0))}));const mxv=Math.max(...sg.map(s=>s.v));
    if(mxv>12.5||sg[0].v<1)return alerte(`Une des vitesses (${fn(mxv*3.6)} km/h au plus) n’est pas possible. Vérifie tes repères.`);
    const mo=!Z.lance&&!Z.cell&&Z.d>=30?modele(t,x):null;Z.r={k,x,t:t.map(q=>+q.toFixed(3)),vm:+mxv.toFixed(2),lance:Z.lance,cell:!!Z.cell};
    Z.h=gros(fn(t.at(-1),2),'s',`${Z.d} m ${Z.lance?'lancé':'départ arrêté'}`,Z.lance?'':Z.cell?'départ 50 cm derrière la ligne, comme aux cellules':'chrono lancé à ton premier mouvement, non comparable aux barèmes')+`<table class="tb"><tr><th>Passage</th><th>Temps</th><th>Vitesse</th></tr>${sg.map((s,i)=>`<tr><td>${s.b} m</td><td>${fn(t[i],2)} s</td><td>${fn(s.v*3.6)} km/h</td></tr>`).join('')}</table>`+li('Vitesse la plus haute',`${fn(mxv*3.6)} km/h`)+(mo&&mo.V<13?li('Vitesse max estimée',`${fn(mo.V*3.6)} km/h`):'')+ral()+(Z.cell?x.map((d,i)=>face(d+' m',t[i])).join(''):'')+boutons()}
  else if(k==='cal'){const a=num(el.querySelector('#lA').value),b=num(el.querySelector('#lZ').value);if(a==null||b==null||b-a<1)return alerte('Note les deux temps lus sur le chrono, avec au moins 1 seconde d’écart.');
    const D=Z.p[m[1]]-Z.p[m[0]],cap=Z.c.f*D/(b-a),n=[30,60,120,240,480,960].find(q=>Math.abs(cap/q-1)<.04);
    if(!n)return alerte(`Je trouve ${fn(cap,0)} images/s, ce qui ne correspond à aucun ralenti connu. Relis les deux temps du chrono.`);
    if(n<100)return alerte(`Cette vidéo a été filmée à ${n} images/s : ce n’est pas un ralenti. Refilme en mode Ralenti 240.`);
    Z.r={k,cap:n,f:+Z.c.f.toFixed(2)};Z.h=gros(n,'images/s','Ton ralenti est vérifié',`mesuré : ${fn(cap)} images/s, écart ${fn(Math.abs(cap/n-1)*100)} %`)+B('garde','Enregistrer l’étalonnage','','cr gb')}
  Z.e='res';Z.vid?.remove();rendu()}
async function suivre(){ // vitesse de barre : suivi du disque image par image
  Z.al=null;const[a,b]=Z.mk;if(b<=a)return alerte('La fin doit être après le début.');Z.n=el.querySelector('#lN').value.trim()||'Exercice';Z.kg=num(el.querySelector('#lK').value);const di=Z.di||45,v=Z.vid,W=v.videoWidth,H=v.videoHeight;
  const stp=Math.max(1,Math.round(Z.cap/60)),nb=Math.floor((b-a)/stp)+1;if(nb>2400)return alerte('La série est trop longue : 40 secondes maximum.');
  const k=Math.min(1,36/(Z.pl.r*W)),w=Math.round(W*k),h=Math.round(H*k),R=Math.round(Z.pl.r*W*k),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
  const z=Z,B0=el.querySelector('#lB');B0.innerHTML='<p id="lP">Analyse : 0 %</p><div class="av4"><u><i id="lQ" style="width:0"></i></u></div>';
  const lum=()=>{g.drawImage(v,0,0,w,h);const d=g.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];return o};
  const ray=R*1.12,pts=[];for(let y=-Math.ceil(ray);y<=ray;y++)for(let x=-Math.ceil(ray);x<=ray;x++)if(x*x+y*y<=ray*ray&&(x+y)%2===0)pts.push([x,y]);
  const patch=(I,cx,cy)=>{const o=new Float32Array(pts.length),ex=cx%1!==0||cy%1!==0;let m=0;for(let i=0;i<pts.length;i++){const x=Math.max(0,Math.min(w-2,cx+pts[i][0])),y=Math.max(0,Math.min(h-2,cy+pts[i][1]));
      if(ex){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,q=b*w+a;o[i]=(I[q]*(1-u)+I[q+1]*u)*(1-v)+(I[q+w]*(1-u)+I[q+w+1]*u)*v}else o[i]=I[y*w+x];m+=o[i]}
    m/=pts.length;let s=0;for(let i=0;i<o.length;i++){o[i]-=m;s+=o[i]*o[i]}s=Math.sqrt(s)||1;for(let i=0;i<o.length;i++)o[i]/=s;return o};
  const cc=(p,q)=>{let s=0;for(let i=0;i<p.length;i++)s+=p[i]*q[i];return s};
  let cx=Math.round(Z.pl.x*w),cy=Math.round(Z.pl.y*h),vx=0,vy=0,T0=null;const Y=[],Tt=[];
  // le cercle a été posé sur l'image Z.i0 : on prend le modèle là, puis on part du début de la série
  const ordre=[];for(let i=Z.i0;Math.abs(i-a)>=stp;i+=a>i?stp:-stp)ordre.push([i,0]);for(let i=0;i<nb;i++)ordre.push([a+i*stp,1]);
  for(let n=0;n<ordre.length;n++){const[i,u]=ordre[n];v.currentTime=tI(i);await attend(v);if(z!==Z)return;const I=lum();
    if(!T0){T0=patch(I,cx,cy);if(u){Y.push(cy);Tt.push(dT(a,i))}continue}
    const sx=Math.round(cx+vx),sy=Math.round(cy+vy),r=9;let bs=-2,bx=sx,by=sy;const memo={},sc=(x,y)=>memo[x+','+y]??=cc(T0,patch(I,x,y));
    for(let y=sy-r;y<=sy+r;y++)for(let x=sx-5;x<=sx+5;x++){const s=sc(x,y);if(s>bs){bs=s;bx=x;by=y}}
    if(bs<.5){bas();return alerte('J’ai perdu le disque en cours de route. Recale le cercle, ou refilme avec le disque bien visible et contrasté.')}
    const fin=(a,b)=>{const q=a-2*bs+b;return q<0?Math.max(-.5,Math.min(.5,.5*(a-b)/q)):0},sub=fin(sc(bx,by-1),sc(bx,by+1));vx=bx-cx;vy=by-cy;cx=bx;cy=by;if(bs<.85)T0=patch(I,bx+fin(sc(bx-1,by),sc(bx+1,by)),by+sub); // le disque a tourné : nouveau modèle, même centre
    if(u){Y.push(cy+sub);Tt.push(dT(a,i))}
    if(n%5===0){const e=Math.round(n/ordre.length*100);el.querySelector('#lP').textContent=`Analyse : ${e} %`;el.querySelector('#lQ').style.width=e+'%'}}
  const ech=di/(2*Z.pl.r*W*k),y=Y.map(q=>(Y[0]-q)*ech),o=reps(y,Tt);
  if(!o.r.length){bas();return alerte('Je ne trouve pas de répétition complète (au moins 15 cm de montée). Vérifie le début, la fin et le diamètre du disque.')}
  if(o.r.some(q=>q.p>4)){bas();return alerte('Une vitesse est impossible. Vérifie le diamètre du disque et la position du cercle.')}
  const V=o.r.map(q=>q.v),mx=Math.max(...V),pe=(1-V.at(-1)/mx)*100;Z.r={k:'vbt',n:Z.n,kg:Z.kg,r:o.r.map(q=>[+q.v.toFixed(3),+q.p.toFixed(2),+q.a.toFixed(1)])};
  const mn=Math.min(...o.S),mxS=Math.max(...o.S),tt=Tt.at(-1)||1;
  Z.h=gros(fn(mx,2),'m/s',`Meilleure répétition, ${X.E(Z.n)}${Z.kg?', '+fn(Z.kg,Z.kg%1?1:0)+' kg':''}`,'vitesse moyenne de la montée')+`<svg viewBox="0 0 300 90" style="width:100%"><path d="M${o.S.map((s,i)=>`${(Tt[i]/tt*296+2).toFixed(1)} ${(84-(s-mn)/((mxS-mn)||1)*78).toFixed(1)}`).join('L')}" fill="none" stroke="#fff" stroke-width="2"/></svg><p class="m">Trajet de la barre</p><table class="tb"><tr><th>Rep</th><th>Moyenne</th><th>Pic</th><th>Trajet</th></tr>${o.r.map((q,i)=>`<tr><td>${i+1}</td><td>${fn(q.v,2)} m/s</td><td>${fn(q.p,2)}</td><td>${fn(q.a,0)} cm</td></tr>`).join('')}</table>${V.length>1?li('Perte de vitesse',fn(Math.max(0,pe),0)+' %'):''}<p class="av2">Mesure en test : compare-la à un vrai capteur avant de régler une charge dessus.</p>`+boutons();
  Z.e='res';v.remove();rendu()}
function garde(){const r=Z.r,id='lab'+Date.now(),d=X.auj();
  if(r.k==='cal'){maj({cal:{...(lab().cal||{}),[tel()]:{cap:r.cap,f:r.f,d}}});ferme();return X.net('Téléphone étalonné. Tu peux mesurer.',3500)}
  maj({l:[...(lab().l||[]),{id,d,tel:tel(),...r}].slice(-300)});let m='Mesure enregistrée.';
  if(r.k==='cmj'&&r.v==='bras'&&X.test('CMJ',r.h,id))m='Enregistré, et ajouté à Mes tests : CMJ.';
  if(r.k==='sprint'){const t=r.lance?(r.x[0]===10?[['10 m lancé',r.t[0]]]:[]):!r.cell?[]:r.x.map((x,i)=>[x+' m',r.t[i]]).filter(q=>/^(10|20|30|40) m$/.test(q[0]));const ok=t.filter(([n,v],i)=>X.test(n,+v.toFixed(2),id+'-'+i));if(ok.length)m='Enregistré, et ajouté à Mes tests : '+ok.map(q=>q[0]).join(', ')+'.'}
  ferme();X.net(m,4500)}

/* ---------- Ouverture, gestes ---------- */
const libere=()=>{if(Z?.u)URL.revokeObjectURL(Z.u);if(Z?.vid){Z.vid.onerror=null;Z.vid.removeAttribute('src');Z.vid.load()}};
function neuf(k){const T=TEL[tel()]||TEL.autre;return{k,e:'cons',v:'bras',d:10,lance:false,cell:true,ga:false,D:recul(10,T.f),mk:[],zo:1,px:0,py:0}}
function ouvre(k){if(!tel())return X.net('Choisis d’abord ton téléphone.',3500);if(!el){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);el=document.createElement('div');el.id='lab';el.hidden=true;document.body.append(el);brancher()}
  Z=neuf(k);el.hidden=false;el.style.display='';document.body.style.overflow='hidden';history.pushState({lab:1},'');rendu()}
function clore(){if(!Z)return;libere();Z=null;el.innerHTML='';el.style.display='none';document.body.style.overflow='';X.draw()}
function ferme(){if(history.state?.lab)history.back();clore()}
addEventListener('popstate',clore);
const recom=()=>{const o=Z;libere();Z={...neuf(o.k),v:o.v,d:o.d,lance:o.lance,cell:o.cell,ga:o.ga,D:o.D,n:o.n,kg:o.kg,di:o.di};rendu()};
const reD=()=>{const T=TEL[tel()]||TEL.autre;Z.D=recul(Z.d,Z.ga?T.g:T.f);rendu()};
function saisie(){const g=i=>el.querySelector(i)?.value;if(g('#lN')!=null)Z.n=g('#lN');if(g('#lK')!=null)Z.kg=num(g('#lK'));if(g('#lDi')!=null)Z.di=num(g('#lDi'))||45}
function brancher(){
  el.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||!Z)return;const v=b.dataset.v;saisie();
    ({ferme,recom,garde,var(){Z.v=v;rendu()},dist(){Z.d=+v;reD()},lance(){Z.lance=v==='1';Z.cell=v==='c';rendu()},ga(){Z.ga=!!+v;reD()},
      vit(){if(v==='n'){Z.cap=Z.c.f;Z.q=1}else{Z.cap=+v;Z.q=Z.c.f/+v}ouvreVid()},
      av(){va(Z.i+ +v)},zoom(){Z.zo=Z.zo===1?2.5:1;if(Z.zo>1){const q=el.querySelector('.vu'),d=q.querySelector('div');Z.px=-(d.offsetWidth*.75);Z.py=-(d.offsetHeight*(Z.k==='vbt'||Z.k==='cal'||Z.k==='sprint'?.75:1.5))}zoom();b.textContent=Z.zo>1?'Loupe active':'Loupe'},
      poser(){const n=pas().findIndex((_,i)=>Z.mk[i]==null);Z.mk[n]=Z.i;Z.al=null;bas()},mk(){if(Z.mk[v]!=null){va(Z.mk[v]);Z.mk[v]=null;Z.mk=[...Z.mk];bas()}},refaire(){Z.mk=[];Z.al=null;bas()},
      suiv(){if(!(Z.di>=10&&Z.di<=60))return alerte('Vérifie le diamètre du disque : 45 cm pour un disque olympique.');Z.al=null;Z.i0=Z.i;Z.ph=1;Z.mk=[Z.i];bas()},
      calc(){Z.k==='vbt'?suivre():calcule()},revoir(){Z.e='mes';if(Z.k==='vbt')Z.ph=0;mesure();va(Z.mk[0]||0)}}[b.dataset.l]||(()=>{}))()});
  el.addEventListener('input',e=>{if(!Z)return;const i=e.target.id;if(i==='lR')va(+e.target.value);if(i==='lT'){Z.pl.r=+e.target.value/1000;rond()}});
  el.addEventListener('change',e=>{if(!Z)return;const i=e.target.id;if(i==='lF'&&e.target.files[0])choisir(e.target.files[0]);if(i==='lD'){const n=num(e.target.value);if(n>=3&&n<=60)Z.D=n;rendu()}});
  let p0=null;el.addEventListener('pointerdown',e=>{if(!Z||!e.target.closest('.vu'))return;p0={x:e.clientX,y:e.clientY,a:Z.px,b:Z.py,m:0}});
  el.addEventListener('pointermove',e=>{if(!p0||!Z)return;const x=e.clientX-p0.x,y=e.clientY-p0.y;if(Math.hypot(x,y)>7)p0.m=1;if(Z.zo>1&&p0.m){Z.px=p0.a+x;Z.py=p0.b+y;zoom()}});
  addEventListener('pointerup',e=>{const q=p0;p0=null;if(!q||q.m||!Z?.vid||Z.k!=='vbt'||Z.ph!==0)return;const r=Z.vid.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x>0&&x<1&&y>0&&y<1){Z.pl.x=x;Z.pl.y=y;rond()}});
  addEventListener('resize',()=>{if(Z?.e==='mes'){rond();zoom()}})}
function init(api){X=api;document.addEventListener('change',e=>{if(e.target.dataset?.lab==='poste'){maj({poste:e.target.value||null});e.target.blur();X.draw()}if(e.target.dataset?.lab==='tel'){maj({tel:e.target.value||null});e.target.blur();X.draw()}});
  navigator.userAgentData?.getHighEntropyValues?.(['model']).then(r=>{const k=Object.keys(TEL).find(q=>TEL[q].m?.test(r.model));if(k){AUTO=k;if(location.hash==='#lab'&&!Z)X.draw()}}).catch(()=>{})}
return{init,page,niveau,carteN,ouvre,retire,_:{hauteur,plot,recul,modele,reps,lireMp4,cadence}}})();
