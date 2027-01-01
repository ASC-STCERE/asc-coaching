// Programme : aucune donnée personnelle. Les kilos sont calculés sur le téléphone, à partir des tests de l'athlète.
const Y=x=>x.length>11?x:'https://www.youtube.com/watch?v='+x;
const PROG={titre:'Force isométrique',debut:'2027-01-04',sem:4,jours:[0,1,3,4,5,2,5,6],noms:['Lundi','Mardi','Jeudi','Vendredi','Samedi','Mercredi','Samedi','Dimanche'],ordre:[0,1,5,2,3,6,7],
 sous:['Développé couché','Bench squat','Développé militaire','Soulevé de terre','Bras, trapèzes, dos','Vélo','Vélo endurance','Course à pied'],bas:[0,1,0,1,0,1,1,1],
 ty:['Musculation haut du corps','Musculation bas du corps','Musculation haut du corps','Musculation bas du corps','Musculation haut du corps','Conditioning off feet','Conditioning off feet','Conditioning on feet']};
const DIX='6 à 8 reps à l\'échec, puis tiens la position basse, étiré, 30 s ou plus.',D5='5 s de descente.',P3='Pause de 3 s à mi-course à chaque rep.',
 ISO='6 reps partielles entre deux niveaux de butées. À la dernière, pousse à fond contre les butées hautes, le plus longtemps possible.',RK='Toujours dans un rack, butées réglées juste sous la barre.';
// h = maintien, p = 75 % du max du test, l = charge libre ; g = superset ; v = vidéo
const seance=(w,d)=>{const q=w-1,B=[3,4,5,3][q],N=[5,4,3,5][q],s4=w===4,T=[60,45,30][q],
 H=(n,c,v)=>s4?{k:'h4',n,s:3,r:'30 s',rep:'3 min',c:c+' '+RK,v}:{k:'h',n,s:'',r:T+' s',rep:'3 min',c:`Monte progressivement jusqu'au plus lourd que tu tiens ${T} s. ${c} ${RK}`+(w===3?' Note bien ta charge : la semaine 4 se calcule dessus.':''),v},
 M=(n,t,v)=>({k:'p',n,t,s:B,r:'5',rep:'3 min',c:s4?P3:'',v}),
 L=(n,s,r,c,v,g)=>({k:'l',n,s,r,rep:g?(g.endsWith('1')?'30-45 s':'90-120 s'):'2 min',c:c||'',v,g}),
 F=(n,v)=>({k:'l',n,s:1,r:'6-8',rep:'',c:DIX,v,etir:1});
 if(d===0)return[H('Maintien, développé couché','Bras tendus, barre immobile.'),M('Développé couché','Développé couché','SCVCLChPQFY'),
  L('Développé couché serré',N,s4?'6 + max':'5',s4?ISO:D5,'AELjbx9CedA','C1'),L('Tirage horizontal assis',N,'6-8','','dYDI15OG9mA','C2'),
  L('Triceps allongé, barre EZ',2,'6-8','','gWu_wIn6sA0','D1'),L('Élévation frontale, haltères',2,s4?'6-8':'8-10',s4?'Pause de 3 s en haut à chaque rep.':'','?dumbbell front raise','D2'),F('Développé couché haltères','Ne_9EKkUVXY')];
 if(d===1)return[H('Maintien debout, barre sur le dos','Genoux légèrement déverrouillés. Tu ne descends pas.'),M('Bench squat','Bench squat','https://www.youtube.com/shorts/6_xQf5A3WmE'),
  ...(s4?[L('Bench squat isométronique',5,'6 + max',ISO+' Reste au-dessus du banc.','https://www.youtube.com/shorts/6_xQf5A3WmE'),L('Leg curl, 2 jambes puis 1',5,'4-5 par jambe','Monte à 2 jambes, descends sur 1 jambe en 5 s.','Uodh0ZoVH4c'),L('Leg extension, 2 jambes puis 1',2,'6-8','Monte à 2 jambes, descends sur 1 jambe en 5 s.','4ZDm5EbiFI8')]
  :[L('Front squat',N,'5',D5,'uYumuL_G_V0','C1'),L('Leg curl allongé',N,'6-8','','2oqNLA3G8Fg','C2'),L('Soulevé de terre roumain',2,'4-6',D5,'g5u75sgpn04','D1'),L('Leg extension',2,'6-8','','4ZDm5EbiFI8','D2')]),F('Reverse nordic curl','x2K8uH7dcqg')];
 if(d===2)return[H('Maintien, développé militaire','Bras tendus au-dessus de la tête.'),M('Développé militaire strict','Développé militaire strict','5yWaNOvgFCM'),
  L(s4?'Développé militaire isométronique':'Développé incliné 60°',N,s4?'6 + max':'5',s4?ISO:D5,s4?'5yWaNOvgFCM':'RQ7U42i2DH4','C1'),L(s4?'Tirage vertical':'Tirage vertical supination',N,'6-8','',s4?'ahjvI-XGwh0':'aTcmwhxgnEU','C2'),
  L('Triceps nuque, barre EZ',2,'6-8','','?overhead ez bar triceps extension','D1'),L('Élévation latérale, haltères',2,s4?'6-8':'8-10',s4?'Pause de 3 s en haut à chaque rep.':'','XPPfnSEATJA','D2'),F('Développé épaules haltères','b132W5N8Jrg')];
 if(d===3)return[H('Maintien haut, soulevé de terre',`Départ sur les butées, ${s4?'au-dessus des genoux':'à mi-cuisses'}. Debout, barre en mains.`,'WV73H0mbRq4'),M('Soulevé de terre','Soulevé de terre','op9kVnSso6Q'),
  ...(s4?[L('Soulevé de terre isométronique',5,'6 + max',ISO,'op9kVnSso6Q'),L('Leg curl',5,'6-8',P3,'Iiop08_PP0I'),L('Leg extension',2,'6-8',P3,'4ZDm5EbiFI8')]
  :[L('Soulevé de terre, du sol aux genoux',N,'5',D5,'?floor to knee deadlift','C1'),L('Crunch à la poulie',N,'6-8','','?cable crunch','C2'),L('Hack squat ou presse',2,'4-6','','WkOQLZ45v54','D1'),L('Leg curl assis',2,'6-8','','Iiop08_PP0I','D2')]),F('Glute ham raise','m0AIU1dCVkU')];
 if(d===4){const K=(n,t,c,v)=>({k:'h',n,s:'',r:t+' s',rep:'3 min',c:`Monte progressivement jusqu'au plus lourd que tu tiens ${t} s. ${c}`,v}),T5=s4?60:T;
  return[K('Maintien, curl à la barre',T5,'Coudes pliés à mi-course, barre immobile.','?barbell curl'),L('Curl à la barre',B,'5','','?barbell curl'),L('Curl inversé',N,'5',D5+' Paumes vers le bas.','3YE1edFBekg'),
  K('Maintien, shrug à la barre',[45,30,30,45][q],'Épaules en haut, barre immobile.','larn3Asl6oM'),L('Shrug, haltères',3,'6-8','','sWeYG_I5HA4'),{...F('Tirage vertical','ahjvI-XGwh0'),c:'6 à 8 reps à l\'échec, puis tiens en haut, bras tendus, dos étiré, 30 s ou plus.'}]}
 // cardio : z = zone en part de la puissance critique ; a = écart en s/km à l'allure du 10 km
 const V=(n,r,c,x)=>({k:'c',n,s:'',r,rep:'',c:c||'',v:'',l1:'Watts moyens',u1:' W',l2:'FC moyenne',u2:' bpm',...x}),
  EC=V('Échauffement','10 min','Monte doucement en intensité.',{z:[.45,.62]}),RC=V('Retour au calme','5 min','Très facile.',{nu:1});
 if(d===5)return q===3?[V('Échauffement','5 min','90 à 100 tr/min, augmente la résistance petit à petit.',{nu:1}),V('Vélocité','6 × 20 s','Résistance légère, le plus vite possible : vise 130 à 150 tr/min. Un départ toutes les 90 s.',{l1:'Tr/min max',u1:' tr/min'}),RC]:q%2?[EC,V('Sprints courts','10 × 4 s','À fond assis. Un départ toutes les 30 s.',{l1:'Watts max'}),V('Récupération','3 min','Très facile.',{nu:1}),V('Sprints longs','10 × 6 s','À fond assis. Un départ toutes les 30 s.',{l1:'Watts max'}),RC]
  :[EC,V('Intervalles',[5,0,6,0][q]+' × 2 min 45','Un départ toutes les 4 min. Pars tranquille : chaque répétition au moins aussi forte que la précédente. Cadence 80 à 100 tr/min.',{z:[1.03,1.07]}),RC];
 if(d===6)return[V('Endurance '+['40 min','20 km','40 min','10 km'][q],['40 min','20 km','40 min','10 km'][q],'Sans pause, autour de 90 tr/min. Tu dois pouvoir parler.'+(q===2?' Même séance qu\'en semaine 1 : compare ta distance.':''),{z:[.45,.62],fc:1,...(q%2?{l1:'Temps (min)',u1:' min'}:{l1:'Distance (km)',u1:' km'})})];
 if(d===7)return[V('Footing',[35,40,45,35][q]+' min','Tu dois pouvoir parler. Si ta FC monte trop, ralentis, même si l\'allure baisse.',{a:[50,80],fc:1,l1:'Distance (km)',u1:' km'})];
 return null};
