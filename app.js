(()=>{
'use strict';

const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const daysAgo=k=>{const [y,m,d]=k.split('-').map(Number);return Math.round((new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())-new Date(y,m-1,d))/864e5)};
const ls={get(k,d){try{const v=localStorage.getItem('dolap.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('dolap.'+k,JSON.stringify(v))}catch{}}};

/* ---------- sabit veriler ---------- */
const RENK=[ // ad, hex, nötr mü
['Siyah','#1b1b1d',1],['Beyaz','#f5f5f2',1],['Ekru','#ece4d2',1],['Bej','#cdb894',1],['Gri','#8f9296',1],['Antrasit','#3c3f44',1],
['Lacivert','#1f2a48',1],['Kot mavisi','#4a6a91',1],['Kahverengi','#6b4430',1],['Haki','#7d7a52',1],['Taba','#a0622d',0],
['Mavi','#2f6fd0',0],['Açık mavi','#9cc3e6',0],['Turkuaz','#1aa6a6',0],['Yeşil','#2e8b57',0],['Zeytin','#5b6234',0],
['Bordo','#6e1f2e',0],['Kırmızı','#c8292f',0],['Pembe','#e98aa6',0],['Lila','#b9a2d8',0],['Mor','#6a3d8f',0],
['Sarı','#f0c419',0],['Hardal','#c89b2c',0],['Turuncu','#ee7a2a',0]];
const RMAP=Object.fromEntries(RENK.map(r=>[r[0],{ad:r[0],hex:r[1],notr:!!r[2]}]));
const TUR=[ // ad, bölüm, kalınlık 1-3, tarz 1 rahat 2 günlük şık 3 resmi
['Tişört','ust',1,1],['Polo','ust',1,2],['Gömlek','ust',1,2],['Bluz','ust',1,2],['Tunik','ust',1,2],['Body','ust',1,2],['Kazak','ust',2,2],['Sweatshirt','ust',2,1],['Hırka','ust',2,2],
['Kot','alt',2,1],['Pantolon','alt',2,2],['Kumaş pantolon','alt',2,3],['Eşofman altı','alt',2,1],['Şort','alt',1,1],['Etek','alt',1,2],['Mini etek','alt',1,1],['Tayt','alt',2,1],
['Elbise','tek',1,2],['Triko elbise','tek',2,2],['Abiye','tek',1,3],['Tulum','tek',2,1],
['Ceket','dis',1,2],['Blazer','dis',1,3],['Yağmurluk','dis',1,1],['Trençkot','dis',2,2],['Mont','dis',3,1],['Kaban','dis',3,2],
['Spor ayakkabı','ayak',1,1],['Ayakkabı','ayak',2,2],['Klasik ayakkabı','ayak',2,3],['Bot','ayak',3,1],['Çizme','ayak',3,2],['Topuklu','ayak',1,3],['Babet','ayak',1,2],['Sandalet','ayak',1,1],
['Çanta','canta',1,2],['Sırt çantası','canta',1,1],['Atkı','aks',2,1],['Şal','aks',2,2],['Bere','aks',2,1],['Kravat','aks',1,3],['Kemer','aks',1,2],['Şapka','aks',1,1]];
const TMAP=Object.fromEntries(TUR.map(t=>[t[0],{ad:t[0],slot:t[1],k:t[2],tarz:t[3]}]));
const SLOTAD={ust:'Üstler',alt:'Altlar',tek:'Elbise ve tulumlar',dis:'Dış giyim',ayak:'Ayakkabılar',canta:'Çantalar',aks:'Aksesuarlar'};
const KAL=['İnce','Orta','Kalın'],TARZ=['Rahat','Günlük şık','Resmi'];
const Q={
 ruh:[['enerjik','Enerjik'],['sakin','Sakin'],['yorgun','Yorgun'],['keyifsiz','Biraz keyifsiz'],['ozguven','Özgüvenli']],
 plan:[['ders','Ders / ofis'],['toplanti','Toplantı / konferans'],['rahat','Rahat bir gün'],['disari','Dışarıda çok vakit'],['davet','Akşam davet']],
 gor:[['sade','Sade'],['renkli','Renkli'],['sik','Şık'],['rahat','Rahat']]};
const BANDS=[['donuk','Dondurucu (0° altı)',-4],['soguk','Soğuk (0–7°)',4],['serin','Serin (8–15°)',11],['ilik','Ilık (16–23°)',19],['sicak','Sıcak (24° üstü)',28]];
const FLAGS=[['yagmur','Yağmurlu'],['kar','Karlı'],['ruzgar','Rüzgarlı']];
const MOODCOL={enerjik:['Turuncu','Kırmızı','Sarı'],sakin:['Lacivert','Haki','Ekru'],yorgun:['Gri','Lacivert','Bej'],keyifsiz:['Sarı','Açık mavi','Pembe'],ozguven:['Siyah','Bordo','Beyaz']};
const MOODWHY={enerjik:'Enerjin yüksek; canlı bir renk bunu taşır.',sakin:'Sakin bir gün için yumuşak ve uyumlu tonlar.',yorgun:'Yorgun bir günde rahat ve az düşündüren parçalar.',keyifsiz:'Keyifsiz bir günde tek bir neşeli renk iyi gelir.',ozguven:'Koyu ve net bir kontrast güçlü durur.'};

/* ---------- renk yardımcıları ---------- */
function hsl(hex){const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h,s,l}}
function nearest(r,g,b){let best=null,bd=1e9;for(const [ad,hex] of RENK){const n=parseInt(hex.slice(1),16),dr=r-(n>>16&255),dg=g-(n>>8&255),db=b-(n&255),d=2*dr*dr+4*dg*dg+3*db*db;if(d<bd){bd=d;best=ad}}return best}
const hueD=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
function renkOf(it){return RMAP[it.renk]||RMAP.Gri}

/* ---------- çizimler ---------- */
const SHAPE={
 ust:'M30 12 L42 8 Q50 16 58 8 L70 12 L88 30 L77 41 L70 35 L70 92 L30 92 L30 35 L23 41 L12 30 Z',
 alt:'M28 8 H72 L78 92 H56 L50 38 L44 92 H22 Z',
 tek:'M38 6 H62 L60 28 L78 92 H22 L40 28 Z',
 dis:'M30 6 L42 4 L50 18 L58 4 L70 6 L90 30 L90 72 L79 72 L77 42 L75 96 H25 L23 42 L21 72 L10 72 L10 30 Z',
 ayak:'M8 64 Q10 42 24 42 L40 44 Q48 58 66 60 L88 64 Q95 68 92 78 H8 Z',
 canta:'M30 40 Q30 18 50 18 Q70 18 70 40 L64 40 Q64 26 50 26 Q36 26 36 40 Z M18 40 H82 L78 88 H22 Z',
 aks:'M20 22 Q50 36 80 22 L80 36 Q50 50 20 36 Z M58 38 L70 38 L74 88 L60 88 Z'};
function svgOf(slot,hex){return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" style="fill:var(--card)"/><path d="${SHAPE[slot]||SHAPE.ust}" fill="${hex}" stroke="rgba(0,0,0,.28)" stroke-width="1.5" stroke-linejoin="round"/></svg>`}

/* ---------- depolama (IndexedDB, yalnızca bu cihaz) ---------- */
let dbp=null,memOnly=false,mem=new Map();
function openDB(){if(!dbp)dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('dolap',1);r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});return dbp}
async function store(mode,fn){const db=await openDB();return new Promise((res,rej)=>{const t=db.transaction('items',mode),s=t.objectStore('items'),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})}
const DB={
 async all(){if(memOnly)return[...mem.values()];try{return await store('readonly',s=>s.getAll())||[]}catch{memOnly=true;$('storeWarn').hidden=false;return[...mem.values()]}},
 async put(it){mem.set(it.id,it);if(memOnly)return;try{await store('readwrite',s=>s.put(it))}catch{memOnly=true;$('storeWarn').hidden=false}},
 async del(id){mem.delete(id);if(memOnly)return;try{await store('readwrite',s=>s.delete(id))}catch{}}};
try{navigator.storage?.persist?.()}catch{}

let items=[];const urls=new Map();
function imgOf(it){if(!it.blob)return svgOf(TMAP[it.tur]?.slot,renkOf(it).hex);let u=urls.get(it.id);if(!u){u=URL.createObjectURL(it.blob);urls.set(it.id,u)}return `<img src="${u}" alt="${esc(it.ad||it.tur)}">`}
const slotOf=it=>TMAP[it.tur]?.slot||'ust';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- fotoğraf işleme ---------- */
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),2000)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
async function prep(file){
 const im=await loadImg(file),w=im.naturalWidth,h=im.naturalHeight,sc=Math.min(1,800/Math.max(w,h));
 const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));
 const s=document.createElement('canvas');s.width=s.height=40;const x=s.getContext('2d',{willReadFrequently:true});
 x.drawImage(im,w*.25,h*.25,w*.5,h*.5,0,0,40,40);const d=x.getImageData(0,0,40,40).data,bk={};
 for(let i=0;i<d.length;i+=4){const k=(d[i]>>5)+'-'+(d[i+1]>>5)+'-'+(d[i+2]>>5),b=bk[k]||(bk[k]=[0,0,0,0]);b[0]+=d[i];b[1]+=d[i+1];b[2]+=d[i+2];b[3]++}
 const top=Object.values(bk).sort((a,b)=>b[3]-a[3])[0];
 return{blob,renk:top?nearest(top[0]/top[3],top[1]/top[3],top[2]/top[3]):'Gri'};
}

/* ---------- kıyafet formu ---------- */
let queue=[],cur=null,curNew=false;
function chipRow(el,list,val,on){el.innerHTML=list.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${v===val}">${esc(t)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v)}}
function drawSheet(){
 const it=cur;$('shImg').innerHTML=imgOf(it);$('shTitle').textContent=curNew?'Yeni kıyafet':(it.ad||it.tur);
 $('shStep').textContent=curNew&&queue.total>1?`${queue.total-queue.length} / ${queue.total}`:'';
 chipRow($('shTur'),TUR.map(t=>[t[0],t[0]]),it.tur,v=>{it.tur=v;if(curNew){it.k=TMAP[v].k;it.tarz=TMAP[v].tarz;drawKT()}if(!it.blob)$('shImg').innerHTML=imgOf(it)});
 const r=$('shRenk');r.innerHTML=RENK.map(([ad,hex])=>`<button type="button" class="sw2" style="background:${hex}" data-v="${esc(ad)}" aria-label="${esc(ad)}" aria-pressed="${ad===it.renk}"></button>`).join('');
 r.onclick=e=>{const b=e.target.closest('button');if(!b)return;r.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));it.renk=b.dataset.v;$('shRenkAd').textContent=it.renk;if(!it.blob)$('shImg').innerHTML=imgOf(it)};
 $('shRenkAd').textContent=(it.renk||'')+(curNew&&it.blob?' (fotoğraftan bulundu, yanlışsa değiştir)':'');
 drawKT();$('shAd').value=it.ad||'';$('shDel').hidden=curNew;$('shMsg').textContent='';
}
function drawKT(){chipRow($('shKal'),KAL.map((t,i)=>[String(i+1),t]),String(cur.k),v=>cur.k=+v);chipRow($('shTarz'),TARZ.map((t,i)=>[String(i+1),t]),String(cur.tarz),v=>cur.tarz=+v)}
function openSheet(it,isNew){cur=it;curNew=isNew;drawSheet();$('sheet').hidden=false;$('shSave').focus()}
function closeSheet(){$('sheet').hidden=true;cur=null}
function nextInQueue(){if(queue.length){openSheet(queue.shift(),true)}else{closeSheet();renderAll()}}
$('shSave').onclick=async()=>{if(!cur.tur){$('shMsg').textContent='Önce ne olduğunu seç.';return}cur.ad=$('shAd').value.trim();await DB.put(cur);if(curNew)items.push(cur);curNew?nextInQueue():(closeSheet(),renderAll())};
$('shSkip').onclick=()=>{curNew?nextInQueue():closeSheet()};
let delArm=0;$('shDel').onclick=async()=>{if(Date.now()-delArm>4000){delArm=Date.now();$('shMsg').textContent='Silmek için Sil\'e bir kez daha dokun.';return}await DB.del(cur.id);items=items.filter(x=>x.id!==cur.id);closeSheet();renderAll()};
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('shSkip').click()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').hidden)$('shSkip').click()});
$('pick').onchange=async e=>{
 const files=[...e.target.files];e.target.value='';if(!files.length)return;
 $('countLine').textContent='Fotoğraflar hazırlanıyor…';queue=[];
 for(const f of files){try{const p=await prep(f);queue.push({id:uid(),blob:p.blob,renk:p.renk,tur:'',k:2,tarz:2,ad:'',worn:[],eklendi:dkey()})}catch{}}
 queue.total=queue.length;renderCount();
 if(!queue.length){$('countLine').textContent='Fotoğraf açılamadı, başka bir fotoğraf dene.';return}
 nextInQueue();
};

/* ---------- dolap görünümü ---------- */
let fslot='hepsi';
function renderCount(){const n=items.length;$('countLine').textContent=n?`${n} parça`:'Henüz parça yok'}
function renderCloset(){
 renderCount();
 const slots=['ust','alt','tek','dis','ayak','canta','aks'].filter(s=>items.some(i=>slotOf(i)===s));
 chipRow($('fSlot'),[['hepsi','Hepsi'],...slots.map(s=>[s,SLOTAD[s]])],fslot,v=>{fslot=v;renderCloset()});
 if(!items.length){$('closet').innerHTML='<p class="note" style="margin-top:16px">Dolabın boş. Yukarıdan fotoğraf ekleyerek başla.</p>';return}
 $('closet').innerHTML=slots.filter(s=>fslot==='hepsi'||fslot===s).map(s=>`<div class="sec">${SLOTAD[s]}</div><div class="grid">${items.filter(i=>slotOf(i)===s).map(i=>`<button type="button" class="it" data-id="${esc(i.id)}"><div class="im">${imgOf(i)}</div><div class="cap"><i class="dot" style="background:${renkOf(i).hex}"></i>${esc(i.ad||i.tur)}</div></button>`).join('')}</div>`).join('');
}
$('closet').onclick=e=>{const b=e.target.closest('.it');if(!b)return;const it=items.find(x=>x.id===b.dataset.id);if(it)openSheet({...it},false)};
// düzenlemede kopya kullanıldı; kaydedince listeyi güncelle
const _put=DB.put;DB.put=async it=>{await _put(it);const i=items.findIndex(x=>x.id===it.id);if(i>=0)items[i]=it};

/* ---------- örnek dolap ---------- */
const DEMO={
 a:[['Gömlek','Beyaz',1,2,'beyaz gömlek'],['Gömlek','Açık mavi',1,2,'açık mavi gömlek'],['Kazak','Lacivert',2,2,'lacivert kazak'],['Kazak','Hardal',3,2,'hardal kalın kazak'],['Sweatshirt','Gri',2,1,'gri sweatshirt'],['Tişört','Siyah',1,1,'siyah tişört'],
  ['Kot','Kot mavisi',2,1,'kot pantolon'],['Kumaş pantolon','Antrasit',2,3,'antrasit kumaş pantolon'],['Pantolon','Bej',2,2,'bej chino'],['Mont','Siyah',3,1,'siyah mont'],['Kaban','Kahverengi',3,2,'kahve kaban'],['Ceket','Haki',1,2,'haki ceket'],
  ['Bot','Kahverengi',3,1,'kahve bot'],['Spor ayakkabı','Beyaz',1,1,'beyaz spor ayakkabı'],['Klasik ayakkabı','Siyah',2,3,'siyah klasik ayakkabı'],['Atkı','Bordo',2,1,'bordo atkı']],
 b:[['Bluz','Ekru',1,2,'ekru bluz'],['Bluz','Pembe',1,2,'pembe bluz'],['Kazak','Bej',2,2,'bej triko kazak'],['Tunik','Lacivert',1,2,'lacivert tunik'],['Hırka','Gri',2,2,'gri hırka'],['Tişört','Beyaz',1,1,'beyaz tişört'],
  ['Etek','Siyah',1,2,'siyah midi etek'],['Kot','Kot mavisi',2,1,'kot pantolon'],['Kumaş pantolon','Haki',2,3,'haki kumaş pantolon'],['Triko elbise','Bordo',2,2,'bordo triko elbise'],['Elbise','Lila',1,2,'lila elbise'],
  ['Kaban','Bej',3,2,'bej kaban'],['Mont','Siyah',3,1,'siyah şişme mont'],['Trençkot','Taba',2,2,'taba trençkot'],
  ['Çizme','Siyah',3,2,'siyah çizme'],['Babet','Siyah',1,2,'siyah babet'],['Spor ayakkabı','Beyaz',1,1,'beyaz spor ayakkabı'],['Topuklu','Bordo',1,3,'bordo topuklu'],['Çanta','Kahverengi',1,2,'kahve omuz çantası'],['Çanta','Siyah',1,3,'siyah el çantası']]};
document.querySelectorAll('[data-demo]').forEach(btn=>btn.onclick=async()=>{for(const [tur,renk,k,tarz,ad] of DEMO[btn.dataset.demo]){const it={id:uid(),demo:true,tur,renk,k,tarz,ad,worn:[],eklendi:dkey()};await DB.put(it);items.push(it)}renderAll()});
$('rmDemo').onclick=async()=>{for(const it of items.filter(i=>i.demo))await DB.del(it.id);items=items.filter(i=>!i.demo);renderAll()};
$('goDolap').onclick=()=>tab('dolap');

/* ---------- hava ---------- */
let wx=null;
function setWx(w,save=true){wx=w;if(save)ls.set('wx',{...w,gun:dkey()});drawWx()}
function wxTemp(){if(!wx)return null;if(wx.fmin!=null&&wx.fmax!=null)return (wx.fmin+wx.fmax)/2;return wx.min!=null&&wx.max!=null?(wx.min+wx.max)/2:wx.t}
function drawWx(){
 if(!wx){$('wxT').textContent='–';$('wxCond').textContent='Hava bilgisi yok';$('wxMore').textContent='Havayı getir ya da kendin seç.';return}
 if(wx.manual){const b=BANDS.find(x=>x[0]===wx.band);$('wxT').textContent=b?b[2]+'°':'–';$('wxCond').textContent=b?b[1]:'';$('wxMore').textContent=FLAGS.filter(f=>wx[f[0]]).map(f=>f[1]).join(', ')||'Kendin seçtin';return}
 $('wxT').textContent=Math.round(wx.simdi??wx.max)+'°';$('wxCond').textContent=[wx.durum,place()?.ad].filter(Boolean).join(' · ');
 const bits=[`En düşük ${Math.round(wx.min)}°, en yüksek ${Math.round(wx.max)}°`];if(wx.yagis!=null)bits.push(`yağış %${Math.round(wx.yagis)}`);if(wx.ruzgar!=null)bits.push(`rüzgar ${Math.round(wx.ruzgar)} km/sa`);$('wxMore').textContent=bits.join(', ');
}
function drawManual(){
 const band=wx?.manual?wx.band:'';
 chipRow($('wxBands'),BANDS.map(b=>[b[0],b[1]]),band,v=>{const w={manual:true,band:v,t:BANDS.find(b=>b[0]===v)[2]};FLAGS.forEach(f=>w[f[0]]=!!(wx?.manual&&wx[f[0]]));setWx(w)});
 const f=$('wxFlags');f.innerHTML=FLAGS.map(([k,t])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${!!(wx?.manual&&wx[k])}">${t}</button>`).join('');
 f.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!wx?.manual){$('wxNote').textContent='Önce sıcaklığı seç.';return}const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);setWx({...wx,[b.dataset.v]:on})};
}
$('wxManualBtn').onclick=()=>{const m=$('wxManual');m.classList.toggle('on');drawManual()};
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:null};
const WCODE={0:'Açık',1:'Çoğunlukla açık',2:'Parçalı bulutlu',3:'Kapalı',45:'Sisli',48:'Kırağılı sis',51:'Hafif çisenti',53:'Çisenti',55:'Yoğun çisenti',56:'Donan çisenti',57:'Donan çisenti',61:'Hafif yağmur',63:'Yağmurlu',65:'Kuvvetli yağmur',66:'Donan yağmur',67:'Donan yağmur',71:'Hafif kar',73:'Karlı',75:'Yoğun kar',77:'Kar taneleri',80:'Sağanak',81:'Sağanak',82:'Kuvvetli sağanak',85:'Kar sağanağı',86:'Yoğun kar sağanağı',95:'Gök gürültülü',96:'Dolulu fırtına',99:'Dolulu fırtına'};
function place(){return ls.get('place',null)}
function drawPlace(){const p=place();$('placeLine').textContent=p?`Hava durumu: ${p.ad}`:'Hava durumu için konum seçilmedi.'}
async function fetchWx(){
 const p=place();if(!p){getGps();return}
 $('wxFetch').disabled=true;$('wxNote').textContent='Hava durumu alınıyor…';
 try{
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,weather_code,wind_speed_10m_max,snowfall_sum&timezone=auto&forecast_days=1`;
  const r=await fetch(u);if(!r.ok)throw new Error('http');const j=await r.json(),D=j.daily||{},C=j.current||{},g=k=>num(D[k]?.[0]);
  const code=num(C.weather_code)??g('weather_code');
  const w={min:g('temperature_2m_min'),max:g('temperature_2m_max'),fmin:g('apparent_temperature_min'),fmax:g('apparent_temperature_max'),simdi:num(C.temperature_2m),
   durum:WCODE[g('weather_code')]||WCODE[code]||'',yagis:g('precipitation_probability_max'),ruzgar:g('wind_speed_10m_max')};
  if(w.min==null||w.max==null)throw new Error('bad');
  const dc=g('weather_code')??code;
  w.kar=(g('snowfall_sum')??0)>0||[71,73,75,77,85,86].includes(dc);
  w.yagmur=!w.kar&&((w.yagis??0)>=50||[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(dc));
  setWx(w);$('wxNote').textContent='';$('wxManual').classList.remove('on');
 }catch{
  $('wxNote').textContent=navigator.onLine===false?'İnternet yok; havayı kendin seçebilirsin.':'Hava durumu alınamadı; biraz sonra yeniden dene ya da havayı kendin seç.';
 }finally{$('wxFetch').disabled=false}
}
function getGps(){
 if(!navigator.geolocation){$('wxNote').textContent='Bu tarayıcı konum vermiyor; Ayarlar\'dan şehrini seç.';return}
 $('wxNote').textContent='Konum bekleniyor…';
 navigator.geolocation.getCurrentPosition(pos=>{
  ls.set('place',{lat:pos.coords.latitude,lon:pos.coords.longitude,ad:'Bulunduğun yer'});drawPlace();$('placeMsg').textContent='Konum kaydedildi.';fetchWx();
 },err=>{
  $('wxNote').textContent=err.code===1?'Konum izni verilmedi. Ayarlar\'dan şehrini arayabilir ya da havayı kendin seçebilirsin.':'Konum bulunamadı. Ayarlar\'dan şehrini arayabilirsin.';
  $('placeMsg').textContent=$('wxNote').textContent;
 },{enableHighAccuracy:false,timeout:15000,maximumAge:6*3600e3});
}
$('wxFetch').onclick=()=>place()?fetchWx():getGps();
$('useGps').onclick=getGps;
async function citySearch(){
 const q=$('city').value.trim().slice(0,60);if(q.length<2){$('placeMsg').textContent='Şehir adını yaz.';return}
 $('placeMsg').textContent='Aranıyor…';$('cityRes').innerHTML='';
 try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=tr&format=json`);const j=await r.json();
  const res=(j.results||[]).filter(x=>num(x.latitude)!=null&&num(x.longitude)!=null);
  if(!res.length){$('placeMsg').textContent='Bulunamadı, başka yazımla dene.';return}
  $('placeMsg').textContent='Hangisi?';
  $('cityRes').innerHTML=res.map((x,i)=>`<button type="button" class="chip" data-i="${i}">${esc([x.name,x.admin1,x.country].filter(Boolean).join(', '))}</button>`).join('');
  $('cityRes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=res[+b.dataset.i];
   ls.set('place',{lat:+x.latitude,lon:+x.longitude,ad:[x.name,x.admin1!==x.name?x.admin1:''].filter(Boolean).join(', ')});ls.set('wx',null);wx=null;drawWx();drawPlace();
   $('cityRes').innerHTML='';$('placeMsg').textContent='Konum kaydedildi.';fetchWx()};
 }catch{$('placeMsg').textContent='Arama yapılamadı; internet bağlantını kontrol et.'}
}
$('citySearch').onclick=citySearch;
$('city').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();citySearch()}};
drawPlace();
{const c=ls.get('wx',null);if(place()&&!(c&&c.gun===dkey()&&!c.manual)&&!(c&&c.gun===dkey()&&c.manual))fetchWx()}


/* ---------- sorular ---------- */
let ans=ls.get('ans',{ruh:'',plan:'',gor:''});
function drawQ(){for(const k of ['ruh','plan','gor'])chipRow($('q-'+k),Q[k],ans[k],v=>{ans[k]=v;ls.set('ans',ans);snap()})}

/* ---------- kombin motoru ---------- */
function need(){ // hedef sıcaklık puanı
 let t=wxTemp();if(t==null)t=10;
 if(wx&&!wx.manual&&ans.plan==='disari'){const lo=wx.fmin??wx.min,hi=wx.fmax??wx.max;t=lo+(hi-lo)*.35}
 if(wx&&(wx.manual?wx.ruzgar:(wx.fmin==null&&(wx.ruzgar??0)>=25)))t-=2.5;
 if(wx?.kar)t-=1.5;
 const W=t>=25?1.4:t>=19?2.1:t>=13?3.3:t>=7?4.6:t>=0?6.4:8.2;
 return{W,t,rain:!!(wx?.yagmur||(wx?.yagis??0)>=50),snow:!!wx?.kar}
}
function formal(){let F={ders:2,toplanti:2.6,rahat:1.1,disari:1.3,davet:2.5}[ans.plan]??1.8;if(ans.gor==='sik')F+=.5;if(ans.gor==='rahat')F-=.5;if(ans.ruh==='yorgun')F-=.2;return Math.max(1,Math.min(3,F))}
function recency(it){const w=(it.worn||[]).map(daysAgo).filter(n=>n>=0);if(!w.length)return .3;const m=Math.min(...w);return m<=1?-2.5:m<=3?-1.2:m<=6?-.4:.2}
function colorScore(pcs){
 const cs=pcs.map(renkOf),sat=cs.filter(c=>!c.notr),hs=sat.map(c=>hsl(c.hex).h);let s=0,why='';
 const uniq=[...new Set(sat.map(c=>c.ad))];
 if(!uniq.length){s+=1.2;why='Nötr tonlar: zamansız ve sakin.';if(ans.gor==='sade')s+=1.5;if(ans.gor==='renkli'||ans.ruh==='enerjik')s-=1}
 else if(uniq.length===1){s+=2;why=`Nötrlerin arasında tek renk: ${uniq[0].toLocaleLowerCase('tr')} öne çıkıyor.`;if(['keyifsiz','enerjik'].includes(ans.ruh)||ans.gor==='renkli')s+=1}
 else if(uniq.length===2){const d=hueD(hs[0],hs[sat.findIndex(c=>c.ad===uniq[1])]);
  if(d<40){s+=1.4;why=`${uniq[0]} ve ${uniq[1].toLocaleLowerCase('tr')} aynı renk ailesinden, ton ton uyumlu.`}
  else if(d>=140){s+=ans.gor==='renkli'||ans.ruh==='enerjik'?1.8:.6;why=`${uniq[0]} ile ${uniq[1].toLocaleLowerCase('tr')} zıt renkler; cesur bir kontrast.`}
  else{s-=1.6;why=''}
  if(ans.gor==='sade')s-=1}
 else s-=2.5;
 const ust=pcs.find(p=>['ust','tek'].includes(slotOf(p))),alt=pcs.find(p=>slotOf(p)==='alt');
 if(ust&&alt){const dl=Math.abs(hsl(renkOf(ust).hex).l-hsl(renkOf(alt).hex).l);if(dl>.25)s+=ans.ruh==='ozguven'?1:.4;else if(dl<.08&&renkOf(ust).ad!==renkOf(alt).ad)s-=.6}
 if(ans.ruh==='ozguven'&&cs.some(c=>['Siyah','Lacivert','Antrasit','Bordo'].includes(c.ad)))s+=.6;
 if(ans.ruh==='sakin'&&sat.some(c=>hsl(c.hex).s>.7&&hsl(c.hex).l>.4&&hsl(c.hex).l<.6))s-=.6;
 const mood=MOODCOL[ans.ruh]||[];if(cs.some(c=>mood.includes(c.ad)))s+=.5;
 return{s,why}
}
function warmth(o){let w=0;if(o.ust)w+=o.ust.k;if(o.tek)w+=o.tek.k+.4;if(o.alt)w+=o.alt.k*.4;if(o.dis)w+=o.dis.k*1.6;return w}
function scoreOutfit(o,N,F){
 const pcs=[o.ust,o.tek,o.alt,o.dis,o.ayak].filter(Boolean);let s=0;
 s-=Math.abs(N.W-warmth(o))*1.1;
 const tz=pcs.map(p=>p.tarz),avg=tz.reduce((a,b)=>a+b,0)/tz.length;s-=Math.abs(avg-F)*1.5;if(Math.max(...tz)-Math.min(...tz)>=2)s-=1;
 if(o.alt?.tur==='Şort'&&N.W>2)s-=4;if(o.ayak?.tur==='Sandalet'&&(N.W>2.2||N.rain||N.snow))s-=4;
 const boot=['Bot','Çizme'].includes(o.ayak?.tur),at=o.ayak?.tur,altT=o.alt?.tur,tekT=o.tek?.tur;
 if(boot&&(N.W>=5||N.snow))s+=1;if(boot&&N.W<2.2)s-=2;
 if(N.snow&&o.ayak&&!boot)s-=3.5;
 if(at==='Topuklu'){if(N.snow)s-=2.5;if(N.rain)s-=1.2;if(ans.plan==='disari')s-=2.5;if(ans.plan==='rahat')s-=1.5;if(ans.ruh==='yorgun')s-=1}
 if(at==='Babet'&&N.W>=5)s-=1.5;
 if(altT==='Mini etek'&&N.W>3)s-=2.5;
 if(tekT==='Abiye'&&ans.plan!=='davet')s-=4;
 if(altT==='Tayt'&&['toplanti','ders'].includes(ans.plan))s-=1.5;
 if(N.t<5&&o.dis&&o.dis.k<3)s-=2.6;
 if(N.t>=21&&o.ust&&o.ust.k>=2)s-=2.5;if(N.t>=21&&o.tek&&o.tek.k>=2)s-=2;
 if(shown.has(okey(o)))s-=3.5;
 if(N.rain&&o.dis&&['Yağmurluk','Mont'].includes(o.dis.tur))s+=1;
 if(ans.plan==='disari'&&o.ayak&&['Klasik ayakkabı'].includes(o.ayak.tur))s-=1;
 if(ans.plan==='toplanti'&&o.alt?.tur==='Eşofman altı')s-=3;
 for(const p of pcs)s+=recency(p)+(p.fav?.4:0);
 const c=colorScore(pcs);s+=c.s;
 return{s,cwhy:c.why}
}
function top(list,n,fn){return list.map(x=>[fn(x),x]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])}
let shuffle=0;const shown=new Set();const okey=o=>[o.ust,o.tek,o.alt,o.dis,o.ayak].map(p=>p?p.id:'-').join('|');
function build(){
 const N=need(),F=formal(),by=s=>items.filter(i=>slotOf(i)===s),jit=()=>shuffle?Math.random()*2.2*Math.min(shuffle,3):0;
 const pre=it=>-Math.abs(it.tarz-F)+recency(it)+jit();
 const U=top(by('ust'),9,pre),A=top(by('alt'),8,pre),T=top(by('tek'),4,pre),D=top(by('dis'),6,it=>pre(it)-Math.abs(it.k*1.6-(N.W-2))*.5),S=top(by('ayak'),6,pre);
 const disOpts=N.W>=4&&D.length?D:N.W>=2.6||N.rain?[null,...D]:[null];
 const shoes=S.length?S:[null];const tops=[...U.flatMap(u=>(A.length?A:[null]).map(a=>({ust:u,alt:a}))),...T.map(t=>({tek:t}))];
 const all=[];for(const b of tops)for(const d of disOpts)for(const f of shoes){const o={...b,dis:d,ayak:f},r=scoreOutfit(o,N,F);o.score=r.s+jit()*.5;o.cwhy=r.cwhy;all.push(o)}
 all.sort((a,b)=>b.score-a.score);const pick=[];
 const key=o=>o.ust||o.tek;
 for(const o of all){if(pick.length>=3)break;if(!pick.some(p=>key(p)===key(o)||(p.alt&&p.alt===o.alt&&p.dis===o.dis)))pick.push(o)}
 for(const o of all){if(pick.length>=3)break;if(!pick.includes(o)&&!pick.some(p=>key(p)===key(o)&&p.alt===o.alt&&p.dis===o.dis))pick.push(o)}
 const bags=by('canta');
 if(bags.length)for(const o of pick){const base=[o.ust,o.tek,o.alt,o.dis,o.ayak].filter(Boolean);
  o.canta=top(bags,1,b=>colorScore([...base,b]).s-Math.abs(b.tarz-F)*1.2+recency(b)*.5-(b.tur==='Sırt çantası'&&F>=2.3?2:0)+(shuffle?Math.random():0))[0]}
 return{N,F,pick,missing:{dis:N.W>=4&&!D.length,ust:!U.length&&!T.length,alt:!A.length&&!T.length,ayak:!S.length}}
}
function accentFor(o){
 const pcs=[o.ust,o.tek,o.alt,o.dis].filter(Boolean),sat=pcs.map(renkOf).filter(c=>!c.notr);
 const mood=MOODCOL[ans.ruh]||MOODCOL.sakin;
 if(!sat.length){const m=mood.map(n=>RMAP[n]).find(c=>!c.notr)||RMAP.Bordo;return m}
 const h=hsl(sat[0].hex).h;let best=null,bd=1e9;for(const [ad,hex,n] of RENK){if(n||sat.some(c=>c.ad===ad))continue;const d=Math.abs(hueD(h,hsl(hex).h)-(ans.gor==='renkli'||ans.ruh==='enerjik'?180:30));if(d<bd){bd=d;best=RMAP[ad]}}return best
}
function whyLines(o,N){
 const out=[];const t=wxTemp();
 if(t!=null){const tt=Math.round(N.t),ek=N.snow?' ve kar var':N.rain?' ve yağış ihtimali var':'';if(o.dis)out.push(`Hissedilen ${tt}° civarı${ek}; ${o.dis.ad||o.dis.tur.toLocaleLowerCase('tr')} seni korur.`);else if(N.W<=2.1)out.push(`Hissedilen ${tt}°, hafif giyinmek için uygun bir gün.`);else out.push(`Hissedilen ${tt}°; dış giyime gerek yok.`)}
 if((['Etek','Mini etek'].includes(o.alt?.tur)||(o.tek&&o.tek.tur!=='Tulum'))&&N.t<13)out.push('Altına kalın çorap ya da tayt giy.');
 if(o.cwhy)out.push(o.cwhy);
 if(['Bot','Çizme'].includes(o.ayak?.tur)&&(N.snow||N.W>=5))out.push(`${o.ayak.tur} soğukta ve ıslak zeminde ayağını sıcak tutar.`);
 const renkli=[o.ust,o.tek,o.alt,o.dis].filter(Boolean).some(p=>!renkOf(p).notr);
 if(out.length<3&&['keyifsiz','enerjik'].includes(ans.ruh)&&!renkli)out.push('Kombin sade kaldı; rengi aşağıdaki aksesuar önerisinden al.');
 else if(MOODWHY[ans.ruh]&&out.length<3)out.push(MOODWHY[ans.ruh]);
 return out.slice(0,3)
}
let lastBuild=null;
function renderResult(){
 const b=lastBuild;if(!b)return;$('result').hidden=false;
 const mood=MOODCOL[ans.ruh];
 $('todayCols').innerHTML=`<h3>Bugünün renkleri</h3><div class="sw">${(mood||['Lacivert','Bej','Beyaz']).map(n=>`<span><i class="dot" style="background:${RMAP[n].hex}"></i>${n}</span>`).join('')}</div><p class="note">${esc(MOODWHY[ans.ruh]||'Kararsız kaldığında lacivert, bej ve beyaz her şeyle gider.')}</p>`;
 const miss=Object.entries(b.missing).filter(x=>x[1]).map(x=>({dis:'dış giyim',ust:'üst',alt:'alt',ayak:'ayakkabı'}[x[0]]));
 if(!b.pick.length){$('outs').innerHTML=`<div class="out"><p>Kombin kurmak için en az bir üst ve bir alt gerekiyor. Eksik: ${esc(miss.join(', '))}.</p></div>`;return}
 $('outs').innerHTML=b.pick.map((o,i)=>{
  const pcs=[o.dis,o.ust,o.tek,o.alt,o.ayak,o.canta].filter(Boolean),ac=accentFor(o);
  return `<article class="out" data-i="${i}"><div class="n">Kombin ${i+1} / ${b.pick.length}</div>
   <div class="pieces">${pcs.map(p=>`<div class="pc">${imgOf(p)}<span>${esc(p.ad||p.tur)}</span></div>`).join('')}</div>
   <div class="pal">${pcs.map(p=>`<i style="background:${renkOf(p).hex}" title="${esc(renkOf(p).ad)}"></i>`).join('')}</div>
   <ul class="why">${whyLines(o,b.N).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
   ${ac?`<div class="acc"><i class="dot" style="background:${ac.hex}"></i>Atkı, kravat ya da çorapta ${esc(ac.ad.toLocaleLowerCase('tr'))} bir dokunuş yakışır.</div>`:''}
   ${miss.length?`<p class="note" style="margin:0">Dolabında ${esc(miss.join(', '))} yok; ekleyince öneriler tamamlanır.</p>`:''}
   <button class="btn" type="button" data-wear="${i}">Bugün bunu giydim</button></article>`}).join('');
 $('outs').scrollTo({left:0});
}
$('make').onclick=()=>{
 if(!items.length){$('makeNote').textContent='Önce dolaba birkaç parça ekle.';return}
 $('makeNote').textContent=wx?'':'Hava seçilmedi; ortalama bir kış günü (10°) varsaydım.';
 shuffle=0;shown.clear();lastBuild=build();lastBuild.pick.forEach(o=>shown.add(okey(o)));renderResult();$('wornMsg').textContent='';$('result').scrollIntoView({block:'start'});snap();
};
$('again').onclick=()=>{shuffle++;lastBuild=build();lastBuild.pick.forEach(o=>shown.add(okey(o)));renderResult();$('wornMsg').textContent=''};
$('outs').onclick=async e=>{const b=e.target.closest('[data-wear]');if(!b)return;const o=lastBuild.pick[+b.dataset.wear],k=dkey();
 for(const p of [o.ust,o.tek,o.alt,o.dis,o.ayak,o.canta].filter(Boolean)){p.worn=[...(p.worn||[]).filter(x=>x!==k),k].slice(-30);await DB.put(p)}
 const h=ls.get('gecmis',[]);h.push({gun:k,ids:[o.ust,o.tek,o.alt,o.dis,o.ayak,o.canta].filter(Boolean).map(p=>p.id)});ls.set('gecmis',h.slice(-120));
 $('wornMsg').textContent='Kaydettim. Bu parçaları önümüzdeki birkaç gün geri planda tutacağım.';b.disabled=true;b.textContent='Giyildi'};
const step=d=>{const o=$('outs'),w=o.querySelector('.out')?.offsetWidth||300;o.scrollBy({left:d*(w+12)})};
$('prevO').onclick=()=>step(-1);$('nextO').onclick=()=>step(1);
$('outs').onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};

/* ---------- yedek ---------- */
const fromData=u=>{const [h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.slice(5,h.indexOf(';'))})};
const toData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
$('backup').onclick=async()=>{
 $('bkMsg').textContent='Yedek hazırlanıyor…';
 try{const out=[];for(const it of items){const {blob,...rest}=it;out.push(blob?{...rest,img:await toData(blob)}:rest)}
  const name=`dolap-yedek-${dkey()}.json`,blob=new Blob([JSON.stringify({v:1,items:out,gecmis:ls.get('gecmis',[])})],{type:'application/json'});
  const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Dolap yedeği'});$('bkMsg').textContent='Yedek hazır. Dosyalar\'a kaydettiysen tamam.'}catch(e){$('bkMsg').textContent=e?.name==='AbortError'?'Yedek kaydedilmedi.':'Paylaşılamadı, yeniden dene.'}return}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
  $('bkMsg').textContent='Yedek dosyası indirildi.'}
 catch{$('bkMsg').textContent='Yedek alınamadı, yeniden dene.'}
};
$('restore').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(!Array.isArray(j.items))throw 0;let n=0;
  for(const raw of j.items){if(!raw||typeof raw.id!=='string'||!TMAP[raw.tur])continue;const it={id:raw.id,tur:raw.tur,renk:RMAP[raw.renk]?raw.renk:'Gri',k:[1,2,3].includes(raw.k)?raw.k:2,tarz:[1,2,3].includes(raw.tarz)?raw.tarz:2,ad:String(raw.ad||'').slice(0,80),worn:Array.isArray(raw.worn)?raw.worn.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)):[],eklendi:raw.eklendi,demo:!!raw.demo,fav:!!raw.fav};
   if(typeof raw.img==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(raw.img))it.blob=fromData(raw.img);
   await DB.put(it);const i=items.findIndex(x=>x.id===it.id);i>=0?items[i]=it:items.push(it);n++}
  if(Array.isArray(j.gecmis))ls.set('gecmis',j.gecmis.slice(-120));
  $('bkMsg').textContent=`${n} parça yüklendi.`;renderAll()}
 catch{$('bkMsg').textContent='Bu dosya bir dolap yedeği değil.'}
};

/* ---------- sekmeler ---------- */
let curTab='bugun';
function tab(t){curTab=t;document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 for(const v of ['bugun','dolap','ayar'])$('v-'+v).hidden=v!==t;scrollTo({top:0});snap()}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.tab)};

function renderAll(){
 renderCloset();
 $('noItems').hidden=items.length>0;$('demoCard').hidden=!items.some(i=>i.demo);
 if(lastBuild&&!$('result').hidden){lastBuild=build();renderResult()}
}
function snap(){}

/* ---------- açılış ---------- */
$('dateLine').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
{const c=ls.get('wx',null);if(c&&c.gun===dkey())wx=c}
drawWx();drawQ();
async function start(d){
 items=await DB.all();items.forEach(i=>mem.set(i.id,i));renderAll();
 if(d?.tab&&d.tab!=='bugun')tab(d.tab);
}
start({});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

})();
