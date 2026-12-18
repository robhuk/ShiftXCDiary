const BUILD='1.3.413';
const CACHE='xc-shiftapp-cache-v1.3.414-minute-refresh-location';
const ASSETS=[
 './?v=1.3.413','./tir-builder.html?v=1.3.413','./railway-incident-statement-builder.html?v=1.3.413','./voyager-capacity-reminder.html?v=1.3.413','./index.html?v=1.3.413','./customer-service-issues.html?v=1.3.413',
 './style.css?v=1.3.413','./app.js?v=1.3.413','./headcode-connection-checker.js?v=1.3.413','./useful-links.js?v=1.3.413',
 './trains-near-me.js?v=1.3.413','./nav-inline.js?v=1.3.413','./around-me.js?v=1.3.413',
 './station-lookup.js?v=1.3.413','./station-inputs.js?v=1.3.413',
 './crossings.json?v=1.3.413','./stations.json?v=1.3.413','./manifest.json?v=1.3.413',
 './app-identity.json?v=1.3.413','./shiftapp-logo.png','./staff-shift-banner.jpg',
 './icon-48.png','./icon-72.png','./icon-96.png','./icon-144.png','./icon-192.png',
 './icon-256.png','./icon-512.png','./delay-repay-qr.jpeg','./train-info-reference.png','./train-timetable-reference.png'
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
   if(event.request.mode==='navigate')return (await caches.match('./index.html?v=1.3.413'))||(await caches.match('./index.html'));
   throw error;
  }
 })());
});
