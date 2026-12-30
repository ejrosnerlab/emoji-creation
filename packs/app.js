// If a picture is missing on one image server, try the other, then fall back to the card's text
window.retry=i=>{const a=i.dataset.alt;if(a&&!i.src.includes('scrydex')){i.src='https://images.scrydex.com/pokemon/'+a}else i.remove()};
{
const $=(q,e=document)=>e.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt()+';');
const view=$('#view'),stage=$('#stage'),zoom=$('#zoom');
const KEY='rip-packs-v1',blank=()=>({cards:{},sealed:[],opened:0,hits:[],mute:false});
let st=blank(),sets=[],byId={},prods=[],files={},ui={q:'',era:'All',kind:'Packs',sort:'new'};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{toast('Your phone is out of space, so progress was not saved.')};badge()};
const badge=()=>{$('#badge').hidden=!st.sealed.length;$('#badge').textContent=st.sealed.length};
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
const s1=(n,w)=>n.toLocaleString()+' '+w+(n==1?'':'s');

// ---- data
const load=id=>files[id]??=fetch(`data/${id}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>a.map(([k,n,r,num,s,l])=>{
 const b=byId[id].scry?`https://images.scrydex.com/pokemon/${id}-${k}/`:`https://images.pokemontcg.io/${id}/${k}`;
 return{id:id+'-'+k,set:id,n,r,num:num??k,s:s||b+(byId[id].scry?'small':'.png'),l:l||b+(byId[id].scry?'large':'_hires.png')}})).catch(e=>{delete files[id];throw e});
const subs=id=>sets.filter(s=>s.sub==id);
const full=async id=>{const [a,...b]=await Promise.all([load(id),...subs(id).map(s=>load(s.id))]);return[a,b.flat()]};
const cardById=async id=>(await load(id.slice(0,id.indexOf('-')))).find(c=>c.id==id);
const hue=id=>{let h=7;for(const c of id)h=(h*31+c.charCodeAt())%360;return h};

// ---- pieces
const url=u=>esc(String(u||'').replace(/["\\)]/g,''));
const packHTML=(id,v=0)=>{const s=byId[id];return`<div class="pack" style="--h:${hue(id)}"><i class="art" data-bg="${url(s.art[v%s.art.length])}"></i><i class="shine"></i><img class="logo" src="${url(s.logo)}" alt="" loading="lazy" onerror="this.remove()"><span class="nm">${esc(s.name)}</span></div>`};
const promoArt=id=>{const [a,...b]=id.split('-');return byId[a].scry?`https://images.scrydex.com/pokemon/${id}/small`:`https://images.pokemontcg.io/${a}/${b.join('-')}.png`};
const boxHTML=p=>{const s=byId[p.set];return`<div class="box" style="--h:${hue(p.name)}"><i class="art" data-bg="${url(p.promo[0]?promoArt(p.promo[0]):s.art[p.i%s.art.length])}"></i><img class="logo" src="${url(s.logo)}" alt="" loading="lazy" onerror="this.remove()"><span class="tag">${p.kind=='Other'||p.kind=='Box'?s1(p.total,'pack'):p.kind+' · '+s1(p.total,'pack')}</span></div>`};
const isFoil=c=>c.rev||c.foil||tier(c.r)>=2;
// The text sits under the picture, so a card still reads if its picture can't load
const cardHTML=(c,x='',big)=>`<span class="card ${isFoil(c)?'foil':''} ${x}"><span class="fb"><b>${esc(c.n)}</b>${esc(c.r)}<br>${esc(byId[c.set].name)} ${esc(c.num)}</span><img src="${url(c.s)}" alt="${esc(c.n)}" ${big?'':'loading="lazy"'} draggable="false" data-alt="${esc(c.id)}/small" onerror="retry(this)">${big?`<img class="big" src="${url(c.l)}" alt="" draggable="false" data-alt="${esc(c.id)}/large" onerror="retry(this)">`:''}`;
const tile=(c,extra='',cls='')=>`<button class="card" style="overflow:visible;background:none" data-zoom="${esc(c.id)}">${cardHTML(c,cls)}</span>${extra}</button>`;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.style.backgroundImage=`url("${e.target.dataset.bg}")`;io.unobserve(e.target)}}),{rootMargin:'300px'});
const art=(el=view)=>el.querySelectorAll('[data-bg]').forEach(e=>io.observe(e));

// ---- sound
let ac;const sound=k=>{if(st.mute)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const t=ac.currentTime;
 if(k=='rip'){const n=ac.sampleRate*.35,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)*(Math.random()>.35?1:.2);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='highpass';f.frequency.value=1800;g.gain.value=.25;s.buffer=b;s.connect(f).connect(g).connect(ac.destination);s.start();return}
 (k=='flip'?[420]:k==5?[523,659,784,1047,1319]:k==4?[523,659,784,1047]:[659,880]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),a=t+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(k=='flip'?.04:.12,a);g.gain.exponentialRampToValueAtTime(.001,a+(k=='flip'?.06:.4));o.connect(g).connect(ac.destination);o.start(a);o.stop(a+.45)})}catch{}};
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};

// ---- shop
const KINDS={Packs:'Packs',ETB:'ETBs',UPC:'UPCs',SPC:'SPCs',Box:'Booster boxes',Other:'Tins & more'};
const eraOf=s=>/^(Base|Gym|Neo|E-Card)$/.test(s.series)||s.id=='base6'?'Vintage':/POP/.test(s.series)||s.id.startsWith('mcd')?'POP & McDonald’s':s.series;
function shop(){
 const eras=['All',...new Set(sets.filter(s=>!s.nopack&&!s.sub).map(eraOf).reverse())];
 view.innerHTML=`<header class="top"><h1>Rip Packs</h1><p>Every pack is free. Pick one and rip it.</p>
 <input type="search" id="q" placeholder="Search sets, like Evolving Skies" aria-label="Search sets and boxes" value="${esc(ui.q)}">
 <div class="chips" id="kinds">${Object.entries(KINDS).map(([k,v])=>`<button data-k="${k}">${v}</button>`).join('')}</div>
 <div class="row"><select id="era" class="grow" style="width:auto" aria-label="Era">${eras.map(e=>`<option ${e==ui.era?'selected':''} value="${esc(e)}">${e=='All'?'All eras':esc(e)}</option>`).join('')}</select>
 <select id="sort" class="grow" style="width:auto" aria-label="Order"><option value="new">Newest first</option><option value="old" ${ui.sort=='old'?'selected':''}>Oldest first</option></select><button class="btn" id="lucky">Surprise me</button></div></header>
 <div class="shelf" id="shelf"></div>
 <p class="note">Unofficial fan game, not made or approved by The Pokémon Company or Nintendo. No real money and no real cards. Pack contents and odds are estimates.</p>`;
 $('#q').oninput=e=>{ui.q=e.target.value;list()};$('#era').onchange=e=>{ui.era=e.target.value;list()};$('#sort').onchange=e=>{ui.sort=e.target.value;list()};
 $('#kinds').onclick=e=>{const k=e.target.dataset.k;if(k){ui.kind=k;list()}};
 $('#lucky').onclick=()=>{const a=shown();if(a.length)location.hash=a[Math.random()*a.length|0].href};
 list()}
function shown(){
 const q=ui.q.trim().toLowerCase(),ok=(s,n)=>(ui.era=='All'||eraOf(s)==ui.era)&&(!q||q.split(/\s+/).every(w=>(n+' '+s.series+' '+s.date.slice(0,4)).toLowerCase().includes(w)));
 const a=ui.kind=='Packs'?sets.filter(s=>!s.nopack&&!s.sub&&ok(s,s.name)).map(s=>({href:'pack-'+s.id,d:s.date,s})):
  prods.filter(p=>p.kind==ui.kind&&ok(byId[p.set],p.name)).map(p=>({href:'box-'+p.i,d:p.year+byId[p.set].date,p}));
 return a.sort((x,y)=>(x.d<y.d?1:x.d>y.d?-1:0)*(ui.sort=='new'?1:-1))}
function list(){
 document.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==ui.kind));
 $('#shelf').innerHTML=shown().map(({href,s,p})=>`<a class="item" href="#${href}">${s?packHTML(s.id)+`<b>${esc(s.name)}</b><small>${s.date.slice(0,4)}</small>`:boxHTML(p)+`<b>${esc(p.name)}</b><small>${p.year}</small>`}</a>`).join('')||'<p style="color:#fff;grid-column:1/-1">Nothing matches. Try another search, era or type.</p>';art()}

// ---- one product
async function product(p){
 const single=!p.packs[1]&&p.kind=='Pack',s=byId[p.set];
 view.innerHTML=`<p class="load">Opening the shelf…</p>`;const here=location.hash;
 const promo=await Promise.all(p.promo.map(cardById)),[a,b]=await full(p.set);if(location.hash!=here)return;
 const have=k=>[...a,...b].some(c=>c.r==k),r=recipe(s),odd={};
 for(const [k,x] of [...r.rare,...r.reverse])if(have(k)&&tier(k)>1&&x<1)odd[k]=(odd[k]||0)+x;
 const boxes=single?[]:p.packs.map(([id,n])=>`<li>${s1(n,'pack')} of ${esc(byId[id].name)}</li>`);
 view.innerHTML=`<div class="top"><a class="btn alt" style="justify-self:start" href="#shop">Back to shop</a></div><div class="prod"><div>${single?packHTML(s.id):boxHTML(p)}</div>
 <div class="panel"><div><h1>${esc(p.name)}</h1><p>${p.year} · ${single?s1(a.length+b.length,'card')+' to collect':s1(p.total,'pack')+' inside'}</p></div>
 ${single?`<div class="row">${[1,5,10,36].map(n=>`<button class="btn grow ${n>1?'alt':''}" data-buy="${n}">${n==1?'Open a pack':'Get '+n}</button>`).join('')}</div>`
 :`<button class="btn" data-buy="1">Open this box</button><ul>${boxes.join('')}${promo.filter(Boolean).map(c=>`<li>Promo: ${esc(c.n)}</li>`).join('')}</ul>${p.mix?'<small>The real box came with a changing mix of sets. This is a typical one.</small>':''}`}
 ${promo.some(Boolean)?`<div class="cards">${promo.filter(Boolean).map(c=>tile(c)).join('')}</div>`:''}
 ${Object.keys(odd).length?`<h2>Chance per ${single?'pack':esc(s.name)+' pack'}</h2><div class="odds">${Object.entries(odd).sort((x,y)=>y[1]-x[1]).map(([k,x])=>`<div><span>${esc(k)}</span><b>1 in ${Math.round(1/x).toLocaleString()}</b></div>`).join('')}</div>`:''}
 <a class="btn alt" href="#binder-${s.id}">See this set in your binder</a></div></div>`;art();
 view.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(p,+b.dataset.buy,promo.filter(Boolean)))}
function buy(p,n,promo){
 const add=[];for(let i=0;i<n;i++)for(const [id,k] of p.packs)for(let j=0;j<k;j++)add.push(id);
 if(st.sealed.length+add.length>1000)return toast('You have too many sealed packs. Open some first.');
 st.sealed.push(...add);for(const c of promo)gain(c);save();
 if(add.length==1){location.hash='sealed';return openAt(st.sealed.length-1)}
 location.hash='sealed';toast(s1(add.length,'pack')+(promo.length?' and '+s1(promo.length,'promo card'):'')+' added. Tap one to rip it.')}
const gain=c=>{const isNew=!st.cards[c.id];st.cards[c.id]=(st.cards[c.id]||0)+1;if(tier(c.r)>=4){st.hits.unshift(c.id);st.hits.length=Math.min(st.hits.length,60)}return isNew};

// ---- sealed packs
function sealed(){
 const n=st.sealed.length;
 view.innerHTML=`<header class="top"><h1>My packs</h1><p>${n?s1(n,'sealed pack')+'. Tap any pack to rip it.':'You have no sealed packs yet.'}</p><div class="row">${n>1?`<button class="btn" id="all">Rip all ${n}</button>`:''}<a class="btn ${n>1?'alt':''}" href="#shop">${n?'Get more':'Go to the shop'}</a></div></header>
 <div class="shelf" style="grid-template-columns:repeat(auto-fill,minmax(98px,1fr))">${st.sealed.map((id,i)=>`<button class="item none" style="padding:0;contain-intrinsic-size:auto 180px" data-open="${i}" aria-label="Open ${esc(byId[id].name)} pack">${packHTML(id,i)}</button>`).join('')}</div>`;art();
 if($('#all'))$('#all').onclick=ripAll;view.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openAt(+b.dataset.open))}
async function pull(id){const [a,b]=await full(id);return openPack(byId[id],a,b)}
const closeStage=()=>{stage.hidden=true;stage.innerHTML='';document.body.style.overflow='';route()};
const bar=t=>`<div class="bar"><button class="ib" data-x>Close</button><b>${t}</b><button class="ib" data-m>${st.mute?'Sound off':'Sound on'}</button></div>`;
const wire=()=>{stage.scrollTop=0;$('[data-x]',stage).onclick=closeStage;$('[data-m]',stage).onclick=e=>{st.mute=!st.mute;save();e.target.textContent=st.mute?'Sound off':'Sound on'}};
let busy=false;
async function openAt(i){
 const id=st.sealed[i];if(!id||busy)return;busy=true;let cards;
 try{cards=await pull(id)}catch{return toast('Could not load that set. Check your connection and try again.')}finally{busy=false}
 stage.hidden=false;document.body.style.overflow='hidden';
 stage.innerHTML=bar(esc(byId[id].name))+`<div class="mid"><button class="rip" aria-label="Rip the pack open"><div class="frame"></div><div class="half a">${packHTML(id,i)}</div><div class="half b">${packHTML(id,i)}</div></button><p>Swipe across the pack, or tap it, to rip it open</p></div>`;
 art(stage);wire();cards.forEach(c=>{new Image().src=c.s});
 const rip=$('.rip',stage);let x0=null,done=false;
 const go=()=>{if(done)return;done=true;
  // the pack only counts as opened, and the cards as yours, at the moment it is ripped
  st.sealed.splice(i,1);st.opened++;const fresh=cards.map(gain);save();
  sound('rip');buzz(40);rip.classList.add('open');setTimeout(()=>{if(!stage.hidden)reveal(id,cards,fresh)},620)};
 rip.onpointerdown=e=>x0=e.clientX;rip.onpointermove=e=>{if(x0!=null&&Math.abs(e.clientX-x0)>60)go()};rip.onclick=go}
function reveal(id,cards,fresh){
 let i=0,lock=false;
 const draw=()=>{
  if(i>=cards.length)return summary(id,cards,fresh);
  const c=cards[i],t=tier(c.r),hide=t>=3;lock=false;
  stage.innerHTML=bar(`${i+1} of ${cards.length}`)+`<div class="mid"><button class="show glow${t}" aria-label="${hide?'Flip the card':'Next card'}"><span class="in ${hide?'back':''}" style="display:block">${cardHTML(c,'t'+t,1)}</span><span class="rear"></span></span></button><div class="cap" aria-live="polite">${hide?'<b>Something good…</b>Tap to flip':cap(c)}</div></div><div class="bar"><span></span><button class="ib" data-skip>Skip to all cards</button></div>`;
  wire();$('[data-skip]',stage).onclick=()=>summary(id,cards,fresh);
  const el=$('.show',stage),inn=$('.in',el);let down=null,moved=0;
  const act=()=>{if(lock)return;
   if(inn.classList.contains('back')){inn.classList.remove('back');$('.cap',stage).innerHTML=cap(c);sound(t);buzz(t>4?[40,40,120]:40);if(t>4)burst();lock=true;setTimeout(()=>lock=false,450);return}
   lock=true;sound('flip');el.style.setProperty('--gx',(moved>0?120:-120)+'%');el.classList.add('go');i++;setTimeout(()=>{if(!stage.hidden)draw()},180)};
  const tilt=e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,k=$('.card',el);k.style.setProperty('--fx',x*100+'%');k.style.setProperty('--fy',y*100+'%')};
  el.onpointerdown=e=>{down=e.clientX;moved=0;el.setPointerCapture?.(e.pointerId)};el.onpointermove=e=>{tilt(e);if(down!=null){moved=e.clientX-down;if(!inn.classList.contains('back'))el.style.transform=`translateX(${moved}px) rotate(${moved/18}deg)`}};
  el.onpointerup=el.onpointercancel=()=>{down=null;el.style.transform=''};el.onclick=act;el.focus({preventScroll:true})};
 const cap=c=>`<b>${esc(c.n)}</b>${c.rev?'Reverse holo · ':''}${esc(c.r)}${fresh[cards.indexOf(c)]?' · New!':''}`;
 draw()}
function burst(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<26;i++){const d=document.createElement('i'),a=Math.random()*6.28,r=140+Math.random()*220;d.style.cssText=`position:absolute;left:50%;top:42%;width:10px;height:14px;pointer-events:none;background:${['#ffd43b','#ff6b8a','#7fd3ff','#fff'][i%4]}`;stage.append(d);d.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+90}px) rotate(${r*3}deg)`,opacity:0}],{duration:1000+Math.random()*500,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>d.remove()}}
const byBest=(a,f)=>a.map((c,i)=>[c,f[i]]).sort((x,y)=>tier(y[0].r)-tier(x[0].r));
function summary(id,cards,fresh){
 const next=st.sealed.lastIndexOf(id),j=next>=0?next:st.sealed.length-1;
 stage.innerHTML=bar('Your pack')+`<div class="sum"><p>${s1(fresh.filter(Boolean).length,'new card')} for your binder</p><div class="cards">${byBest(cards,fresh).map(([c,f])=>tile(c,f?'<span class="new">New</span>':'','t'+tier(c.r))).join('')}</div>
 <div class="row">${j>=0?`<button class="btn grow" id="nx">Next pack (${st.sealed.length} left)</button>`:`<button class="btn grow" id="again">Open another ${esc(byId[id].name)}</button>`}<button class="btn alt grow" id="dn">Done</button></div></div>`;
 wire();$('#dn').onclick=closeStage;
 if($('#nx'))$('#nx').onclick=()=>openAt(j);if($('#again'))$('#again').onclick=()=>{st.sealed.push(id);save();openAt(st.sealed.length-1)}}
async function ripAll(){
 if(busy)return;busy=true;const ids=[...st.sealed];
 try{await Promise.all([...new Set(ids)].map(full))}catch{busy=false;return toast('Could not load the sets. Check your connection and try again.')}
 const cards=(await Promise.all(ids.map(pull))).flat();st.sealed=[];st.opened+=ids.length;const fresh=cards.map(gain);save();busy=false;sound('rip');
 const best=byBest(cards,fresh),hits=best.filter(x=>tier(x[0].r)>=3);
 stage.hidden=false;document.body.style.overflow='hidden';
 stage.innerHTML=bar(s1(ids.length,'pack')+' ripped')+`<div class="sum"><div><h1>${hits.length?s1(hits.length,'hit'):'No hits this time'}</h1><p>${s1(cards.length,'card')} added, ${fresh.filter(Boolean).length} new.${best.length>150&&hits.length>150?' Showing the best 150.':''}</p></div><div class="cards">${(hits.length?hits:best).slice(0,150).map(([c,f])=>tile(c,f?'<span class="new">New</span>':'','t'+tier(c.r))).join('')}</div><button class="btn" id="dn">Done</button></div>`;
 wire();$('#dn').onclick=closeStage;if(hits.some(x=>tier(x[0].r)>4)){sound(5);burst()}}

// ---- binder
const ownedIn=()=>{const m={};for(const k in st.cards){const i=k.slice(0,k.indexOf('-'));m[i]=(m[i]||0)+1}return m};
async function binder(){
 const own=ownedIn(),n=Object.keys(st.cards).length,tot=Object.values(st.cards).reduce((a,b)=>a+b,0),here=location.hash;
 const mine=sets.filter(s=>!s.sub).map(s=>{const g=[s,...subs(s.id)];return[s,g.reduce((a,x)=>a+(own[x.id]||0),0),g.reduce((a,x)=>a+x.n,0)]}).filter(x=>x[1]).reverse();
 const hits=(await Promise.all(st.hits.slice(0,12).map(h=>cardById(h).catch(()=>null)))).filter(Boolean);if(location.hash!=here)return;
 view.innerHTML=`<header class="top"><h1>Binder</h1><p>${n?`${s1(st.opened,'pack')} opened, ${s1(tot,'card')} pulled, ${n.toLocaleString()} different.`:'Cards you pull are kept here. Open a pack to start.'}</p>${n?'':'<a class="btn" style="justify-self:start" href="#shop">Go to the shop</a>'}</header>
 ${hits.length?`<h2 class="sec" style="margin-top:0">Latest big hits</h2><div class="cards">${hits.map(c=>tile(c)).join('')}</div>`:''}
 ${mine.length?`<h2 class="sec">Your sets</h2><div class="shelf">${mine.map(([s,a,b])=>`<a class="item" style="contain-intrinsic-size:auto 130px" href="#binder-${s.id}"><img src="${url(s.logo)}" alt="" loading="lazy" style="height:56px;width:100%;object-fit:contain" onerror="this.remove()"><b>${esc(s.name)}</b><small>${a} of ${b}</small><span style="height:8px;border-radius:4px;background:linear-gradient(90deg,var(--sky) ${a/b*100}%,#d5e2ee 0)"></span></a>`).join('')}</div>`:''}
 <details style="margin-top:22px"><summary>Back up or move your binder</summary><div class="row"><button class="btn alt" id="exp">Save a backup file</button><label class="btn alt">Load a backup<input type="file" id="imp" accept=".json,application/json" style="position:absolute;opacity:0;width:1px"></label><button class="btn alt" id="wipe">Erase everything</button></div><p style="margin-top:8px">Your cards are saved only on this device.</p></details>`;
 $('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st)],{type:'application/json'}));a.download='rip-packs-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
 $('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.cards||typeof d.cards!='object')throw 0;
  const cards={};for(const [k,v] of Object.entries(d.cards))if(byId[k.slice(0,k.indexOf('-'))]&&v>0)cards[k]=+v|0;
  st={...blank(),cards,sealed:(d.sealed||[]).filter(i=>byId[i]),opened:+d.opened||0,hits:(d.hits||[]).filter(h=>cards[h]),mute:!!d.mute};save();binder();toast('Backup loaded.')}catch{toast('That file is not a Rip Packs backup.')}};
 let sure=0;$('#wipe').onclick=e=>{if(!sure++){e.target.textContent='Tap again to erase';return}st=blank();save();binder()}}
async function binderSet(id){
 const here=location.hash;view.innerHTML='<p class="load">Opening your binder…</p>';const [a,b]=await full(id);if(location.hash!=here)return;const all=[...a,...b],own=all.filter(c=>st.cards[c.id]).length,s=byId[id];
 view.innerHTML=`<header class="top"><div class="row"><a class="btn alt" href="#binder">All sets</a>${s.nopack?'':`<a class="btn" href="#pack-${id}">Open packs</a>`}</div><h1>${esc(s.name)}</h1><p>${own} of ${all.length} collected</p></header><div class="cards">${all.map(c=>st.cards[c.id]?tile(c,st.cards[c.id]>1?`<span class="cnt">×${st.cards[c.id]}</span>`:''):`<span class="card miss"><b>${esc(c.num)}</b>${esc(c.n)}</span>`).join('')}</div>`}

// ---- zoom
let back;
async function showCard(id){const c=await cardById(id);if(!c)return;back=document.activeElement;zoom.hidden=false;
 zoom.innerHTML=`${cardHTML(c,'',1)}</span><div><b style="font-size:20px">${esc(c.n)}</b><br>${esc(c.r)} · ${esc(byId[c.set].name)} ${esc(c.num)}${st.cards[c.id]?' · You have '+st.cards[c.id]:''}</div><button class="ib">Close</button>`;
 $('.ib',zoom).focus();const k=$('.card',zoom);k.onpointermove=e=>{const r=k.getBoundingClientRect();k.style.setProperty('--fx',(e.clientX-r.left)/r.width*100+'%');k.style.setProperty('--fy',(e.clientY-r.top)/r.height*100+'%')}}
zoom.onclick=e=>{if(!e.target.closest('.card'))hideZoom()};const hideZoom=()=>{zoom.hidden=true;zoom.innerHTML='';back?.focus?.()};
document.addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');if(z)showCard(z.dataset.zoom).catch(()=>toast('Could not load that card.'))});
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;if(!zoom.hidden)hideZoom();else if(!stage.hidden)closeStage()});

// ---- pages
let last;
async function route(){
 if(!sets.length)return;const h=location.hash.slice(1)||'shop',i=h.indexOf('-'),page=i<0?h:h.slice(0,i),arg=i<0?'':h.slice(i+1);
 if(h!=last){scrollTo(0,0);last=h}
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash=='#'+({pack:'shop',box:'shop'}[page]||page);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 try{
  if(page=='pack'&&byId[arg]&&!byId[arg].nopack&&!byId[arg].sub){const s=byId[arg];await product({kind:'Pack',name:s.name,year:s.date.slice(0,4),packs:[[arg,1]],promo:[],set:arg,total:1,i:0})}
  else if(page=='box'&&prods[arg])await product(prods[arg]);
  else if(page=='sealed')sealed();else if(page=='binder')arg&&byId[arg]?await binderSet(arg):await binder();else shop();
 }catch(e){console.error(e);view.innerHTML='<p class="load">This page could not load. Check your connection.</p><p style="text-align:center;margin-top:16px"><button class="btn" onclick="location.reload()">Try again</button></p>'}}
addEventListener('hashchange',()=>{if(!stage.hidden&&location.hash!='#sealed'){stage.hidden=true;stage.innerHTML='';document.body.style.overflow=''}if(!zoom.hidden)hideZoom();route()});
fetch('data/sets.json').then(r=>r.json()).then(d=>{sets=d;byId=Object.fromEntries(d.map(s=>[s.id,s]));prods=products(d);st.sealed=st.sealed.filter(i=>byId[i]);badge();route()})
 .catch(()=>view.innerHTML='<p class="load">The sets could not load. Check your connection and reopen the game.</p>');
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
