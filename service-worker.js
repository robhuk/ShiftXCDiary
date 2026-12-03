const BUILD='1.3.381';
const CACHE='xc-shiftapp-cache-v1.3.381-pull-refresh-guard';
const ASSETS=[
 './?v=1.3.381','./tir-builder.html?v=1.3.381','./railway-incident-statement-builder.html?v=1.3.381','./voyager-capacity-reminder.html?v=1.3.381','./index.html?v=1.3.381','./customer-service-issues.html?v=1.3.381',
 './style.css?v=1.3.381','./app.js?v=1.3.381','./useful-links.js?v=1.3.381',
 './trains-near-me.js?v=1.3.381','./nav-inline.js?v=1.3.381','./around-me.js?v=1.3.381',
 './station-lookup.js?v=1.3.381','./station-inputs.js?v=1.3.381',
 './crossings.json?v=1.3.381','./stations.json?v=1.3.381','./manifest.json?v=1.3.381',
 './app-identity.json?v=1.3.381','./shiftapp-logo.png','./staff-shift-banner.jpg',
 './icon-48.png','./icon-72.png','./icon-96.png','./icon-144.png','./icon-192.png',
 './icon-256.png','./icon-512.png'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS);
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('xc-shiftapp-cache-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  try{
   // Bypass the browser HTTP cache so a stale cached HTML/JS response cannot mask a deployment.
   const response=await fetch(event.request,{cache:'no-store'});
   if(response&&response.ok){
    const cache=await caches.open(CACHE);
    await cache.put(event.request,response.clone());
   }
   return response;
  }catch(error){
   const cached=await caches.match(event.request);
   if(cached)return cached;
   if(event.request.mode==='navigate')return (await caches.match('./index.html?v=1.3.381'))||(await caches.match('./index.html'));
   throw error;
  }
 })());
});
