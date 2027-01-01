const C='jeux-v107',F='jeux-polices';const FILES=['./','./index.html','./manifest.json','./config.js','./course.html','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==F).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // polices : gardées en cache pour marcher hors ligne
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(F).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}))));return}
  if(u.origin!==location.origin)return;
  // l'app : réseau d'abord (3 s max), sinon la copie gardée sur le téléphone
  e.respondWith(new Promise(res=>{let done=false;const fall=()=>caches.match(e.request).then(r=>r||(e.request.destination==='iframe'?undefined:caches.match('./index.html')));
    const t=setTimeout(()=>fall().then(r=>{if(!done&&r){done=true;res(r)}}),3000);
    fetch(e.request,{cache:'no-cache'}).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}if(!done){done=true;res(r)}})
      .catch(()=>{clearTimeout(t);fall().then(r=>{if(!done){done=true;res(r||Response.error())}})})}))});
