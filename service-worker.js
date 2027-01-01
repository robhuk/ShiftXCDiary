const BUILD='1.3.601';
const CACHE='xc-shiftapp-cache-v1.3.601-job-number-full-standing-statistics';
const ASSETS=[
 './?v=1.3.601','./network-running.js?v=1.3.601','./tir-builder.html?v=1.3.601','./railway-incident-statement-builder.html?v=1.3.601','./voyager-capacity-reminder.html?v=1.3.601','./index.html?v=1.3.601','./customer-service-issues.html?v=1.3.601',
 './style.css?v=1.3.601','./app.js?v=1.3.601','./headcode-connection-checker.js?v=1.3.601','./useful-links.js?v=1.3.601',
 './trains-near-me.js?v=1.3.601','./nav-inline.js?v=1.3.601','./around-me.js?v=1.3.601',
 './station-lookup.js?v=1.3.601','./station-inputs.js?v=1.3.601',
 './crossings.json?v=1.3.601','./stations.json?v=1.3.601','./manifest.json?v=1.3.601',
 './app-identity.json?v=1.3.601','./worked-train-detail-popup.js?v=1.3.601','./worked-train-detail-popup-seed.json?v=1.3.601','./shiftapp-logo.png','./staff-shift-banner.jpg',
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
 const mapTileHosts=['tile.openstreetmap.org','tiles.openrailwaymap.org','server.arcgisonline.com'];
 const isMapTile=mapTileHosts.some(host=>url.hostname===host||url.hostname.endsWith('.'+host));
 if(isMapTile){
  event.respondWith((async()=>{
   const cache=await caches.open('xc-shiftapp-map-tiles-v1');
   const cached=await cache.match(event.request);
   if(cached)return cached;
   try{
    const response=await fetch(event.request);
    if(response&&response.ok||response&&response.type==='opaque'){
     await cache.put(event.request,response.clone());
     const keys=await cache.keys();
     if(keys.length>700)await cache.delete(keys[0]);
    }
    return response;
   }catch(error){
    if(cached)return cached;
    return new Response('This map tile has not been cached yet. Connect to the internet and view this map area first.',{status:503,headers:{'Content-Type':'text/plain'}});
   }
  })());
  return;
 }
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
   if(event.request.mode==='navigate')return (await caches.match('./index.html?v=1.3.601'))||(await caches.match('./index.html'));
   throw error;
  }
 })());
});
