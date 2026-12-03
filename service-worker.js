const BUILD='1.3.417';
const CACHE='xc-shiftapp-cache-v1.3.417-action-placeholder-removed';
const ASSETS=[
 './?v=1.3.417','./tir-builder.html?v=1.3.417','./railway-incident-statement-builder.html?v=1.3.417','./voyager-capacity-reminder.html?v=1.3.417','./index.html?v=1.3.417','./customer-service-issues.html?v=1.3.417',
 './style.css?v=1.3.417','./app.js?v=1.3.417','./headcode-connection-checker.js?v=1.3.417','./useful-links.js?v=1.3.417',
 './trains-near-me.js?v=1.3.417','./nav-inline.js?v=1.3.417','./around-me.js?v=1.3.417',
 './station-lookup.js?v=1.3.417','./station-inputs.js?v=1.3.417',
 './crossings.json?v=1.3.417','./stations.json?v=1.3.417','./manifest.json?v=1.3.417',
 './app-identity.json?v=1.3.417','./shiftapp-logo.png','./staff-shift-banner.jpg',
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
   if(event.request.mode==='navigate')return (await caches.match('./index.html?v=1.3.417'))||(await caches.match('./index.html'));
   throw error;
  }
 })());
});
