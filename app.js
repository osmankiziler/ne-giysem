(()=>{
'use strict';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const daysAgo=k=>{const [y,m,d]=k.split('-').map(Number),n=new Date();return Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(y,m-1,d))/864e5)};
const ls={get(k,d){try{const v=localStorage.getItem('dolap.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('dolap.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('dolap.'+k)}catch{}}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const RENK=[ // ad, hex, nötr mü
['Siyah','#1b1b1d',1],['Beyaz','#f5f5f2',1],['Ekru','#ece4d2',1],['Bej','#cdb894',1],['Gri','#8f9296',1],['Antrasit','#3c3f44',1],
['Lacivert','#1f2a48',1],['Kot mavisi','#4a6a91',1],['Kahverengi','#6b4430',1],['Haki','#7d7a52',1],['Taba','#a0622d',0],
['Mavi','#2f6fd0',0],['Açık mavi','#9cc3e6',0],['Turkuaz','#1aa6a6',0],['Yeşil','#2e8b57',0],['Zeytin','#5b6234',0],
['Bordo','#6e1f2e',0],['Kırmızı','#c8292f',0],['Pembe','#e98aa6',0],['Lila','#b9a2d8',0],['Mor','#6a3d8f',0],
['Sarı','#f0c419',0],['Hardal','#c89b2c',0],['Turuncu','#ee7a2a',0]];
const RMAP=Object.fromEntries(RENK.map(r=>[r[0],{ad:r[0],hex:r[1],notr:!!r[2]}]));
const TUR=[ // ad, bölüm, kalınlık 1-3, tarz 1 rahat 2 günlük şık 3 resmi
['Tişört','ust',1,1],['Uzun kollu','ust',2,2],['Polo','ust',1,2],['Gömlek','ust',1,2],['Bluz','ust',1,2],['Tunik','ust',1,2],['Body','ust',1,2],['Kazak','ust',2,2],['Sweatshirt','ust',2,1],['Hırka','ust',2,2],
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

/* ---------- renk ---------- */
function hsl(hex){const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h,s,l}}
function nearest(r,g,b){let best=null,bd=1e9;for(const [ad,hex] of RENK){const n=parseInt(hex.slice(1),16),dr=r-(n>>16&255),dg=g-(n>>8&255),db=b-(n&255),d=2*dr*dr+4*dg*dg+3*db*db;if(d<bd){bd=d;best=ad}}return best}
const hueD=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
const renkOf=it=>RMAP[it.renk]||RMAP.Gri;
const slotOf=it=>TMAP[it.tur]?.slot||'ust';
const SLOTKISA={ust:'Üst',alt:'Alt',tek:'Elbise',dis:'Dış katman',ayak:'Ayakkabı',canta:'Çanta',aks:'Aksesuar'};
const textOn=hex=>hsl(hex).l>.62?'#16151a':'#ffffff';

/* ---------- depolama: yalnızca bu cihaz ---------- */
let dbp=null,memOnly=false;const mem={items:new Map(),gunler:new Map()};
function openDB(){if(!dbp)dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('dolap',2),wt=setTimeout(()=>dbNote(true),4000);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('items'))d.createObjectStore('items',{keyPath:'id'});if(!d.objectStoreNames.contains('gunler'))d.createObjectStore('gunler',{keyPath:'id'})};r.onblocked=()=>dbNote(true);r.onsuccess=()=>{clearTimeout(wt);dbNote(false);const d=r.result;d.onversionchange=()=>{d.close();dbp=null};res(d)};r.onerror=()=>{clearTimeout(wt);rej(r.error)}}catch(e){rej(e)}});return dbp}
function dbNote(on){let n=document.getElementById('dbNote');if(!on){n?.remove();return}if(n)return;n=document.createElement('div');n.id='dbNote';n.setAttribute('role','status');n.style.cssText='position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));z-index:30;background:#16151a;color:#fff;border-radius:16px;padding:14px 16px;font-weight:600;font-size:14px;line-height:1.35;box-shadow:0 10px 30px rgba(0,0,0,.25)';n.textContent='Dolabın açılamıyor: uygulamanın eski hali başka bir sekmede ya da ana ekranda hâlâ açık olabilir. Onu kapatıp bu sayfayı yeniden aç; hiçbir şey silinmez.';document.body.appendChild(n)}
async function tx(st,mode,fn){const db=await openDB();return new Promise((res,rej)=>{const t=db.transaction(st,mode),r=fn(t.objectStore(st));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})}
const DB={
 async all(st='items'){if(memOnly)return[...mem[st].values()];try{return await tx(st,'readonly',s=>s.getAll())||[]}catch{memOnly=true;return[...mem[st].values()]}},
 async put(it,st='items'){mem[st].set(it.id,it);if(memOnly)return;try{await tx(st,'readwrite',s=>s.put(it))}catch{memOnly=true}},
 async del(id,st='items'){mem[st].delete(id);if(memOnly)return;try{await tx(st,'readwrite',s=>s.delete(id))}catch{}}};
try{navigator.storage?.persist?.()}catch{}

let items=[],gunler=[];const urls=new Map();
function urlOf(b){if(!b)return null;let u=urls.get(b);if(!u){u=URL.createObjectURL(b);urls.set(b,u)}return u}
function dropUrl(b){const u=urls.get(b);if(u){URL.revokeObjectURL(u);urls.delete(b)}}
function swatchHtml(it,label=true){const c=renkOf(it).hex;return `<div class="swatch"><i style="background:${c}"></i>${label?'<span>Fotoğrafı yok</span>':''}</div>`}
function pieceImg(it,cls=''){if(!it.blob)return swatchHtml(it);return `<img src="${urlOf(it.blob)}" alt="${esc(it.ad||it.tur||'kıyafet')}"${it.cut?'':` class="ph ${cls}"`}>`}
const nameOf=it=>it.ad||[it.renk,(it.tur||'').toLocaleLowerCase('tr')].filter(Boolean).join(' ');

/* ---------- fotoğraf yardımcıları ---------- */
function loadImg(src){return new Promise((res,rej)=>{const u=typeof src==='string'?src:URL.createObjectURL(src),im=new Image();im.onload=()=>{res(im);if(typeof src!=='string')setTimeout(()=>URL.revokeObjectURL(u),3000)};im.onerror=()=>{if(typeof src!=='string')URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
function canvasOf(im,max){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,sc=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*sc));c.height=Math.max(1,Math.round(h*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
const blobOf=(cv,t='image/jpeg',q=.86)=>new Promise(r=>cv.toBlob(r,t,q));
function domColor(c,useAlpha){const s=document.createElement('canvas'),n=48;s.width=s.height=n;const g=s.getContext('2d',{willReadFrequently:true});
 if(useAlpha)g.drawImage(c,0,0,n,n);else g.drawImage(c,c.width*.25,c.height*.25,c.width*.5,c.height*.5,0,0,n,n);
 const d=g.getImageData(0,0,n,n).data,bk={};for(let i=0;i<d.length;i+=4){if(useAlpha&&d[i+3]<200)continue;const k=(d[i]>>5)+'-'+(d[i+1]>>5)+'-'+(d[i+2]>>5),b=bk[k]||(bk[k]=[0,0,0,0]);b[0]+=d[i];b[1]+=d[i+1];b[2]+=d[i+2];b[3]++}
 const t=Object.values(bk).sort((a,b)=>b[3]-a[3])[0];return t?nearest(t[0]/t[3],t[1]/t[3],t[2]/t[3]):'Gri'}
function alphaInfo(c){const g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,c.width,c.height).data;let tr=0;for(let i=3;i<d.length;i+=16)if(d[i]<20)tr++;return tr/(d.length/16)}
function trimCanvas(c){const g=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;const p=6;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(w-1,x1+p);y1=Math.min(h-1,y1+p);
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return{c:o,frac:((x1-x0)*(y1-y0))/(w*h)}}
function cleanMask(c){ // yarı saydam gürültüyü ve küçük adacıkları temizler
 const w=c.width,h=c.height,g=c.getContext('2d',{willReadFrequently:true}),id=g.getImageData(0,0,w,h),d=id.data,n=w*h,lab=new Int32Array(n),sizes=[0],st=new Int32Array(n);
 for(let i=0;i<n;i++){const a=d[i*4+3];d[i*4+3]=a<90?0:a<200?Math.round((a-90)/110*255):255}
 let L=0;for(let i=0;i<n;i++){if(lab[i]||d[i*4+3]<128)continue;L++;let sp=0,cnt=0;st[sp++]=i;lab[i]=L;while(sp){const p=st[--sp];cnt++;const x=p%w;for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<n&&!lab[q]&&d[q*4+3]>=128){lab[q]=L;st[sp++]=q}}sizes.push(cnt)}
 const big=Math.max(0,...sizes);let kept=0;
 for(let i=0;i<n;i++){if(!d[i*4+3])continue;const l=lab[i];if(l){if(sizes[l]<big*.08)d[i*4+3]=0;else kept++}else{let ok=0;for(const q of [i-1,i+1,i-w,i+w])if(q>=0&&q<n&&lab[q]&&sizes[lab[q]]>=big*.08)ok=1;if(!ok)d[i*4+3]=0}}
 g.putImageData(id,0,0);return kept/n}

/* ---------- arka plan silme (telefonda çalışır) ---------- */
const TJS='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let rmP=null,segP=null,progFn=null;
const onProg=x=>{try{progFn&&progFn(x)}catch{}};
const bgMode=()=>ls.get('bgMode','oto');
async function getT(){const T=await import(TJS);T.env.allowLocalModels=false;return T}
function getRm(){if(!rmP){rmP=(async()=>{const T=await getT();
  if(navigator.gpu){try{return await T.pipeline('background-removal','briaai/RMBG-1.4',{device:'webgpu',dtype:'fp16',progress_callback:onProg})}catch(e){console.warn('webgpu',e)}}
  return T.pipeline('background-removal','briaai/RMBG-1.4',{dtype:'q8',progress_callback:onProg})})();rmP.catch(()=>{rmP=null})}return rmP}
function getSeg(){if(!segP){segP=(async()=>{const T=await getT();return T.pipeline('image-segmentation','Xenova/segformer_b2_clothes',{dtype:'q8',progress_callback:onProg})})();segP.catch(()=>{segP=null})}return segP}
function progTo(el,what){progFn=x=>{if(x?.status==='progress'&&/onnx/.test(x.file||''))el.textContent=`${what} hazırlanıyor: %${Math.round(x.progress||0)} (yalnızca ilk seferde iner)`}}
const rawToCanvas=r=>{const im=r.channels===4?r:r.rgba(),c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.data),im.width,im.height),0,0);return c};
async function removeBg(src){ // src: canvas
 if(ls.get('aiCrash',0)>=2)throw new Error('crash');
 ls.set('aiCrash',ls.get('aiCrash',0)+1);
 try{const rm=await getRm(),u=URL.createObjectURL(await blobOf(src,'image/jpeg',.92));let out;try{out=await rm(u)}finally{URL.revokeObjectURL(u)}
  const c=rawToCanvas(Array.isArray(out)?out[0]:out),kept=cleanMask(c),t=trimCanvas(c);ls.set('aiCrash',0);
  if(!t||kept<.03||t.frac>.985)return null;return t.c}
 catch(e){ls.set('aiCrash',0);throw e}}
const WCODE={0:'Açık',1:'Çoğunlukla açık',2:'Parçalı bulutlu',3:'Kapalı',45:'Sisli',48:'Kırağılı sis',51:'Hafif çisenti',53:'Çisenti',55:'Yoğun çisenti',56:'Donan çisenti',57:'Donan çisenti',61:'Hafif yağmur',63:'Yağmurlu',65:'Kuvvetli yağmur',66:'Donan yağmur',67:'Donan yağmur',71:'Hafif kar',73:'Karlı',75:'Yoğun kar',77:'Kar taneleri',80:'Sağanak',81:'Sağanak',82:'Kuvvetli sağanak',85:'Kar sağanağı',86:'Yoğun kar sağanağı',95:'Gök gürültülü',96:'Dolulu fırtına',99:'Dolulu fırtına'};
/* ---------- hava ---------- */
let wx=null;
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:null};
const place=()=>ls.get('place',null);
function wxTemp(){if(!wx)return null;if(wx.fmin!=null&&wx.fmax!=null)return(wx.fmin+wx.fmax)/2;return wx.min!=null&&wx.max!=null?(wx.min+wx.max)/2:wx.t}
function setWx(w){wx=w;ls.set('wx',{...w,gun:dkey()});drawWx();rebuild()}
function wxColor(){const t=wxTemp();if(t==null)return'#6b7280';if(wx?.kar)return'#5b7da6';if(wx?.yagmur)return'#56677d';return t<0?'#3f5f8f':t<8?'#4d7298':t<16?'#5d8a87':t<24?'#c0894a':'#d7663f'}
function drawWx(){
 const p=place();$('placeName').textContent=p?p.ad:'Konum seç';$('placeLine').textContent=p?`Hava durumu: ${p.ad}`:'Hava durumu için konum seçilmedi.';
 $('wx').style.setProperty('--wxbg',wxColor());
 if(!wx){$('wxT').textContent='–';$('wxCond').textContent='Hava bilgisi yok';$('wxMM').textContent='Konuma dokun, hava gelsin.';$('wxHrs').hidden=true;return}
 if(wx.manual){const b=BANDS.find(x=>x[0]===wx.band);$('wxT').textContent=b?b[2]+'°':'–';$('wxCond').textContent=b?b[1]:'';$('wxMM').textContent=FLAGS.filter(f=>wx[f[0]]).map(f=>f[1]).join(', ')||'Kendin seçtin';$('wxHrs').hidden=true;return}
 $('wxT').textContent=Math.round(wx.simdi??wx.max)+'°';$('wxCond').textContent=wx.durum||'';
 const bits=[`En düşük ${Math.round(wx.min)}°`,`en yüksek ${Math.round(wx.max)}°`];if(wx.fmin!=null&&wx.fmax!=null)bits.push(`hissedilen ${Math.round(wx.fmin)}° ile ${Math.round(wx.fmax)}° arası`);if((wx.yagis??0)>=20)bits.push(`yağış %${Math.round(wx.yagis)}`);$('wxMM').textContent=bits.join(' · ');
 const hr=wx.saat||[];$('wxHrs').hidden=!hr.length;$('wxHrs').innerHTML=hr.map(h=>`<div>${esc(h.ad)}<b>${Math.round(h.t)}°</b>${h.y>=40?'☂':''}</div>`).join('')}
async function fetchWx(){
 const p=place();if(!p){getGps();return}
 $('wxCond').textContent='Hava alınıyor…';
 try{
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=apparent_temperature,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,weather_code,wind_speed_10m_max,snowfall_sum&timezone=auto&forecast_days=1`;
  const r=await fetch(u);if(!r.ok)throw 0;const j=await r.json(),D=j.daily||{},C=j.current||{},H=j.hourly||{},g=k=>num(D[k]?.[0]);
  const dc=g('weather_code')??num(C.weather_code);
  const w={min:g('temperature_2m_min'),max:g('temperature_2m_max'),fmin:g('apparent_temperature_min'),fmax:g('apparent_temperature_max'),simdi:num(C.temperature_2m),durum:WCODE[dc]||'',yagis:g('precipitation_probability_max'),ruzgar:g('wind_speed_10m_max')};
  if(w.min==null||w.max==null)throw 0;
  w.kar=(g('snowfall_sum')??0)>0||[71,73,75,77,85,86].includes(dc);
  w.yagmur=!w.kar&&((w.yagis??0)>=50||[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(dc));
  w.saat=[[8,'Sabah'],[13,'Öğle'],[18,'Akşam'],[22,'Gece']].map(([h,ad])=>({ad,t:num(H.apparent_temperature?.[h]),y:num(H.precipitation_probability?.[h])||0})).filter(x=>x.t!=null);
  setWx(w);ls.del('week');if(curTab==='hafta')fetchWeek()}
 catch{$('wxCond').textContent='Hava alınamadı';$('wxMM').textContent='İnternet bağlantını kontrol et ya da havayı kendin seç.'}}
function getGps(){
 if(!navigator.geolocation){openSheet('wx');$('wxNote').textContent='Bu tarayıcı konum vermiyor; şehir seç.';return}
 $('wxCond').textContent='Konum bekleniyor…';
 navigator.geolocation.getCurrentPosition(pos=>{ls.set('place',{lat:pos.coords.latitude,lon:pos.coords.longitude,ad:'Bulunduğun yer'});closeSheets();fetchWx()},
  err=>{$('wxCond').textContent=err.code===1?'Konum izni verilmedi':'Konum bulunamadı';$('wxMM').textContent='Ayarlar\'dan şehrini seçebilir ya da havayı kendin girebilirsin.'},{timeout:15000,maximumAge:6*3600e3})}
async function citySearch(){
 const q=$('city').value.trim().slice(0,60);if(q.length<2){$('placeMsg').textContent='Şehir adını yaz.';return}
 $('placeMsg').textContent='Aranıyor…';$('cityRes').innerHTML='';
 try{const j=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=tr&format=json`)).json();
  const res=(j.results||[]).filter(x=>num(x.latitude)!=null&&num(x.longitude)!=null);
  if(!res.length){$('placeMsg').textContent='Bulunamadı, başka yazımla dene.';return}
  $('placeMsg').textContent='Hangisi?';
  $('cityRes').innerHTML=res.map((x,i)=>`<button type="button" class="chip" data-i="${i}">${esc([x.name,x.admin1!==x.name?x.admin1:'',x.country].filter(Boolean).join(', '))}</button>`).join('');
  $('cityRes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=res[+b.dataset.i];ls.set('place',{lat:+x.latitude,lon:+x.longitude,ad:x.name});$('cityRes').innerHTML='';$('placeMsg').textContent='Konum kaydedildi.';fetchWx()}}
 catch{$('placeMsg').textContent='Arama yapılamadı; internet bağlantını kontrol et.'}}
$('citySearch').onclick=citySearch;$('city').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();citySearch()}};
$('useGps').onclick=getGps;$('wxGps').onclick=getGps;
$('placeBtn').onclick=()=>{drawManual();openSheet('wx')};
function drawManual(){
 chips($('wxBands'),BANDS.map(b=>[b[0],b[1]]),wx?.manual?wx.band:'',v=>{const w={manual:true,band:v,t:BANDS.find(b=>b[0]===v)[2]};FLAGS.forEach(f=>w[f[0]]=!!(wx?.manual&&wx[f[0]]));setWx(w)});
 const f=$('wxFlags');f.innerHTML=FLAGS.map(([k,t])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${!!(wx?.manual&&wx[k])}">${t}</button>`).join('');
 f.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!wx?.manual){$('wxNote').textContent='Önce sıcaklığı seç.';return}const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);setWx({...wx,[b.dataset.v]:on})}}
function verdict(N){const t=Math.round(N.t);
 const v=N.W>=7?['Kalın giyin','Kaban ya da mont şart; atkı da iyi olur.']:N.W>=5.5?['Sıkı giyin','Kalın bir üst ve mont iyi olur.']:N.W>=4?['Kat kat giyin','Üstüne ceket ya da hafif mont yeter.']:N.W>=2.6?['Bir kat yeter','Yanına ince bir ceket al.']:['Hafif giyin','Tek kat yeter.'];
 const why=[wx?(wx.manual?`Yaklaşık ${t}°`:`Gün içinde ortalama hissedilen ${t}°`):null,N.snow?'kar var':N.rain?'yağmur ihtimali var':null].filter(Boolean).join(', ');
 return[v[0],[why,v[1]].filter(Boolean).join('. ')]}
/* ---------- genel arayüz ---------- */
function chips(el,list,val,on){el.innerHTML=list.map(([v,t])=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${v===val}">${esc(t)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v)}}
function openSheet(n){closeSheets();$('sh-'+n).hidden=false}
function closeSheets(){document.querySelectorAll('.sheet').forEach(s=>s.hidden=true)}
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-open]');if(o){e.preventDefault();if(o.dataset.open==='worn')resetWorn();if(o.dataset.open==='paste'){$('pasteMsg').textContent=''}openSheet(o.dataset.open);return}
 if(e.target.closest('[data-close]')){closeSheets();return}
 const g=e.target.closest('[data-tab-go]');if(g){closeSheets();tab(g.dataset.tabGo)}
 if(e.target.classList?.contains('sheet')&&e.target.id!=='sh-rev')closeSheets()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets()});
let curTab='bugun';
function tab(t){curTab=t;closeSheets();document.querySelectorAll('nav.tabs button').forEach(b=>b.dataset.tab===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 for(const v of['bugun','hafta','dolap','sen'])$('v-'+v).hidden=v!==t;$('fab').hidden=t!=='dolap';if(t!=='dolap')selOff();scrollTo({top:0});if(t==='dolap')renderCloset();if(t==='hafta'){const w=ls.get('week',null);w&&w.gun===dkey()?renderWeek(w.days):fetchWeek()}}
document.querySelector('nav.tabs').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.tab)};

/* ---------- bugün ---------- */
let ans=ls.get('ans',{ruh:'',plan:'',gor:''}),shuffle=0,shown=new Set(),lastBuild=null,pickI=0;
const okey=o=>[o.ust,o.tek,o.alt,o.dis,o.ayak].map(p=>p?p.id:'-').join('|');
function need(){ // hedef sıcaklık puanı
 let t=wxTemp();if(t==null)t=10;
 if(wx&&!wx.manual&&ans.plan==='disari'){const lo=wx.fmin??wx.min,hi=wx.fmax??wx.max;t=lo+(hi-lo)*.35}
 if(wx&&(wx.manual?wx.ruzgar:(wx.fmin==null&&(wx.ruzgar??0)>=25)))t-=2.5;
 if(wx?.kar)t-=1.5;
 t+=({cok:-3,az:3})[ls.get('usume','normal')]||0;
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
 if(N.snow&&o.ayak&&!boot)s-=3.5;if(N.rain&&['Spor ayakkabı','Babet','Sandalet'].includes(at))s-=1.5;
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

function build(){
 const N=need(),F=formal(),by=s=>items.filter(i=>slotOf(i)===s),jit=()=>shuffle?Math.random()*2.2*Math.min(shuffle,3):0;
 const pre=it=>-Math.abs(it.tarz-F)+recency(it)+jit();
 const U=top(by('ust'),9,pre),A=top(by('alt'),8,pre),T=top(by('tek'),4,pre),D=top(by('dis'),6,it=>pre(it)-Math.abs(it.k*1.6-(N.W-2))*.5),S=top(by('ayak'),6,pre);
 const cold=N.t<5,boots=a=>['Bot','Çizme'].includes(a.tur);
 const WD=top(by('dis').filter(d=>d.k>=3),4,pre),SB=top(by('ayak').filter(boots),4,pre);
 let disOpts=N.W>=4&&D.length?D:N.W>=2.6||N.rain?[null,...D]:[null];if(cold&&WD.length)disOpts=WD;
 const shoes=N.snow&&SB.length?SB:S.length?S:[null];const tops=[...U.flatMap(u=>(A.length?A:[null]).map(a=>({ust:u,alt:a}))),...T.map(t=>({tek:t}))];
 const all=[];for(const b of tops)for(const d of disOpts)for(const f of shoes){const o={...b,dis:d,ayak:f},r=scoreOutfit(o,N,F);o.score=r.s+jit()*.5;o.cwhy=r.cwhy;all.push(o)}
 all.sort((a,b)=>b.score-a.score);const pick=[];
 const key=o=>o.ust||o.tek;
 for(const o of all){if(pick.length>=3)break;if(!pick.some(p=>key(p)===key(o)||(p.alt&&p.alt===o.alt&&p.dis===o.dis)))pick.push(o)}
 for(const o of all){if(pick.length>=3)break;if(!pick.includes(o)&&!pick.some(p=>key(p)===key(o)&&p.alt===o.alt&&p.dis===o.dis))pick.push(o)}
 const bags=by('canta');
 if(bags.length)for(const o of pick){const base=[o.ust,o.tek,o.alt,o.dis,o.ayak].filter(Boolean);
  o.canta=top(bags,1,b=>colorScore([...base,b]).s-Math.abs(b.tarz-F)*1.2+recency(b)*.5-(b.tur==='Sırt çantası'&&F>=2.3?2:0)+(shuffle?Math.random():0))[0]}
 return{N,F,pick,alts:{ust:U,alt:A,tek:T,dis:D,ayak:S,canta:bags},missing:{mont:cold&&D.length>0&&!WD.length,bot:N.snow&&S.length>0&&!SB.length,dis:N.W>=4&&!D.length,ust:!U.length&&!T.length,alt:!A.length&&!T.length,ayak:!S.length}}
}
function accentFor(o){
 const pcs=[o.ust,o.tek,o.alt,o.dis].filter(Boolean),sat=pcs.map(renkOf).filter(c=>!c.notr);
 const mood=MOODCOL[ans.ruh]||MOODCOL.sakin;
 if(!sat.length){const m=mood.map(n=>RMAP[n]).find(c=>!c.notr)||RMAP.Bordo;return m}
 const h=hsl(sat[0].hex).h;let best=null,bd=1e9;for(const [ad,hex,n] of RENK){if(n||sat.some(c=>c.ad===ad))continue;const d=Math.abs(hueD(h,hsl(hex).h)-(ans.gor==='renkli'||ans.ruh==='enerjik'?180:30));if(d<bd){bd=d;best=RMAP[ad]}}return best
}
function whyLines(o,N){
 const out=[];const t=wxTemp();
 if(t!=null){const tt=Math.round(N.t),ek=N.snow?' ve kar var':N.rain?' ve yağış ihtimali var':'';if(o.dis&&N.t<5&&o.dis.k<3)out.push(`Gün içinde ortalama hissedilen ${tt}°${ek}; ${nameOf(o.dis).toLocaleLowerCase('tr')} bu soğuk için ince, mont ya da kaban daha uygun.`);else if(o.dis)out.push(`Gün içinde ortalama hissedilen ${tt}°${ek}; ${nameOf(o.dis).toLocaleLowerCase('tr')} seni korur.`);else if(N.t<5)out.push(`Gün içinde ortalama hissedilen ${tt}°${ek}; dışarı çıkacaksan mont ya da kaban şart.`);else if(N.W<=2.1)out.push(`Gün içinde ortalama hissedilen ${tt}°, hafif giyinmek için uygun bir gün.`);else out.push(`Gün içinde ortalama hissedilen ${tt}°; dış giyime gerek yok.`)}
 if((['Etek','Mini etek'].includes(o.alt?.tur)||(o.tek&&o.tek.tur!=='Tulum'))&&N.t<13)out.push('Altına kalın çorap ya da tayt giy.');
 if(o.ayak&&(N.snow||N.rain)&&['Spor ayakkabı','Babet','Sandalet','Topuklu'].includes(o.ayak.tur))out.push(`${N.snow?'Karda':'Yağmurda'} ${o.ayak.tur.toLocaleLowerCase('tr')} ıslanır; ${N.snow?'bot':'su geçirmeyen bir ayakkabı'} daha uygun.`);
 if(o.cwhy)out.push(o.cwhy);
 if(['Bot','Çizme'].includes(o.ayak?.tur)&&(N.snow||N.W>=5))out.push(`${o.ayak.tur} soğukta ve ıslak zeminde ayağını sıcak tutar.`);
 const renkli=[o.ust,o.tek,o.alt,o.dis].filter(Boolean).some(p=>!renkOf(p).notr);
 if(out.length<3&&['keyifsiz','enerjik'].includes(ans.ruh)&&!renkli)out.push('Kombin sade kaldı; rengi aksesuardan al.');
 else if(MOODWHY[ans.ruh]&&out.length<3)out.push(MOODWHY[ans.ruh]);
 return out.slice(0,3)
}
function drawQ(){for(const k of['ruh','plan','gor'])chips($('q-'+k),Q[k],ans[k],v=>{ans[k]=v;ls.set('ans',ans);rebuild()})}
function rebuild(){shuffle=0;shown.clear();pickI=0;lastBuild=items.some(i=>['ust','tek'].includes(slotOf(i)))?build():null;if(lastBuild)lastBuild.pick.forEach(o=>shown.add(okey(o)));renderToday()}
const LAYOUT={
 dis:{dis:[1,2,50,60],ust:[51,2,46,42],tek:[51,2,46,94],alt:[52,42,40,56],ayak:[3,66,38,30],canta:[34,58,22,28]},
 yok:{ust:[3,2,56,52],tek:[6,2,50,95],alt:[56,4,40,64],ayak:[5,60,46,36],canta:[60,70,34,28]}};
function renderToday(){
 const has=items.length>0;$('noItems').hidden=has;
 const N=need(),[v,w]=verdict(N);$('verdict').textContent=v;$('verdictWhy').textContent=w;
 const b=lastBuild;$('outfit').hidden=!b||!b.pick.length;
 if(has&&(!b||!b.pick.length)){$('outfit').hidden=false;$('board').innerHTML='';$('layers').innerHTML='';$('seg').innerHTML='';$('why').innerHTML='';$('accLine').innerHTML='';$('wear').hidden=true;$('missLine').textContent='Kombin için dolabında en az bir üst ve bir alt olmalı.';return}
 $('wear').hidden=false;if(!b)return;
 $('seg').innerHTML=b.pick.map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===pickI}">Öneri ${i+1}</button>`).join('');
 const o=b.pick[pickI];const L=o.dis?LAYOUT.dis:LAYOUT.yok;
 const pcs=[['dis',o.dis],['ust',o.ust],['tek',o.tek],['alt',o.alt],['ayak',o.ayak],['canta',o.canta]].filter(x=>x[1]);
 $('board').innerHTML=pcs.map(([s,p])=>{const r=L[s];return r?`<div class="pz${p.blob?'':' nf'}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%">${p.blob?pieceImg(p):`<div class="tag"><i style="background:${renkOf(p).hex}"></i><span>${esc(nameOf(p))}<small>fotoğrafı yok</small></span></div>`}</div>`:''}).join('');
 const rows=[['dis',o.dis],['ust',o.ust],['tek',o.tek],['alt',o.alt],['ayak',o.ayak],['canta',o.canta]].filter(([s,p])=>p||(s==='dis'&&b.alts.dis.length));
 $('layers').innerHTML=rows.map(([s,p])=>`<div class="layer"><div class="th">${p?(p.blob?`<img src="${urlOf(p.blob)}" alt="">`:swatchHtml(p,false)):''}</div><div class="nm"><small>${SLOTKISA[s]}</small><span>${p?esc(nameOf(p)):'Yok'}</span></div>${(b.alts[s]||[]).length>1||(s==='dis'&&b.alts.dis.length)?`<button class="arrow" type="button" data-s="${s}" data-d="-1" aria-label="Önceki ${SLOTKISA[s]}">‹</button><button class="arrow" type="button" data-s="${s}" data-d="1" aria-label="Sonraki ${SLOTKISA[s]}">›</button>`:''}</div>`).join('');
 $('why').innerHTML=whyLines(o,b.N).map(l=>`<li>${esc(l)}</li>`).join('');
 const ac=accentFor(o);$('accLine').innerHTML=ac?`<i class="dot" style="background:${ac.hex}"></i><span>Atkı, kravat ya da çorapta ${esc(ac.ad.toLocaleLowerCase('tr'))} iyi durur.</span>`:'';
 const miss=Object.entries(b.missing).filter(x=>x[1]).map(x=>({mont:'bu soğuğa uygun mont ya da kaban',bot:'karda giyilecek bot',dis:'dış giyim',ust:'üst',alt:'alt',ayak:'ayakkabı'}[x[0]]));
 $('missLine').textContent=miss.length?`Dolabında ${miss.join(', ')} yok; ekledikçe öneriler tamamlanır.`:'';
 const worn=(o.ust||o.tek)?.worn?.includes(dkey())&&(o.alt?o.alt.worn?.includes(dkey()):true);$('wear').textContent=worn?'Bugün giyildi ✓':'Bugün bunu giydim';$('wear').disabled=!!worn}
$('seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;pickI=+b.dataset.i;$('wornMsg').textContent='';renderToday()};
$('layers').onclick=e=>{const a=e.target.closest('.arrow');if(!a||!lastBuild)return;const s=a.dataset.s,o=lastBuild.pick[pickI];let list=lastBuild.alts[s]||[];if(s==='dis')list=[null,...list];if(!list.length)return;
 const i=list.indexOf(o[s]??null);o[s]=list[(i+(+a.dataset.d)+list.length)%list.length]??null;if(s==='tek'&&!o.tek)o.ust=o.ust||lastBuild.alts.ust[0];const r=scoreOutfit(o,lastBuild.N,lastBuild.F);o.cwhy=r.cwhy;renderToday()};
$('shuffle').onclick=()=>{shuffle++;pickI=0;lastBuild=build();lastBuild.pick.forEach(o=>shown.add(okey(o)));$('wornMsg').textContent='';renderToday()};
$('wear').onclick=async()=>{const o=lastBuild?.pick[pickI];if(!o)return;const k=dkey(),ps=[o.ust,o.tek,o.alt,o.dis,o.ayak,o.canta].filter(Boolean);
 for(const p of ps){p.worn=[...(p.worn||[]).filter(x=>x!==k),k].slice(-40);await DB.put(p)}
 const g={id:'g'+uid(),gun:k,ids:ps.map(p=>p.id)};await DB.put(g,'gunler');gunler.push(g);
 $('wornMsg').textContent='Kaydettim; bu parçaları birkaç gün geri planda tutarım.';renderToday();renderDays()};
function renderDays(){const g=[...gunler].sort((a,b)=>b.gun.localeCompare(a.gun)).slice(0,14);$('daysBox').hidden=!g.length;
 $('days').innerHTML=g.map(x=>{const f=new Date(x.gun+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
  let im='';if(x.foto)im=`<img src="${urlOf(x.foto)}" alt="${esc(f)} kombini">`;else{const p=items.find(i=>x.ids?.includes(i.id)&&['ust','tek'].includes(slotOf(i)));im=p?.blob?`<img src="${urlOf(p.blob)}" alt="" style="object-fit:contain;background:var(--card);padding:8px">`:`<div style="width:96px;height:128px;border-radius:14px;overflow:hidden">${p?swatchHtml(p,false):''}</div>`}
  return `<div class="day">${im}<span>${esc(f)}</span></div>`}).join('')}

/* ---------- dolap ---------- */
let fslot='hepsi',selMode=false;const sel=new Set();
function renderCloset(){
 const n=items.length;$('countLine').textContent=n?`${n} parça`:'Henüz parça yok';
 const order=['dis','ust','tek','alt','ayak','canta','aks'],slots=order.filter(s=>items.some(i=>slotOf(i)===s));
 chips($('fSlot'),[['hepsi','Hepsi'],...slots.map(s=>[s,SLOTAD[s]])],fslot,v=>{fslot=v;renderCloset()});
 const old=items.filter(i=>i.cut&&!i.orig&&!i.bg);$('oldBanner').hidden=!old.length;
 $('oldBanner').innerHTML=old.length?`Önceki sürümün kestiği ${old.length} parça var; bunların orijinal fotoğrafı saklanmamış. <button class="link" type="button" id="selOld">Hepsini seç</button>, beğenmediklerinin seçimini kaldırıp sil.`:'';
 $('selBtn').hidden=!n;
 if(!n){$('closet').innerHTML=`<div class="empty"><svg viewBox="0 0 24 24"><path d="M12 6a2 2 0 1 1 2-2"/><path d="M12 6v1.5L3 15a1.6 1.6 0 0 0 1 2.9h16a1.6 1.6 0 0 0 1-2.9L12 7.5"/></svg><h2 style="margin-top:10px">Dolabın boş</h2><p class="muted">Sağ alttaki + ile kıyafet ekle.</p></div>`;return}
 $('closet').className=selMode?'sel':'';
 $('closet').innerHTML=slots.filter(s=>fslot==='hepsi'||fslot===s).map(s=>{const its=items.filter(i=>slotOf(i)===s);return `<div class="sec"><h3>${SLOTAD[s]}</h3><span class="small muted">${its.length}</span></div><div class="grid">${its.map(i=>`<button type="button" class="it" data-id="${esc(i.id)}" aria-pressed="${sel.has(i.id)}"><div class="im${i.cut?' ':''}">${pieceImg(i)}</div><div class="cap">${esc(nameOf(i))}</div><i class="tick"></i></button>`).join('')}</div>`}).join('');
 drawSel()}
function drawSel(){$('selbar').hidden=!selMode;$('selCount').textContent=`${sel.size} seçili`;$('selDel').disabled=!sel.size;$('selBtn').textContent=selMode?'Bitti':'Seç';$('fab').hidden=selMode||curTab!=='dolap'}
function selOff(){selMode=false;sel.clear();drawSel();$('closet').className=''}
$('selBtn').onclick=()=>{selMode=!selMode;sel.clear();renderCloset()};
$('selCancel').onclick=()=>{selOff();renderCloset()};
let delArm=0;
$('selDel').onclick=async()=>{if(Date.now()-delArm>5000){delArm=Date.now();$('selDel').textContent=`${sel.size} parçayı sil?`;return}
 for(const id of sel){const it=items.find(x=>x.id===id);if(it){dropUrl(it.blob);await DB.del(id)}}items=items.filter(x=>!sel.has(x.id));$('selDel').textContent='Sil';selOff();renderCloset();rebuild()};
$('oldBanner').onclick=e=>{if(e.target.id!=='selOld')return;selMode=true;sel.clear();items.filter(i=>i.cut&&!i.orig&&!i.bg).forEach(i=>sel.add(i.id));renderCloset()};
$('closet').onclick=e=>{const b=e.target.closest('.it');if(!b)return;const id=b.dataset.id;
 if(selMode){sel.has(id)?sel.delete(id):sel.add(id);b.setAttribute('aria-pressed',sel.has(id));drawSel();return}
 const it=items.find(x=>x.id===id);if(it)openItem({...it},false)};

/* ---------- kıyafet düzenleme ---------- */
let cur=null,curNew=false,quick=false;
const turOpts=sel=>Object.keys(SLOTAD).map(s=>`<optgroup label="${SLOTAD[s]}">${TUR.filter(t=>t[1]===s&&(t[0]===sel||turVisible(t[0]))).map(t=>`<option value="${esc(t[0])}"${t[0]===sel?' selected':''}>${esc(t[0])}</option>`).join('')}</optgroup>`).join('');
const renkOpts=sel=>RENK.map(r=>`<option value="${esc(r[0])}"${r[0]===sel?' selected':''}>${esc(r[0])}</option>`).join('');
function drawItem(){const it=cur;
 $('itImg').innerHTML=it.blob?`<img src="${urlOf(it.blob)}" alt="">`:`<div style="width:60%;height:80%">${swatchHtml(it)}</div>`;$('itImg').classList.toggle('checker',!!it.cut);
 $('itTitle').textContent=curNew?'Yeni kıyafet':nameOf(it);
 const w=(it.worn||[]).length;$('itWorn').textContent=w?`${w} kez giyildi`:'';
 $('itTur').innerHTML=`<option value=""${it.tur?'':' selected'}>Türünü seç…</option>`+turOpts(it.tur);
 const r=$('itRenk');r.innerHTML=RENK.map(([ad,hex])=>`<button type="button" class="sw2" style="background:${hex}" data-v="${esc(ad)}" aria-label="${esc(ad)}" aria-pressed="${ad===it.renk}"></button>`).join('');$('itRenkAd').textContent=it.renk||'';
 chips($('itKal'),KAL.map((t,i)=>[String(i+1),t]),String(it.k),v=>cur.k=+v);chips($('itTarz'),TARZ.map((t,i)=>[String(i+1),t]),String(it.tarz),v=>cur.tarz=+v);
 $('itAd').value=it.ad||'';$('itDel').hidden=curNew;$('itNext').hidden=!(curNew&&quick);
 $('itPhotoL').textContent=it.blob?'Fotoğrafı değiştir':'Fotoğraf ekle';$('itOrig').hidden=!(it.cut&&it.orig);$('itCut').hidden=!(it.blob&&!it.cut&&bgMode()!=='kapali');$('itMsg').textContent=''}
function openItem(it,isNew){cur=it;curNew=isNew;drawItem();openSheet('item')}
$('itTur').onchange=e=>{cur.tur=e.target.value;if(cur.tur&&curNew){cur.k=TMAP[cur.tur].k;cur.tarz=TMAP[cur.tur].tarz}drawItem()};
$('itRenk').onclick=e=>{const b=e.target.closest('button');if(!b)return;cur.renk=b.dataset.v;$('itRenk').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('itRenkAd').textContent=cur.renk;if(!cur.blob)drawItem()};
async function saveItem(){if(!cur.tur){$('itMsg').textContent='Önce türünü seç.';return false}cur.ad=$('itAd').value.trim();const it={...cur};await DB.put(it);const i=items.findIndex(x=>x.id===it.id);i>=0?items[i]=it:items.push(it);return true}
$('itSave').onclick=async()=>{if(!await saveItem())return;quick=false;closeSheets();renderCloset();rebuild()};
$('itNext').onclick=async()=>{if(!await saveItem())return;renderCloset();openItem(newItem({renk:'Siyah'}),true);$('itMsg').textContent='Kaydedildi. Sıradakini seç.'};
$('itDel').onclick=async()=>{if(Date.now()-delArm>4000){delArm=Date.now();$('itMsg').textContent='Silmek için Sil\'e bir kez daha dokun.';return}
 dropUrl(cur.blob);await DB.del(cur.id);items=items.filter(x=>x.id!==cur.id);closeSheets();renderCloset();rebuild()};
$('itOrig').onclick=()=>{if(!cur.orig)return;cur.blob=cur.orig;cur.orig=null;cur.cut=false;cur.bg=null;drawItem();$('itMsg').textContent='Orijinal fotoğraf kullanılacak. Kaydet\'e dokun.'};
$('itCut').onclick=async()=>{if(!cur.blob)return;$('itMsg').textContent='Arka plan temizleniyor…';progTo($('itMsg'),'Temizleme');
 try{const c=canvasOf(await loadImg(cur.blob),1024),t=await removeBg(c);if(!t){$('itMsg').textContent='Bu fotoğrafta kıyafeti ayıramadım; olduğu gibi kalsın.';return}
  cur.orig=cur.blob;cur.blob=await blobOf(t,'image/png');cur.cut=true;cur.bg='rmbg';drawItem();$('itMsg').textContent='Temizlendi. Beğenmezsen "Orijinal fotoğrafa dön".'}
 catch{$('itMsg').textContent='Arka plan temizleme bu cihazda çalışmadı; fotoğraf olduğu gibi kalır.'}finally{progFn=null}};
$('itPhoto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('itMsg').textContent='Fotoğraf hazırlanıyor…';
 try{const p=await prepare(f);dropUrl(cur.blob);Object.assign(cur,{blob:p.blob,orig:p.orig,cut:p.cut,bg:p.bg});if(!cur.renkSet)cur.renk=p.renk;drawItem();$('itMsg').textContent=p.note||''}catch{$('itMsg').textContent='Fotoğraf açılamadı.'}};
$('quickAdd').onclick=()=>{quick=true;openItem(newItem({renk:'Siyah'}),true)};
const newItem=o=>({id:uid(),tur:'',renk:'Gri',k:2,tarz:2,ad:'',worn:[],eklendi:dkey(),...o});
/* ---------- fotoğraftan ekleme ---------- */
async function prepare(file){ // tek kıyafet fotoğrafı: önce olduğu gibi, sonra arka plan silinir
 const im=await loadImg(file),c=canvasOf(im,1024),origBlob=await blobOf(canvasOf(im,900));
 if(/png|webp/.test(file.type||'')&&alphaInfo(c)>.08){const t=trimCanvas(c);const cc=t?t.c:c;return{blob:await blobOf(cc,'image/png'),orig:null,cut:true,bg:'ios',renk:domColor(cc,true),note:'Saydam görsel olduğu gibi alındı.'}}
 const base={blob:origBlob,orig:null,cut:false,bg:null,renk:domColor(c,false)};
 if(bgMode()==='kapali')return base;
 try{const t=await removeBg(c);if(!t)return{...base,note:'Kıyafeti ayıramadım; fotoğraf olduğu gibi kalır.'};
  return{blob:await blobOf(t,'image/png'),orig:origBlob,cut:true,bg:'rmbg',renk:domColor(t,true)}}
 catch(e){return{...base,note:'Arka plan temizleme çalışmadı; fotoğraf olduğu gibi kalır.',fail:true}}}
let rev={list:[],stop:false,busy:false};
function revRow(p,i){
 const img=p.blob?`<img src="${urlOf(p.cut&&p.useOrig?p.orig:p.blob)}" alt="">`:'';
 const both=p.cut&&p.orig;
 return `<div class="rv"><div class="pv ${p.cut&&!p.useOrig?'checker':''}">${img}${p.busy?`<span class="busy">${esc(p.busy)}</span>`:''}</div>
  ${both?`<div class="seg" style="margin-top:10px"><button type="button" data-f="cut" data-i="${i}" aria-pressed="${!p.useOrig}">Arka planı silinmiş</button><button type="button" data-f="orig" data-i="${i}" aria-pressed="${!!p.useOrig}">Orijinal</button></div>`:''}
  ${p.note?`<p class="small muted" style="margin:8px 0 0">${esc(p.note)}</p>`:''}
  <div class="fields"><select data-f="tur" data-i="${i}" aria-label="Türü"><option value=""${p.tur?'':' selected'}>Türünü seç…</option>${turOpts(p.tur)}</select>
  <select data-f="renk" data-i="${i}" aria-label="Rengi">${renkOpts(p.renk)}</select></div>
  <label class="ck" style="margin-top:6px"><input type="checkbox" data-f="sel" data-i="${i}"${p.sel?' checked':''}> Dolaba ekle</label></div>`}
function drawRev(){$('revList').innerHTML=rev.list.map(revRow).join('');const n=rev.list.filter(p=>p.sel).length;$('revOk').textContent=n?`Dolaba ekle (${n})`:'Dolaba ekle';$('revOk').disabled=rev.busy||!n}
async function startRev(files){
 rev={list:[],stop:false,busy:true};$('revTitle').textContent=files.length>1?`${files.length} kıyafet`:'Yeni kıyafet';
 openSheet('rev');const msg=$('revMsg');
 for(const f of files){try{const im=await loadImg(f),c=canvasOf(im,900);rev.list.push(newItem({blob:await blobOf(c),renk:domColor(c,false),sel:true,busy:bgMode()==='kapali'?'':'Sırada',_f:f}))}catch{}}
 if(!rev.list.length){msg.textContent='Fotoğraf açılamadı, başka bir fotoğraf dene.';rev.busy=false;drawRev();return}
 drawRev();
 for(const p of rev.list){if(rev.stop)break;p.busy=bgMode()==='kapali'?'':'Arka plan temizleniyor…';drawRev();progTo(msg,'Arka plan temizleme');
  try{const r=await prepare(p._f);dropUrl(p.blob);Object.assign(p,{blob:r.blob,orig:r.orig,cut:r.cut,bg:r.bg,renk:r.renk,note:r.note||''});if(r.fail&&!rev.warned){rev.warned=1;msg.textContent='Arka plan temizleme bu cihazda çalışmadı; fotoğraflar olduğu gibi eklenecek.'}}catch{}
  p.busy='';if(!p.tur)p.tur='';drawRev()}
 progFn=null;rev.busy=false;if(!rev.warned)msg.textContent='Her parçanın türünü seç; renk yanlışsa düzelt.';drawRev()}
$('revList').onclick=e=>{const b=e.target.closest('.seg button');if(!b)return;const p=rev.list[+b.dataset.i];p.useOrig=b.dataset.f==='orig';drawRev()};
$('revList').onchange=e=>{const t=e.target,p=rev.list[+t.dataset.i];if(!p)return;const f=t.dataset.f;
 if(f==='sel')p.sel=t.checked;else if(f==='tur'){p.tur=t.value;if(p.tur){p.k=TMAP[p.tur].k;p.tarz=TMAP[p.tur].tarz}}else if(f==='renk')p.renk=t.value;drawRev()};
$('revCancel').onclick=()=>{rev.stop=true;rev.list.forEach(p=>{dropUrl(p.blob);dropUrl(p.orig)});closeSheets()};
$('revOk').onclick=async()=>{const add=rev.list.filter(p=>p.sel);if(add.some(p=>!p.tur)){$('revMsg').textContent='Eklenecek parçalardan birinin türü seçilmemiş.';return}
 $('revOk').disabled=true;
 for(const p of add){const it={id:p.id,tur:p.tur,renk:p.renk,k:p.k,tarz:p.tarz,ad:'',worn:[],eklendi:dkey(),blob:p.useOrig?p.orig:p.blob,orig:p.useOrig?null:p.orig||null,cut:p.cut&&!p.useOrig,bg:p.useOrig?null:p.bg||null};await DB.put(it);items.push(it)}
 closeSheets();tab('dolap');$('countLine').textContent=`${add.length} parça eklendi · toplam ${items.length}`;rebuild()};
$('pickItems').onchange=e=>{const f=[...e.target.files];e.target.value='';if(f.length)startRev(f.slice(0,30))};

/* ---------- iPhone'da kesilmiş görseli yapıştırma ---------- */
async function takePasted(blobs){const imgs=blobs.filter(b=>b&&/^image\//.test(b.type));if(!imgs.length){$('pasteMsg').textContent='Panoda görsel bulamadım. Fotoğraflar\'da kıyafete basılı tutup Kopyala\'ya dokunduğundan emin ol.';return}
 const files=imgs.map((b,i)=>new File([b],'yapistir'+i+'.png',{type:b.type}));closeSheets();startRev(files)}
$('pasteBox').addEventListener('paste',e=>{e.preventDefault();const fs=[...(e.clipboardData?.items||[])].filter(x=>x.kind==='file').map(x=>x.getAsFile());takePasted(fs);$('pasteBox').textContent='Buraya basılı tut ve Yapıştır\'a dokun'});
$('pasteBox').addEventListener('drop',e=>{e.preventDefault();takePasted([...(e.dataTransfer?.files||[])])});
$('pasteBox').addEventListener('input',()=>{$('pasteBox').textContent='Buraya basılı tut ve Yapıştır\'a dokun'});
$('clipBtn').onclick=async()=>{try{const its=await navigator.clipboard.read(),bs=[];for(const it of its){const t=it.types.find(x=>x.startsWith('image/'));if(t)bs.push(await it.getType(t))}takePasted(bs)}catch{$('pasteMsg').textContent='Panoya erişilemedi; kutuya basılı tutup Yapıştır\'ı dene.'}};

/* ---------- bugün üstümdeki kombin: kesilmez, günlüğe girer ---------- */
const GROUPS=[['ust',['Upper-clothes']],['pant',['Pants']],['etek',['Skirt']],['tek',['Dress']],['ayak',['Left-shoe','Right-shoe']],['canta',['Bag']]];
let worn=null;
function resetWorn(){worn=null;$('wnBody').innerHTML='';$('wnMsg').textContent='';$('wnOk').hidden=true}
async function readOutfit(c){ // yalnızca tür ve renk okur, parça kesmez
 const seg=await getSeg(),u=URL.createObjectURL(await blobOf(c,'image/jpeg',.9));let out;try{out=await seg(u)}finally{URL.revokeObjectURL(u)}
 const by={};for(const o of out||[])by[o.label]=o.mask;const W=c.width,H=c.height,g=c.getContext('2d',{willReadFrequently:true}),px=g.getImageData(0,0,W,H).data,res=[];
 for(const [k,labels] of GROUPS){const bk={};let n=0;for(const l of labels){const m=by[l];if(!m)continue;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const v=m.data[Math.floor(y*m.height/H)*m.width+Math.floor(x*m.width/W)];if(v>127){n++;const i=(y*W+x)*4,kk=(px[i]>>5)+'-'+(px[i+1]>>5)+'-'+(px[i+2]>>5),b=bk[kk]||(bk[kk]=[0,0,0,0]);b[0]+=px[i];b[1]+=px[i+1];b[2]+=px[i+2];b[3]++}}}
  if(n<(W*H/4)*.004)continue;const t=Object.values(bk).sort((a,b)=>b[3]-a[3])[0],renk=nearest(t[0]/t[3],t[1]/t[3],t[2]/t[3]);
  const tur=k==='ust'?'Uzun kollu':k==='pant'?(['Kot mavisi','Mavi','Açık mavi'].includes(renk)?'Kot':'Pantolon'):k==='etek'?'Etek':k==='tek'?'Elbise':k==='ayak'?(renk==='Beyaz'?'Spor ayakkabı':'Ayakkabı'):'Çanta';res.push({tur,renk})}
 return res}
$('pickWorn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;resetWorn();
 try{const im=await loadImg(f),c=canvasOf(im,1080),foto=await blobOf(c,'image/jpeg',.85);worn={foto,parca:[]};
  $('wnBody').innerHTML=`<img src="${urlOf(foto)}" alt="" style="width:100%;max-height:340px;object-fit:contain;border-radius:16px;background:var(--soft)">`;$('wnOk').hidden=false;
  $('wnMsg').textContent='Fotoğraftaki parçaları okuyorum…';progTo($('wnMsg'),'Kıyafet tanıma');
  try{const ps=await readOutfit(canvasOf(im,640));worn.parca=ps.map(p=>{const s=TMAP[p.tur].slot,m=items.filter(i=>slotOf(i)===s&&i.renk===p.renk);return{...p,match:m.find(i=>i.tur===p.tur)||m[0]||null,on:true}});drawWorn()}
  catch{$('wnMsg').textContent='Parçaları okuyamadım; fotoğraf yine de bugünün kaydı olarak saklanır.'}finally{progFn=null}}
 catch{$('wnMsg').textContent='Fotoğraf açılamadı.'}};
function drawWorn(){if(!worn)return;const rows=worn.parca.map((p,i)=>`<label class="ck"><input type="checkbox" data-i="${i}"${p.on?' checked':''}> <i class="dot" style="background:${RMAP[p.renk].hex}"></i>${esc(p.renk)} ${esc(p.tur.toLocaleLowerCase('tr'))}: ${p.match?`dolabındaki “${esc(nameOf(p.match))}” giyildi sayılır`:'dolaba fotoğrafsız eklenir'}</label>`).join('');
 $('wnBody').querySelector('.wnl')?.remove();$('wnBody').insertAdjacentHTML('beforeend',`<div class="wnl" style="margin-top:10px">${rows||'<p class="small muted">Belirgin bir parça bulamadım.</p>'}</div>`);$('wnMsg').textContent=rows?'Yanlış olanların işaretini kaldır.':''}
$('wnBody').onchange=e=>{const t=e.target;if(t.dataset.i!=null)worn.parca[+t.dataset.i].on=t.checked};
$('wnOk').onclick=async()=>{if(!worn)return;const k=dkey(),ids=[];
 for(const p of worn.parca.filter(p=>p.on)){let it=p.match;if(!it){it=newItem({tur:p.tur,renk:p.renk,k:TMAP[p.tur].k,tarz:TMAP[p.tur].tarz});items.push(it)}it.worn=[...(it.worn||[]).filter(x=>x!==k),k].slice(-40);await DB.put(it);ids.push(it.id)}
 const g={id:'g'+uid(),gun:k,ids,foto:worn.foto};await DB.put(g,'gunler');gunler.push(g);closeSheets();renderDays();rebuild();renderCloset()};

/* ---------- hafta ---------- */
async function fetchWeek(){const p=place();if(!p){$('week').innerHTML='<p class="muted">Haftanın havası için önce konum seç.</p>';return}
 try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,weather_code,snowfall_sum&timezone=auto&forecast_days=7`;
  const j=await (await fetch(u)).json(),D=j.daily||{};const days=(D.time||[]).map((t,i)=>{const dc=num(D.weather_code?.[i]);const kar=(num(D.snowfall_sum?.[i])??0)>0||[71,73,75,77,85,86].includes(dc);
   return{gun:t,min:num(D.temperature_2m_min?.[i]),max:num(D.temperature_2m_max?.[i]),fmin:num(D.apparent_temperature_min?.[i]),fmax:num(D.apparent_temperature_max?.[i]),yagis:num(D.precipitation_probability_max?.[i]),durum:WCODE[dc]||'',kar,yagmur:!kar&&((num(D.precipitation_probability_max?.[i])??0)>=50||[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(dc))}});
  ls.set('week',{gun:dkey(),days});renderWeek(days)}catch{$('week').innerHTML='<p class="muted">Haftanın havası alınamadı.</p>'}}
function renderWeek(days){const keep=wx,ks=shuffle;
 const used={};
 $('week').innerHTML=days.map((d,i)=>{wx=d;shuffle=0;const N=need(),[v]=verdict(N);let pick=null,wm='';try{if(items.length){const bb=build();wm=bb.missing.mont?'Dolabında bu soğuğa uygun mont ya da kaban yok.':bb.missing.bot?'Karlı gün için dolabında bot yok.':'';const ps=bb.pick.filter(o=>o.score>=bb.pick[0].score-2.5),ids=o=>[o.dis,o.ust,o.tek,o.alt].filter(Boolean).map(x=>x.id),c=o=>ids(o).reduce((a,id)=>a+(used[id]||0),0);pick=ps.slice().sort((a,b)=>c(a)-c(b))[0];if(pick)ids(pick).forEach(id=>used[id]=(used[id]||0)+1)}}catch{}
  const dt=new Date(d.gun+'T12:00'),gn=i===0?'Bugün':i===1?'Yarın':dt.toLocaleDateString('tr-TR',{weekday:'long'});
  const pcs=pick?[pick.dis,pick.ust||pick.tek,pick.alt,pick.ayak].filter(Boolean):[];
  return `<div class="card" style="padding:14px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><b style="font-size:16px">${esc(gn)}</b><div class="small muted">${esc(dt.toLocaleDateString('tr-TR',{day:'numeric',month:'long'}))} · ${esc(d.durum)}</div></div><div style="text-align:right"><b style="font-size:20px">${Math.round(d.max)}°</b> <span class="muted">${Math.round(d.min)}°</span>${(d.yagis??0)>=30?`<div class="small muted">yağış %${Math.round(d.yagis)}</div>`:''}</div></div>
   <div class="row" style="margin-top:10px;flex-wrap:nowrap"><span class="chip" style="pointer-events:none">${esc(v)}</span><div class="row" style="gap:6px;flex-wrap:nowrap">${pcs.map(p=>`<div class="th" style="width:40px;height:40px;border-radius:10px;background:var(--soft);display:flex;align-items:center;justify-content:center;overflow:hidden">${p.blob?`<img src="${urlOf(p.blob)}" alt="" style="max-width:36px;max-height:36px;object-fit:contain">`:swatchHtml(p,false)}</div>`).join('')}</div></div>
   ${pcs.length?`<p class="small muted" style="margin:8px 0 0">${esc(pcs.map(nameOf).join(' + '))}</p>`:''}${wm?`<p class="small" style="margin:6px 0 0;color:var(--warn)">${esc(wm)}</p>`:''}</div>`}).join('');
 wx=keep;shuffle=ks}

/* ---------- sen ---------- */
const USUME=[['cok','Çok üşürüm',-3],['normal','Normal',0],['az','Az üşürüm',3]];
const KIMIN=[['e','Erkek'],['k','Kadın'],['h','Hepsi']];
const KADIN=new Set(['Bluz','Tunik','Body','Etek','Mini etek','Tayt','Elbise','Triko elbise','Abiye','Topuklu','Babet','Şal']);
const turVisible=t=>ls.get('kimin','h')!=='e'||!KADIN.has(t);
function drawSen(){
 chips($('usume'),USUME.map(u=>[u[0],u[1]]),ls.get('usume','normal'),v=>{ls.set('usume',v);rebuild();const w=ls.get('week',null);if(w)renderWeek(w.days)});
 chips($('kimin'),KIMIN,ls.get('kimin','h'),v=>{ls.set('kimin',v)});
 chips($('bgMode'),[['oto','Açık'],['kapali','Kapalı']],bgMode(),v=>{ls.set('bgMode',v);$('bgMsg').textContent=v==='kapali'?'Fotoğraflar olduğu gibi eklenir.':'Yeni fotoğrafların arka planı silinir.'});
 $('demoCard').hidden=!items.some(i=>i.demo)}
$('rmDemo').onclick=async()=>{for(const it of items.filter(i=>i.demo))await DB.del(it.id);items=items.filter(i=>!i.demo);drawSen();renderCloset();rebuild()};

/* ---------- yedek ---------- */
const toData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
const fromData=u=>{const [h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.slice(5,h.indexOf(';'))})};
const okImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(s);
$('backup').onclick=async()=>{$('bkMsg').textContent='Yedek hazırlanıyor…';
 try{const out=[];for(const it of items){const {blob,orig,...r}=it;out.push({...r,img:blob?await toData(blob):undefined,orig:orig?await toData(orig):undefined})}
  const gs=[];for(const g of gunler){const {foto,...r}=g;gs.push({...r,foto:foto?await toData(foto):undefined})}
  const name=`dolap-yedek-${dkey()}.json`,blob=new Blob([JSON.stringify({v:2,items:out,gunler:gs,ayar:{usume:ls.get('usume','normal'),kimin:ls.get('kimin','h')}})],{type:'application/json'}),file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Dolap yedeği'});$('bkMsg').textContent='Yedek hazır.'}catch(e){$('bkMsg').textContent=e?.name==='AbortError'?'Yedek kaydedilmedi.':'Paylaşılamadı, yeniden dene.'}return}
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);$('bkMsg').textContent='Yedek dosyası indirildi.'}
 catch{$('bkMsg').textContent='Yedek alınamadı, yeniden dene.'}};
$('restore').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(!Array.isArray(j.items))throw 0;let n=0;
  for(const r of j.items){if(!r||typeof r.id!=='string'||!TMAP[r.tur])continue;const it={id:r.id,tur:r.tur,renk:RMAP[r.renk]?r.renk:'Gri',k:[1,2,3].includes(r.k)?r.k:2,tarz:[1,2,3].includes(r.tarz)?r.tarz:2,ad:String(r.ad||'').slice(0,80),worn:Array.isArray(r.worn)?r.worn.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)):[],eklendi:r.eklendi,demo:!!r.demo,cut:!!r.cut,bg:typeof r.bg==='string'?r.bg.slice(0,8):null};
   if(okImg(r.img))it.blob=fromData(r.img);if(okImg(r.orig))it.orig=fromData(r.orig);await DB.put(it);const i=items.findIndex(x=>x.id===it.id);i>=0?items[i]=it:items.push(it);n++}
  for(const r of (Array.isArray(j.gunler)?j.gunler:[])){if(!r||typeof r.id!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.gun))continue;const g={id:r.id,gun:r.gun,ids:Array.isArray(r.ids)?r.ids.filter(x=>typeof x==='string'):[]};if(okImg(r.foto))g.foto=fromData(r.foto);await DB.put(g,'gunler');if(!gunler.some(x=>x.id===g.id))gunler.push(g)}
  $('bkMsg').textContent=`${n} parça yüklendi.`;renderCloset();renderDays();rebuild()}catch{$('bkMsg').textContent='Bu dosya bir dolap yedeği değil.'}};

/* ---------- açılış ---------- */
$('dateLine').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
{const c=ls.get('wx',null);if(c&&c.gun===dkey())wx=c}
drawWx();drawQ();
(async()=>{items=await DB.all();gunler=await DB.all('gunler');items.forEach(i=>mem.items.set(i.id,i));gunler.forEach(g=>mem.gunler.set(g.id,g));
 drawSen();rebuild();renderDays();renderCloset();
 const c=ls.get('wx',null);if(place()&&!(c&&c.gun===dkey()))fetchWx();
 const w=ls.get('week',null);if(w&&w.gun===dkey())renderWeek(w.days);
 if(new URLSearchParams(location.search).has('onizleme'))window.__app={tab,openSheet,startRev,items:()=>items};
})();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
