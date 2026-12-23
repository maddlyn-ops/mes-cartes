// Stockage de l'app : tout reste sur le téléphone (IndexedDB). Rien n'est envoyé sur internet.
{
const op=new Promise((r,j)=>{const q=indexedDB.open('mes-cartes',1);q.onupgradeneeded=()=>{q.result.createObjectStore('cards');q.result.createObjectStore('photos')};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const tx=async(s,m,f)=>{const d=await op;return new Promise((r,j)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'unavailable'})})};
const all=async s=>{const d=await op;return new Promise((r,j)=>{const o={},q=d.transaction(s).objectStore(s).openCursor();q.onsuccess=()=>{const c=q.result;if(c){o[c.key]=c.value;c.continue()}else r(o)};q.onerror=()=>j(q.error)})};
const urls={};window.photoUrl=id=>urls[id]||'';
const ls=new Set;let D={};
const snap=()=>({docs:Object.keys(D).sort().map(id=>({id,exists:true,data:()=>structuredClone(D[id])})),metadata:{fromCache:false}});
const emit=()=>ls.forEach(f=>f(snap()));
const ready=(async()=>{const[c,p]=await Promise.all([all('cards'),all('photos')]);D=c;for(const k in p)urls[k]=URL.createObjectURL(new Blob([p[k].buf],{type:p[k].type}));navigator.storage?.persist?.().catch(()=>{})})();
const col={doc:id=>({async set(v){await tx('cards','readwrite',s=>s.put(v,id));D[id]=v;emit()},async delete(){await tx('cards','readwrite',s=>s.delete(id));delete D[id];emit()}}),onSnapshot(f,e){ready.then(()=>{ls.add(f);f(snap())},e);return()=>ls.delete(f)}};
const addPhoto=async(id,b)=>{const buf=await b.arrayBuffer();await tx('photos','readwrite',s=>s.put({buf,type:b.type},id));urls[id]=URL.createObjectURL(b)};
const send=async(name,data,type)=>{const f=new File([data],name,{type});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')throw e}return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click()};
const api={
 db:{collection:()=>col},user:{id:async()=>'moi'},
 assets:{async upload(b){const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await addPhoto(id,b);return{id}},async delete(id){await tx('photos','readwrite',s=>s.delete(id));URL.revokeObjectURL(urls[id]);delete urls[id]}},
 downloads:{save:o=>send(o.filename,o.data,/\.vcf$/.test(o.filename)?'text/vcard':'text/calendar')}};
window.claude={use:async n=>api[n]??null};
const b64=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
const un64=s=>{const[h,d]=s.split(','),x=atob(d);return new Blob([Uint8Array.from(x,c=>c.charCodeAt(0))],{type:h.match(/:(.*?);/)?.[1]||'image/jpeg'})};
let kept=null;
window.backup=async()=>{if(!kept){await ready;const p=await all('photos'),photos={};for(const k in p)photos[k]=await b64(new Blob([p[k].buf],{type:p[k].type}));kept=JSON.stringify({app:'mes-cartes',v:1,date:new Date().toISOString(),cards:D,photos})}const t=kept;await send('mes-cartes-'+new Date().toLocaleDateString('fr-CA')+'.json',t,'application/json');kept=null};
window.restore=async f=>{const j=JSON.parse(await f.text());if(j.app!=='mes-cartes'||!j.cards)throw 0;let n=0;for(const k in j.photos||{})if(/^data:image\//.test(j.photos[k]))await addPhoto(k,un64(j.photos[k]));for(const k in j.cards){const v=j.cards[k];if(v&&typeof v==='object'){await tx('cards','readwrite',s=>s.put(v,k));D[k]=v;if(k!=='moi')n++}}emit();return n};
}
