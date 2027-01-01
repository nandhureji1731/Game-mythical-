// Generated asset inventory and release ID are prepended by offline.mjs.
const prefix='aetheria-3-'+self.registration.scope+'-'
const cacheName=prefix+releaseId
const url=path=>new URL(path,self.registration.scope).href
const paths=new Set(files.map(url))
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(url(f),{cache:'reload'})))))
})
// A new release waits for all previous clients to close, preserving live journeys.
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const target=new URL(event.request.url)
 if(!target.href.startsWith(self.registration.scope))return
 target.search=''
 if(target.href===url('./'))target.pathname+='index.html'
 if(!paths.has(target.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const hit=await cache.match(target.href)
  if(hit)return hit
  const fresh=await fetch(target.href)
  if(fresh.ok)await cache.put(target.href,fresh.clone())
  return fresh
 })())
})
