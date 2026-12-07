(()=>{'use strict';
const $=id=>document.getElementById(id),API='https://api.traini.ac';
const open=$('openTrainsNearMe'),dialog=$('trainsNearMeDialog'),results=$('trainsNearMeResults'),status=$('trainsNearMeGpsStatus');
if(!open||!dialog||!results)return;
let position=null,accuracy=null,busy=false,trainMap=null,trainMapLayers=[],routesVisible=true,lastRenderedList=[],mapType='standard';
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const distance=(a,b)=>{const r=6371,toRad=x=>x*Math.PI/180,dLat=toRad(b.lat-a.lat),dLon=toRad(b.lon-a.lon),v=Math.sin(dLat/2)**2+Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLon/2)**2;return 2*r*Math.asin(Math.sqrt(v));};
const place=p=>typeof p==='string'?p:(p?.name||p?.crs||'Not available');
function delayInfo(item,run){const p=run?.progress||{},report=p.last_report||{},raw= item.delay!==null&&item.delay!==undefined&&item.delay!==''?item.delay:report.delay_minutes;const n=raw===null||raw===undefined||raw===''?null:Number(raw);const cancelled=p.type==='cancelled'||String(item.status||'').toLowerCase()==='cancelled';let label='Delay not reported',level='unknown';if(cancelled){label='Cancelled';level='red';}else if(n!==null&&Number.isFinite(n)){if(n<=0){label=n<0?`${Math.abs(n)} min early`:'On time';level='green';}else if(n<10){label=`${n} min late`;level='green';}else if(n<=20){label=`${n} min late`;level='amber';}else if(n<60){label=`${n} min late`;level='red';}else{label=`${n} min late · VERY LATE`;level='red';}}else if(/late/i.test(String(item.status||''))){label=String(item.status);level='amber';}else if(/on.?time/i.test(String(item.status||''))){label='On time';level='green';}const reason=report.delay_reason||report.reason||p.reason||'';return {label,level,reason};}
async function enrichPosition(item){
let run=null;const headcode=String(item.headcode||item.head_code||item.train_headcode||'').toUpperCase();
// The Traini /v1/train lookup is keyed by headcode and service date. The positions feed's
// train_id is not a supported query parameter, which caused the previous enrichment to fail.
if(headcode){try{const q=new URLSearchParams({headcode,date:new Date().toISOString().slice(0,10)});const r=await fetch(`${API}/v1/train?${q}`,{mode:'cors',credentials:'omit',headers:{Accept:'application/json'}});if(r.ok){const body=await r.json();const rows=Array.isArray(body.data)?body.data:[];const id=String(item.id||item.train_id||'');run=rows.find(x=>id&&(String(x.train?.id||'')===id||String(x.train?.uid||'')===id))||rows.find(x=>String(x.train?.headcode||'').toUpperCase()===headcode)||null;}}catch(e){console.warn('Train detail lookup failed',headcode,e);}}
const progress=run?.progress||{},report=progress.last_report||{},operator=run?.train?.operator;
const operatorName=typeof operator==='string'?operator:(operator?.name||operator?.code||item.operator_name||item.operator||'Not supplied');
const routeOrigin=run?.origin?.name||run?.origin?.crs||item.origin||item.origin_name||'Not available';
const routeDestination=run?.destination?.name||run?.destination?.crs||item.destination||item.destination_name||'Not available';
const reportLocation=typeof report.location==='string'?report.location:(report.location?.name||report.location?.crs||'');
const lastLocation=reportLocation||item.location||item.station_name||item.station||item.crs||'Not available';
const rawDelay=item.delay_minutes??item.delay??report.delay_minutes??report.delay??null;
const reason=report.delay_reason||report.reason||progress.reason||item.delay_reason||item.reason||'';
return {...item,run,operator:operatorName,origin:routeOrigin,destination:routeDestination,lastLocation,lastSeen:report.at||item.last_reported||item.seen||item.timestamp||'',delay:rawDelay,reason,status:progress.type||item.status||''};}


const routePalette=['#d71920','#1565c0','#008a45','#8e44ad','#e67e22','#008c95','#c2185b','#5d6d7e'];
let stationLookup=null;
async function loadStationLookup(){if(stationLookup)return stationLookup;try{const r=await fetch('./stations.json',{cache:'no-store'});if(r.ok){const rows=await r.json();stationLookup=new Map((Array.isArray(rows)?rows:[]).map(x=>[String(x.code||'').toUpperCase(),x]));}}catch(e){console.warn('Station coordinates unavailable for nearby train map',e);}return stationLookup||new Map();}
function coordsFor(place,lookup){if(!place)return null;const value=typeof place==='string'?{crs:place}:place;const code=String(value.crs||value.code||'').toUpperCase(),row=lookup.get(code)||{};const lat=Number(value.lat??value.latitude??row.lat??row.latitude),lon=Number(value.lon??value.lng??value.longitude??row.lon??row.lng??row.longitude);return Number.isFinite(lat)&&Number.isFinite(lon)&&lat!==0&&lon!==0?{lat,lon,name:value.name||row.name||code||'Calling point',code}:null;}
async function drawTrainMap(list){
 const el=$('trainsNearMeMap'),legend=$('trainsNearMeMapLegend');if(!el)return;
 if(!window.L){legend.textContent='Map unavailable. Reopen this screen once the map library has loaded.';return;}
 if(trainMap){try{trainMap.remove()}catch{}trainMap=null;}trainMapLayers=[];
 trainMap=L.map(el,{zoomControl:false,scrollWheelZoom:true,preferCanvas:true}).setView(position?[position.lat,position.lon]:[54.5,-2.5],position?9:6);
 L.control.zoom({position:'topright'}).addTo(trainMap);
 const settingsControl=L.control({position:'topleft'});settingsControl.onAdd=()=>{const box=L.DomUtil.create('div','leaflet-control map-options-control');box.innerHTML='<details><summary>⚙ Map options</summary><div class=\"map-options-menu\"></div></details>';L.DomEvent.disableClickPropagation(box);L.DomEvent.disableScrollPropagation(box);const menu=box.querySelector('.map-options-menu');['trainsNearTrainSelect','trainsNearMapType','trainsNearRoutesToggle'].forEach(id=>{const field=$(id)?.closest('label');if(field)menu.appendChild(field)});return box};settingsControl.addTo(trainMap);
 const base={standard:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}),railway:L.tileLayer('https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenRailwayMap'}),satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'})};
 mapType=$('trainsNearMapType')?.value||mapType||'standard';(base[mapType]||base.standard).addTo(trainMap);
 const lookup=await loadStationLookup(),bounds=[],legendItems=[];
 if(position)L.circleMarker([position.lat,position.lon],{radius:7,color:'#fff',weight:2,fillColor:'#111',fillOpacity:1}).addTo(trainMap).bindPopup('📍 Your current location');
 list.forEach((item,index)=>{
   const colour=routePalette[index%routePalette.length],headcode=String(item.headcode||item.head_code||`Train ${index+1}`).toUpperCase();
   const routeRaw=item.run?.calling_points||item.run?.calls||item.run?.stops||item.calling_points||[];
   const origin=item.run?.origin||item.origin||item.origin_name,destination=item.run?.destination||item.destination||item.destination_name;
   const sequence=[origin,...(Array.isArray(routeRaw)?routeRaw.map(x=>x.station||x.location||x):[]),destination].filter(Boolean);
   const route=[],seen=new Set();
   sequence.forEach(place=>{const c=coordsFor(place,lookup);if(!c)return;const key=c.code||`${c.lat},${c.lon}`;if(seen.has(key))return;seen.add(key);route.push(c);});
   if(route.length>1){
     const line=route.map(x=>[x.lat,x.lon]);if(routesVisible)L.polyline(line,{color:colour,weight:5,opacity:.88}).addTo(trainMap).bindPopup(`<strong>${safe(headcode)}</strong><br>${safe(item.origin)} → ${safe(item.destination)}<br>${route.length} mapped calling points`);
     route.forEach((point,i)=>L.circleMarker([point.lat,point.lon],{radius:4,color:'#fff',weight:1,fillColor:colour,fillOpacity:1}).addTo(trainMap).bindPopup(`<strong>${safe(headcode)}</strong><br>${safe(point.name)}${i===0?' · Origin':i===route.length-1?' · Destination':' · Calling point'}`));
     bounds.push(...line);legendItems.push(`<span style="color:${colour};font-weight:800">● ${safe(headcode)}</span>`);
   }
   if(item.point?.lat&&item.point?.lon){L.marker([item.point.lat,item.point.lon]).addTo(trainMap).bindPopup(`<strong>🚂 ${safe(headcode)}</strong><br>${safe(item.lastLocation||item.station||'Last reported position')}`);bounds.push([item.point.lat,item.point.lon]);}
 });
 if(position)bounds.push([position.lat,position.lon]);
 if(bounds.length>1)trainMap.fitBounds(bounds,{padding:[28,28],maxZoom:11});else if(bounds.length)trainMap.setView(bounds[0],10);
 legend.innerHTML=legendItems.length?`${routesVisible?'<strong>Route colours:</strong> '+legendItems.join(' &nbsp; · &nbsp; '):'Route lines are hidden.'} Routes only appear when calling points and station coordinates are available.`:'No complete calling-point route could be mapped for these trains. Available last-reported positions are still shown.';
 setTimeout(()=>trainMap?.invalidateSize(),150);
}

function render(list){lastRenderedList=list;const select=$('trainsNearTrainSelect');if(select){const previous=select.value||'all';select.innerHTML='<option value="all">All trains</option>'+list.map((x,i)=>`<option value="${i}">${safe(String(x.headcode||x.head_code||'Train '+(i+1)).toUpperCase())}</option>`).join('');select.value=[...select.options].some(o=>o.value===previous)?previous:'all';}if(!list.length){results.innerHTML='<div class="empty">No trains with a usable reported GPS position were returned near you.</div>';return;}results.innerHTML=list.map((x,i)=>{const d=delayInfo(x,x.run),loc=x.lastLocation||x.station||x.crs||'Not reported',when=x.lastSeen;return `<article class="entry trains-near-me-card"><div class="trains-near-me-card-head"><strong>${i+1}. ${safe(x.headcode||'Headcode unavailable')}</strong><span class="trains-near-me-distance">${x.distance.toFixed(1)} km away</span></div><div class="trains-near-me-info-box operator"><span class="trains-near-me-box-label">🚆 OPERATOR</span><strong>${safe(x.operator)}</strong></div><p class="trains-near-me-route">${safe(x.origin)} → ${safe(x.destination)}</p><div class="trains-near-me-info-box location"><span class="trains-near-me-box-label">📍 LAST REPORTED POSITION</span><strong>${safe(loc)}</strong>${when?`<small>Reported ${safe(new Date(when).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}</small>`:''}</div><div class="trains-near-me-info-box delay ${d.level}"><span class="trains-near-me-box-label">⏱️ RUNNING / DELAY STATUS</span><strong>${safe(d.label)}</strong>${d.reason?`<small>Reason: ${safe(d.reason)}</small>`:''}</div></article>`}).join('');const chosen=select?.value||'all';drawTrainMap(chosen==='all'?list:list.filter((x,i)=>String(i)===chosen));}
async function load(){if(busy)return;if(!position){locate();return;}busy=true;$('trainsNearMeRefresh').disabled=true;results.innerHTML='<div class="empty">Finding nearby trains…</div>';try{
// Traini's documented positions feed is the legacy /api/positions endpoint. It returns a bare array with lat/lon, station, status, delay and TRUST train id.
const response=await fetch(`${API}/api/positions`,{mode:'cors',credentials:'omit',headers:{Accept:'application/json'}});if(!response.ok)throw Error(`Train position service returned HTTP ${response.status}`);const payload=await response.json();if(!Array.isArray(payload))throw Error('Train position service returned an unexpected response');
const candidates=payload.map(raw=>{const lat=Number(raw.lat),lon=Number(raw.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon)||!lat||!lon)return null;return {...raw,point:{lat,lon},distance:distance(position,{lat,lon})};}).filter(Boolean).sort((a,b)=>a.distance-b.distance).slice(0,5);
const detailed=await Promise.all(candidates.map(enrichPosition));render(detailed);if(!detailed.length)status.textContent=`GPS accuracy approximately ${Math.round(accuracy)} m · No train positions available within the feed.`;
}catch(err){console.warn('Trains Near Me failed:',err);results.innerHTML=`<div class="empty">Could not load train positions: ${safe(err.message||'Service unavailable')}. Please try again.</div>`;}finally{busy=false;$('trainsNearMeRefresh').disabled=false;}}
function locate(){if(!navigator.geolocation){status.textContent='GPS is not supported by this browser.';return;}status.textContent='Requesting your current GPS location…';navigator.geolocation.getCurrentPosition(p=>{position={lat:p.coords.latitude,lon:p.coords.longitude};accuracy=p.coords.accuracy;$('trainsNearMeGpsTitle').textContent='Location acquired';status.textContent=`GPS accuracy approximately ${Math.round(accuracy)} m` ;load();},e=>{status.textContent=({1:'Location permission denied. Enable location access in browser settings.',2:'Current location unavailable. Try again outdoors.',3:'GPS request timed out. Try again.'}[e.code]||'Could not obtain your location.');},{enableHighAccuracy:true,timeout:20000,maximumAge:30000});}
open.addEventListener('click',()=>{dialog.showModal();results.innerHTML='';position=null;setTimeout(()=>trainMap?.invalidateSize(),180);locate();});$('trainsNearMeClose').addEventListener('click',()=>dialog.close());$('trainsNearRoutesToggle')?.addEventListener('change',e=>{routesVisible=!!e.target.checked;drawTrainMap(lastRenderedList||[])});$('trainsNearTrainSelect')?.addEventListener('change',()=>{const v=$('trainsNearTrainSelect').value;drawTrainMap(v==='all'?lastRenderedList:lastRenderedList.filter((x,i)=>String(i)===v))});$('trainsNearMapType')?.addEventListener('change',()=>{mapType=$('trainsNearMapType').value;const v=$('trainsNearTrainSelect')?.value||'all';drawTrainMap(v==='all'?lastRenderedList:lastRenderedList.filter((x,i)=>String(i)===v))});$('trainsNearMeLocate').addEventListener('click',()=>{position=null;locate();});$('trainsNearMeRefresh').addEventListener('click',load);
})();
