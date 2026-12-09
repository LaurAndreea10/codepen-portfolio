/* Cache only this game's assets; never delete another portfolio app's caches. */
const PREFIX='carpati-enduro-',CACHE=PREFIX+'v2.1.2';
// Three.js is self-hosted in the shared assets/vendor/ folder, outside this game's scope.
const VENDOR=new URL('../assets/vendor/',self.registration.scope).pathname;
const CORE=['./','./index.html','./expedition-core.js','./trail-systems.js','./case-study.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','../assets/vendor/three/0.170.0/build/three.module.min.js','../assets/forge3d/forge3d.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE))));
// Waiting workers activate only when the user leaves the old page or explicitly updates.
self.addEventListener('message',event=>{if(event.data&&event.data.type==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url),scope=new URL(self.registration.scope);
 if(url.origin===scope.origin&&!url.pathname.startsWith(scope.pathname)&&!url.pathname.startsWith(VENDOR))return;
 const local=url.origin===scope.origin;if(!local)return;
 const network=async()=>{const response=await fetch(request);if(response.ok||response.type==='opaque'){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)).catch(()=>{}))}return response};
 if(request.mode==='navigate'){event.respondWith(network().catch(async()=>await caches.match(request)||await caches.match(new URL('index.html',scope).href)));return}
 if(local&&/\.(js|json|webmanifest|html)$/.test(url.pathname)){event.respondWith(network().catch(()=>caches.match(request)));return}
 event.respondWith(caches.match(request).then(hit=>hit||network()));
});
