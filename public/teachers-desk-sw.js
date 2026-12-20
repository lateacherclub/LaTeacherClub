// Teacher's Desk service worker. Keep V in sync with VER in teachers-desk.html and bump both when you publish a new version.
const V='td-v10',FILES=['/teachers-desk.html','/teachers-desk.webmanifest','/teachers-desk-icon-192.png','/teachers-desk-icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u);return c.put(u,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('td-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),same=u.origin===location.origin;
if((same&&FILES.includes(u.pathname))||/(^|\.)(fonts\.googleapis|fonts\.gstatic)\.com$/.test(u.hostname)){
e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{const n=(same?fetch(u.href,{cache:'no-cache'}):fetch(r)).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(same?u.pathname:r,res.clone());return res}).catch(()=>m);return m||n})))}});
