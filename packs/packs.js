// What is inside a pack, and how often each rarity turns up.
// Rates before Scarlet & Violet are collector estimates. Later ones follow published community pull studies.
const HITS={ // colour tier for each rarity, 0 plain to 5 jackpot
 Common:0,Energy:0,Uncommon:0,Promo:3,Rare:1,'Rare Holo':2,'Classic Collection':4,'Trainer Gallery Rare Holo':3,'Radiant Collection':2,'Pikachu Rare':2,
 'Rare Holo EX':3,'Rare Holo GX':3,'Rare Holo V':3,'Rare Holo LV.X':4,'Rare Prime':3,LEGEND:4,'Rare BREAK':3,'Rare ACE':3,'Rare Prism Star':3,'Amazing Rare':3,'Radiant Rare':3,'Rare Holo VMAX':3,'Rare Holo VSTAR':3,
 'Double Rare':3,'ACE SPEC Rare':3,'Shiny Rare':3,'Rare Shiny':4,'Rare Shiny GX':4,'Rare Ultra':4,'Ultra Rare':4,'Illustration Rare':4,'Mega Attack Rare':4,'Shiny Ultra Rare':4,
 'Rare Shining':5,'Rare Holo Star':5,'Rare Rainbow':5,'Rare Secret':5,'Hyper Rare':5,'Special Illustration Rare':5,'Black White Rare':5,'Futuristic Rare':5,'Mega Hyper Rare':5};
const tier=r=>HITS[r]??2;

// 1-in-N odds: [double rare, ultra, illustration, special illustration, hyper, ACE SPEC]
const SV={sv1:[7,15,13,32,54],sv2:[7,15,13,32,57],sv3:[7,15,13,32,52],sv3pt5:[8,16,12,32,51],sv4:[6,15,13,47,82],sv4pt5:[6,15,14,58,62],sv5:[6,15,13,86,139,20],sv6:[6,15,13,86,146,20],sv6pt5:[6,15,12,67,144,20],sv7:[6,15,13,90,137,20],sv8:[6,15,13,87,188,20],sv8pt5:[6,13,0,45,180,21],sv9:[5,15,12,86,137],sv10:[5,16,12,94,149],zsv10pt5:[5,17,6,80,496],rsv10pt5:[5,17,6,80,496],me2pt5:[5,12,9,70,1200]};

function recipe(s){
 const y=s.series,id=s.id,o=(r,n)=>[r,1/n];
 const P=(c,u,rev,rare,reverse,note)=>({c,u,rev,rare,reverse:reverse||[],...note});
 if(y=='POP')return P(1,0,0,[['Rare',.35],['Uncommon',.5]]);
 if(id.startsWith('mcd'))return P(4,0,0,[],[],{norare:1,foil:1});
 if(id=='det1')return P(2,0,0,[o('Rare Ultra',9)],[],{extra:1});
 if(id=='dc1')return P(4,2,0,[o('Rare Ultra',9),['Rare Holo',1]]);
 if(id=='dv1')return P(0,0,0,[],[],{any:5});
 if(id=='cel25')return P(0,0,0,[],[],{any:4,classic:.22});
 if(id=='me55c')return P(0,0,0,[],[],{any:3});
 if(id=='me55')return P(3,0,0,[o('Futuristic Rare',300),o('Special Illustration Rare',50),o('Illustration Rare',9),o('Double Rare',4),['Rare',1]],[],{pika:1,foil:1});
 if(['Base','Gym','Neo'].includes(y)&&id!='base6'){
  const e=['base1','base4','gym1','gym2','neo1'].includes(id);
  return P(e?5:7,3,0,[o('Rare Secret',72),o('Rare Shining',18),o('Rare Holo',3)],[],{e:e?2:0})}
 if(id=='base6')return P(6,3,1,[o('Rare Holo',3)]);
 if(y=='E-Card')return P(id=='ecard1'?4:5,2,1,[o('Rare Secret',36),o('Rare Holo',3)],[],{e:id=='ecard1'?1:0});
 if(y=='EX')return P(5,2,1,[o('Rare Holo Star',72),o('Rare Secret',72),o('Rare Holo EX',12),o('Rare Holo',3)]);
 if(['Diamond & Pearl','Platinum','HeartGold & SoulSilver'].includes(y))return P(5,3,1,[o('Rare Secret',72),o('Rare Shiny',36),o('LEGEND',18),o('Rare Holo LV.X',18),o('Rare Prime',9),o('Rare Holo',3)]);
 if(y=='Black & White')return P(5,3,1,[o('Rare Secret',72),o('Rare Ultra',18),o('Rare Holo EX',7),o('Rare Holo',4)],[o('Rare ACE',18),...(id=='bw11'?[['Radiant Collection',1]]:[])]);
 if(y=='XY')return P(5,3,1,[o('Rare Secret',72),o('Rare Ultra',18),o('Rare Holo EX',7),o('Rare BREAK',9),o('Rare Holo',4)],id=='g1'?[['Radiant Collection',1]]:[]);
 if(y=='Sun & Moon')return P(5,3,1,[o('Rare Secret',72),o('Rare Rainbow',60),o('Rare Ultra',18),o('Rare Holo GX',9),o('Rare Holo',5)],id=='sm115'?[o('Rare Secret',60),o('Rare Ultra',60),o('Rare Shiny GX',12),o('Rare Shiny',5)]:[o('Rare Shining',12),o('Rare Prism Star',12)]);
 if(y=='Sword & Shield'){
  const sub={swsh45:[o('Rare Secret',150),o('Rare Holo VMAX',40),o('Rare Holo V',30),o('Rare Shiny',5)]}[id]
   ||(['swsh9','swsh10','swsh11','swsh12'].includes(id)?[o('Rare Secret',140),o('Rare Ultra',60),o('Rare Holo VMAX',60),o('Rare Holo V',40),o('Trainer Gallery Rare Holo',13)]
   :id=='swsh12pt5'?[o('Rare Secret',120),o('Rare Holo VSTAR',45),o('Rare Ultra',45),o('Rare Holo VMAX',80),o('Rare Holo V',30),o('Trainer Gallery Rare Holo',6)]:[]);
  return P(5,3,1,[o('Rare Secret',90),o('Rare Rainbow',70),o('Rare Ultra',18),o('Rare Holo VMAX',22),o('Rare Holo VSTAR',22),o('Rare Holo V',8),o('Rare Holo',4)],[o('Amazing Rare',20),o('Radiant Rare',20),...sub],{subrev:sub.length})}
 const [d,ul,ir,si,h,ace]=SV[id]||[5,12,9,101,1260],rev=[o('Hyper Rare',h),o('Mega Hyper Rare',h),o('Black White Rare',h),o('Special Illustration Rare',si)];
 if(ir)rev.push(o('Illustration Rare',ir));
 if(id=='sv4pt5')rev.push(o('Shiny Ultra Rare',13),o('Shiny Rare',4));
 if(id=='me2pt5')rev.push(o('Mega Attack Rare',35));
 if(ace)rev.push(o('ACE SPEC Rare',ace));
 return P(4,3,2,[o('Ultra Rare',ul),o('Double Rare',d)],rev)}

// cards: the set's own. sub: cards of its gallery / vault, if any.
function openPack(s,cards,sub=[]){
 const r=recipe(s),out=[],pool={},subpool={};
 for(const c of cards)(pool[c.r]??=[]).push(c);for(const c of sub)(subpool[c.r]??=[]).push(c);
 const pick=a=>a[Math.random()*a.length|0],used=new Set();
 const take=(a,n,x={})=>{const left=a.filter(c=>!used.has(c.id));for(let i=0;i<n;i++){const l=left.length?left:a;if(!l.length)return;const c=pick(l);used.add(c.id);if(left.length)left.splice(left.indexOf(c),1);out.push({...c,...x})}};
 const first=(...k)=>k.map(x=>pool[x]).find(a=>a?.length)||cards;
 const roll=(table,src)=>{let u=Math.random();for(const [k,p] of table){if(!src(k)?.length)continue;if((u-=p)<0)return k}return null};
 if(r.any){let n=r.any;if(r.classic&&sub.length&&Math.random()<r.classic){n--;take(cards,n);take(sub,1)}else take(cards,n)}
 else{
  const x=r.foil?{foil:1}:{};
  take(first('Common','Uncommon'),r.c,x);take(first('Uncommon','Common'),r.u,x);
  if(r.e)take(first('Energy','Common'),r.e);
  if(r.pika)take(pool['Pikachu Rare']||[],1,x);
  if(r.extra)take(first('Rare'),1);
  // reverse holo slots; the last one can turn into something better
  const plain=['Common','Uncommon','Rare','Rare Holo'].flatMap(k=>pool[k]||[]);
  for(let i=0;i<r.rev;i++){
   const src=k=>r.subrev?((subpool[k]?.length&&subpool[k])||(/Amazing|Radiant/.test(k)?pool[k]:0)):sub.length?subpool[k]:pool[k];
   const k=i==r.rev-1?roll(r.reverse,src):null;
   if(k)take(src(k),1);else take(plain,1,{rev:1})}
  if(!r.norare){const k=roll(r.rare,k=>pool[k]);take(k?pool[k]:first('Rare','Rare Holo','Uncommon'),1,x)}
 }
 return out.map((c,i)=>[tier(c.r),i,c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2])}

// Boxes. packs: [[set, how many], ...]. promo: card ids. mix: the real assortment varies.
const SPECIAL=[
 ['UPC','30th Celebration Ultra-Premium Collection: Day',2026,[['me55',29],['me55c',1]]],
 ['UPC','30th Celebration Ultra-Premium Collection: Night',2026,[['me55',29],['me55c',1]]],
 ['UPC','Mega Charizard X ex Ultra-Premium Collection',2025,[['me2',4],['me1',4],['sv10',4],['sv9',3],['sv8',3]],[],1],
 ['UPC','Terapagos ex Ultra-Premium Collection',2024,[['sv7',4],['sv6',4],['sv5',4],['sv4',3],['sv3',3]],['svp-165','svp-164','svp-163'],1],
 ['UPC','151 Ultra-Premium Collection: Mew',2023,[['sv3pt5',16]],['svp-53','svp-52']],
 ['UPC','Charizard Ultra-Premium Collection',2022,[['swsh11',2],['swsh10',3],['swsh9',3],['swsh8',3],['swsh7',3],['swsh4',1],['swsh3',1]],['swshp-SWSH260','swshp-SWSH261','swshp-SWSH262'],1],
 ['UPC','Celebrations Ultra-Premium Collection',2021,[['cel25',17],['swsh7',2],['swsh6',2],['swsh5',2],['swsh4',2]],[],1],
 ['UPC','Zacian & Zamazenta Ultra-Premium Collection',2020,[['swsh4',4],['swsh3',4],['swsh2',4],['swsh1',4]],['swshp-SWSH076','swshp-SWSH077'],1],
 ['UPC','Hidden Fates Ultra-Premium Collection',2019,[['sm115',15]],['smp-SM103a','smp-SM104a']],
 ['SPC','Prismatic Evolutions Super-Premium Collection',2025,[['sv8pt5',15]]],
 ['SPC','Dragon Majesty Super-Premium Collection',2018,[['sm75',10]]],
 ['SPC','Shining Legends Super-Premium Collection: Ho-Oh',2017,[['sm35',10]],['smp-SM70']],
 ['SPC','Mew and Mewtwo Super-Premium Collection',2016,[['g1',10]],['xyp-XY126','xyp-XY125']],
 ['ETB','Sword & Shield Elite Trainer Box Plus',2020,[['swsh1',3],['swsh2',3],['swsh3',3],['swsh4',3]]],
 ['Other','30th Celebration Ditto Premium Collection',2026,[['me55',8]]],
 ['Other','30th Celebration Figure Collection',2026,[['me55',5]]],
 ['Other','30th Celebration Binder Collection',2026,[['me55',5]]],
 ['Other','30th Celebration ex Box',2026,[['me55',4]]],
 ['Other','30th Celebration ex Tin',2026,[['me55',4]]],
 ['Other','30th Celebration Poster Collection',2026,[['me55',3]]],
 ['Other','30th Celebration Mini Tin',2026,[['me55',2]]],
 ['Other','Ascended Heroes Mini Tin',2026,[['me2pt5',2]]],
 ['Other','Ascended Heroes Collection',2026,[['me2pt5',2]]],
 ['Other','Prismatic Evolutions Binder Collection',2025,[['sv8pt5',5]]],
 ['Other','Prismatic Evolutions Surprise Box',2025,[['sv8pt5',4]]],
 ['Other','Prismatic Evolutions Mini Tin',2025,[['sv8pt5',2]]],
 ['Other','151 Binder Collection',2023,[['sv3pt5',4]]],
 ['Other','151 Poster Collection',2023,[['sv3pt5',3]]],
 ['Other','151 Mini Tin',2023,[['sv3pt5',2]]],
 ['Other','Crown Zenith Mini Tin',2023,[['swsh12pt5',2]]],
 ['Other','Hidden Fates Tin',2019,[['sm115',4]]]
].map(([kind,name,year,packs,promo=[],mix=0])=>({kind,name,year,packs,promo,mix,set:packs[0][0]}));
const NOBOX=new Set('g1 dc1 dv1 det1 sm35 sm75 sm115 swsh35 swsh45 cel25 pgo swsh12pt5 sv3pt5 sv4pt5 sv6pt5 sv8pt5 zsv10pt5 rsv10pt5 me2pt5 me55 me55c'.split(' '));
function products(sets){
 const out=[...SPECIAL];
 for(const s of sets){
  if(s.nopack||s.sub)continue;
  const year=+s.date.slice(0,4),modern=/Scarlet|Mega/.test(s.series),small=s.series=='POP'||s.id.startsWith('mcd');
  const add=(kind,name,n,extra=[])=>out.push({kind,name:s.name+' '+name,year,packs:[[s.id,n],...extra],promo:[],mix:extra.length?1:0,set:s.id});
  if(!small&&!NOBOX.has(s.id))add('Box','Booster Box',36);
  if(s.id=='bw8')add('ETB','Elite Trainer Box',7);
  if(['XY','Sun & Moon','Sword & Shield'].includes(s.series)&&!['dc1','det1'].includes(s.id)){
   if(s.id=='cel25')add('ETB','Elite Trainer Box',10,[['swsh7',2],['swsh6',2],['swsh5',1]]);
   else add('ETB','Elite Trainer Box',NOBOX.has(s.id)?10:8)}
  if(modern&&s.id!='me55c'){add('ETB','Elite Trainer Box',9);add('ETB','Pokémon Center Elite Trainer Box',11);add('Other','Booster Bundle',6)}
  if(!small&&!NOBOX.has(s.id)&&year>=2014)add('Other','3-Pack Blister',3);
  if(!NOBOX.has(s.id)&&year>=2017)add('Other','Build & Battle Box',4)}
 return out.map((p,i)=>({...p,i,total:p.packs.reduce((a,x)=>a+x[1],0)}))}
if(typeof module!='undefined')module.exports={openPack,recipe,products,tier,HITS};
