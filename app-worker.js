// Generated asset inventory and release ID are prepended by offline.mjs.
const prefix='aetheria-3-'+self.registration.scope+'-'
const cacheName=prefix+releaseId
const url=path=>new URL(path,self.registration.scope).href
const paths=new Set(files.map(f=>url(f==='index.html'?'./':f)))
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(Array.from(paths,href=>new Request(href,{cache:'reload'})))))
})
// V4 keeps the existing cache family so stale editions are removed on activation.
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
 if(target.href===url('index.html'))target.href=url('./')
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
