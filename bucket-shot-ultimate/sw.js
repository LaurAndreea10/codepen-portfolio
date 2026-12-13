const key='bucket-v3'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.webmanifest'])))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const cache=await caches.open(key)
 try{
 const r=await fetch(e.request)
 if(r.ok&&e.request.mode==='navigate')await cache.put('./index.html',r.clone())
 return r
 }catch{
 return (e.request.mode==='navigate'?await cache.match('./index.html'):await cache.match(e.request))||Response.error()
 }
 })())
}
