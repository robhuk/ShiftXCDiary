const BUILD='1.3.535';
const CACHE='xc-shiftapp-cache-v1.3.535-auto-train-location-menu-bottom-actions';
const ASSETS=[
 './?v=1.3.535','./network-running.js?v=1.3.535','./tir-builder.html?v=1.3.535','./railway-incident-statement-builder.html?v=1.3.535','./voyager-capacity-reminder.html?v=1.3.535','./index.html?v=1.3.535','./customer-service-issues.html?v=1.3.535',
 './style.css?v=1.3.535','./app.js?v=1.3.535','./headcode-connection-checker.js?v=1.3.535','./useful-links.js?v=1.3.535',
 './trains-near-me.js?v=1.3.535','./nav-inline.js?v=1.3.535','./around-me.js?v=1.3.535',
 './station-lookup.js?v=1.3.535','./station-inputs.js?v=1.3.535','./station-departures.js?v=1.3.535','./station-departures.css?v=1.3.535',
 './crossings.json?v=1.3.535','./stations.json?v=1.3.535','./manifest.json?v=1.3.535',
 './app-identity.json?v=1.3.535','./worked-train-detail-popup.js?v=1.3.535','./worked-train-detail-popup-seed.json?v=1.3.535','./shiftapp-logo.png','./staff-shift-banner.jpg',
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
   if(event.request.mode==='navigate')return (await caches.match('./index.html?v=1.3.535'))||(await caches.match('./index.html'));
   throw error;
  }
 })());
});
