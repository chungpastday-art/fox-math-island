const name='xiaohu-g1-e5e5da351e'
self.addEventListener('install', ev=>ev.waitUntil(self.skipWaiting()))
self.addEventListener('activate', ev=>ev.waitUntil(self.clients.claim()))
async function clip(req,pack,start,size){
 const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'}
 const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
 const a=range?Number(range[1]):0,b=range&&range[2]?Math.min(size-1,Number(range[2])):size-1
 if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 if(range)headers['Content-Range']='bytes '+a+'-'+b+'/'+size
 headers['Content-Length']=b+1-a
 const res=await (await caches.open(name)).match(pack)||await fetch(pack)
 const blob=await res.blob()
 return new Response(blob.slice(start+a,start+b+1,'audio/mpeg'),{status:range?206:200,headers})
}
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url)
 if(ev.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 const m=u.pathname.match(/\/(voice\d+)-(\d+)-(\d+)\.mp3$/)
 if(m){ev.respondWith(clip(ev.request,m[1]+'.bin',Number(m[2]),Number(m[3])));return}
 const key=u.href===self.registration.scope?new URL('index.html',self.registration.scope).href:u.href
 ev.respondWith((async()=>{
  const cache=await caches.open(name)
  return (await cache.match(key))||fetch(ev.request)
 })())
})
