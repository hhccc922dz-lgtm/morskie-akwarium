const prefix='morskie-akwarium-';
const cacheName=prefix+'11';
const shell=['./','./index.html','./style.css?v=11','./style.css','./aquarium.js?v=11','./aquarium.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./rafa.jpg','./ryby.png?v=11','./ryby.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    if(event.request.mode==='navigate'){
      try{return await fetch(event.request);}
      catch{return cache.match('./index.html');}
    }
    return await cache.match(event.request)||fetch(event.request);
  }));
});











