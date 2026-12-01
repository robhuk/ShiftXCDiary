(()=>{'use strict';
const $=id=>document.getElementById(id);
const dialog=$('stationLookupDialog');if(!dialog)return;
const search=$('stationLookupSearch'),results=$('stationLookupResults'),status=$('stationLookupStatus');
const API='https://api.traini.ac/v1';
let stations=[],loaded=false,selected=null,departures=[],departureState='idle',generatedAt='',liveData=null,refreshTimer=null,requestToken=0,activePanel='departures',facilityData=null,facilityState='idle',facilityToken=0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const codeOf=x=>String(x.code||'').toUpperCase();
function time(iso){if(!iso)return '—';const d=new Date(iso);return Number.isNaN(d.getTime())?'—':d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function delayLabel(dep){
 const estimate=dep?.estimate||{};
 if(estimate.type==='cancelled')return '<span class="trainiac-board-status cancelled">Cancelled</span>';
 if(estimate.type==='delayed_no_estimate')return '<span class="trainiac-board-status delayed">Delayed · no estimate</span>';
 if(estimate.type==='no_information')return '<span class="trainiac-board-status unknown">No live estimate</span>';
 const mins=dep?.delay_minutes;
 if(typeof mins==='number'){
  if(mins>0)return `<span class="trainiac-board-status ${mins>=10?'delayed':'on-time'}">${mins} min late</span>`;
  if(mins<0)return `<span class="trainiac-board-status on-time">${Math.abs(mins)} min early</span>`;
  return '<span class="trainiac-board-status on-time">On time</span>';
 }
 return estimate.type==='actual'?'<span class="trainiac-board-status on-time">Departed</span>':'<span class="trainiac-board-status unknown">Status unavailable</span>';
}
function liveWarning(){
 if(liveData?.type==='impaired')return `<div class="trainiac-board-warning">⚠️ ${esc((liveData.feeds||[]).map(f=>f.affects).filter(Boolean).join(' ' )||'Some live data feeds are impaired; times or reasons may be missing or out of date.')}</div>`;
 if(liveData?.type==='unknown')return '<div class="trainiac-board-warning">⚠️ Live data freshness could not be confirmed.</div>';
 return '';
}

const STATION_API='https://nationalrailstationsapikey.vyct2r447f.workers.dev';
const facilityCacheKey=crs=>'xc-station-facilities-v1-'+String(crs||'').toUpperCase();
function plain(value){
 if(value===null||value===undefined)return '';
 const box=document.createElement('div');box.innerHTML=String(value);
 return (box.textContent||box.innerText||'').replace(/\s+/g,' ').trim();
}
function yesNo(v){return v===true?'Yes':v===false?'No':(v===null||v===undefined?'':'');}
function openingText(times){
 if(!Array.isArray(times)||!times.length)return '';
 return times.map(t=>{
  if(!t)return '';
  const days=Array.isArray(t.daysOfTheWeek)?t.daysOfTheWeek.filter(Boolean).join(', '):'';
  let hours=t.openingStatus||'';
  if(t.openingStatus==='Specific Hours'&&Array.isArray(t.openPeriod)){
   const ranges=t.openPeriod.filter(Boolean).map(p=>[p.startTime,p.endTime].filter(Boolean).join('–')).filter(Boolean);
   if(ranges.length)hours=ranges.join(', ');
  }
  return [days,hours].filter(Boolean).join(': ');
 }).filter(Boolean).join(' · ');
}
function facilityRow(label,obj){
 if(obj===null||obj===undefined)return '';
 if(typeof obj==='boolean')return `<div class="station-facility-row"><b>${esc(label)}</b><span>${obj?'Yes':'No'}</span></div>`;
 if(typeof obj!=='object')return '';
 const available=yesNo(obj.available);
 const notes=plain(obj.notes),location=plain(obj.location),hours=openingText(obj.openingTimes),extra=plain(obj.openingHoursNotes);
 const details=[available,hours,extra,location,notes].filter(Boolean);
 if(!details.length)return '';
 return `<div class="station-facility-row"><b>${esc(label)}</b><span>${details.map(esc).join(' · ')}</span></div>`;
}
function facilityTextRow(label,value){
 const v=Array.isArray(value)?value.filter(Boolean).join(', '):plain(value);
 return v?`<div class="station-facility-row"><b>${esc(label)}</b><span>${esc(v)}</span></div>`:'';
}
function replacementBusDeparture(bus){
 if(!bus||typeof bus!=='object')return '';
 const candidates=[bus.departurePoint,bus.boardingPoint,bus.pickUpPoint,bus.pickupPoint,bus.busStop,bus.stopName,bus.stand,bus.location,bus.departure?.location,bus.departure?.point,bus.boarding?.location,bus.pickup?.location];
 for(const candidate of candidates){
  const value=Array.isArray(candidate)?candidate.filter(Boolean).join(', '):plain(candidate);
  if(value)return value;
 }
 return '';
}
function facilitySection(title,rows){
 const body=rows.filter(Boolean).join('');
 return body?`<section class="station-facility-section"><h4>${esc(title)}</h4>${body}</section>`:'';
}
function renderFacilities(){
 if(!selected)return '';
 let body='';
 let replacementBusBadge='';
 if(facilityState==='loading')body='<div class="trainiac-board-message">⏳ Loading station facilities…</div>';
 else if(facilityState==='error')body='<div class="trainiac-board-message trainiac-board-error">Station facilities could not be loaded. The National Rail Stations API may require authorised access or may be temporarily unavailable.</div>';
 else if(facilityState==='ready'&&facilityData){
  const s=facilityData.station||facilityData.data||facilityData;
  const sections=[];
  const replacementBus=s.transportLinks?.replacementBus;
  const replacementBusAvailable=replacementBus===true||replacementBus?.available===true;
  const replacementBusDeparture=replacementBusDeparture(replacementBus);
  replacementBusBadge=replacementBusAvailable?`<span class="station-replacement-bus-badge">🚌 Replacement bus · ${replacementBusDeparture?`Leaves from: ${esc(replacementBusDeparture)}`:'Boarding point not specified'}</span>`:'';
  const toilets=s.toiletsAndChanging||{};
  sections.push(facilitySection('🚻 Toilets & changing',[
   facilityRow('Toilets',toilets.toilets),facilityTextRow('Accessible toilets',yesNo(toilets.toilets?.accessibleToiletsAvailable)),
   facilityTextRow('Changing Places',yesNo(toilets.toilets?.changingPlacesToiletsAvailable)),facilityTextRow('Baby changing',yesNo(toilets.toilets?.babyChangingAvailable)),
   facilityRow('Showers',toilets.showers)
  ]));
  const a=s.stationAccessibility||{};
  const step=a.stepFreeCategory||{};
  sections.push(facilitySection('♿ Accessibility',[
   facilityTextRow('Accessibility category',step.category),facilityTextRow('Level access to all platforms',yesNo(step.levelAccess)),facilityTextRow('Accessibility notes',step.notes),
   facilityRow('Ticket barriers',a.ticketBarriers),facilityRow('Train ramp',a.trainRamp),facilityTextRow('Tactile paving',a.tactilePaving),
   facilityTextRow('Induction loop',a.inductionLoop?.provision),facilityTextRow('Wheelchairs / buggies',yesNo(a.wheelchairsAvailable)),
   ...(Array.isArray(a.passengerAssistance)?a.passengerAssistance.map(p=>facilityTextRow(p?.name||'Passenger assistance',`${yesNo(p?.available)} ${plain(p?.location)} ${plain(p?.notes)}`)):[])
  ]));
  const lifts=s.lifts||{};
  sections.push(facilitySection('🛗 Lifts',[
   facilityTextRow('Available',yesNo(lifts.available)),facilityTextRow('Information',lifts.statement),
   ...(Array.isArray(lifts.liftsInfo)?lifts.liftsInfo.map(l=>facilityTextRow(l?.name||'Lift',[
    plain(l?.operationalAnnouncements),plain(l?.liftControls),plain(l?.liftManoeuvrability),plain(l?.openingWidth)
   ].filter(Boolean).join(' · '))):[])
  ]));
  const t=s.ticketBuying||{};
  sections.push(facilitySection('🎟️ Ticket facilities',[
   facilityRow('Ticket office',t.ticketOffice),facilityTextRow('Ticket machines',yesNo(t.ticketMachinesAvailable)),
   facilityTextRow('Ticket sales notes',t.ticketSalesNotes),
   ...(Array.isArray(t.vending)?t.vending.map(v=>facilityTextRow(v?.name||'Ticket vending',[
    v?.vendingMachineAvailable, v?.countersAvailable, v?.countersWheelchairAccessible
   ].filter(Boolean).join(' · '))):[])
  ]));
  const w=s.loungesAndWaiting||{};
  sections.push(facilitySection('🪑 Waiting facilities',[
   facilityTextRow('Sheltered waiting',yesNo(w.shelteredWaitingAvailable)),facilityRow('Waiting facilities',w.waitingFacility),
   facilityRow('Seating areas',w.seatingArea),facilityRow('First class facilities',w.firstClass),
   ...(Array.isArray(w.waitingRooms)?w.waitingRooms.map(r=>facilityTextRow(r?.name||'Waiting room',[
    r?.automatedDoors,r?.minimumSeatingStandard,r?.heatingOrCoolingAvailable,r?.helpPointClose
   ].filter(Boolean).join(' · '))):[]),
   facilityTextRow('First class lounges',Array.isArray(w.firstClassLounges)?w.firstClassLounges.map(x=>x?.name).filter(Boolean).join(', '):''),
   facilityTextRow('Quiet room',w.quietRoom),facilityTextRow('Faith room',w.faithRoom)
  ]));
  const f=s.stationFacilities||{};
  sections.push(facilitySection('🏪 Station facilities',[
   facilityTextRow('CCTV',yesNo(f.cctvAvailable)),facilityRow('Wi-Fi',f.wifi),facilityRow('Refreshments',f.refreshments),
   facilityRow('Shops',f.shops),facilityRow('Luggage storage',f.luggageStorage),facilityRow('Lost property',f.lostProperty),
   facilityRow('Trolleys',f.trolleys),facilityRow('ATM',f.atm),facilityRow('Currency exchange',f.currencyExchange),
   facilityRow('Post box',f.postBox),facilityRow('Defibrillator',f.defibrillator)
  ]));
  const staff=s.staffAssistance||{},help=s.helpAndSupport||{};
  sections.push(facilitySection('ℹ️ Staff assistance & help',[
   facilityRow('Staff help',staff.staffHelp),facilityRow('Helpline',staff.helpline),
   facilityTextRow('Help points',help.helpPoints?.available===true?'Available':help.helpPoints?.available===false?'Not available':''),
   facilityTextRow('Help point locations',help.helpPoints?.location||staff.helpPoints?.location),
   facilityTextRow('Announcements',staff.announcements||help.announcements),
   facilityTextRow('Customer information',Array.isArray(staff.customerInformation)?staff.customerInformation.join(', '):''),
   facilityTextRow('Information available from staff',Array.isArray(staff.informationAvailableFromStaff)?staff.informationAvailableFromStaff.join(', '):''),
   facilityTextRow('Customer service notes',staff.customerServiceNotes)
  ]));
  const p=s.platformFacilities||{};
  sections.push(facilitySection('🚉 Platform facilities',[
   facilityTextRow('Number of platforms',p.numberOfPlatforms),facilityTextRow('Platform entrance levels',p.entranceLevels),
   facilityTextRow('Tactile warnings',p.tactileWarnings),
   ...(Array.isArray(p.platforms)?p.platforms.map(pl=>facilityTextRow(`Platform ${pl?.name||''}`,[pl?.waitingType,pl?.seatingAtIntervals,pl?.helpPointClose].filter(Boolean).join(' · '))):[])
  ]));
  const c=s.cycling||{};
  sections.push(facilitySection('🚲 Cycling',[
   facilityTextRow('Cycle storage',yesNo(c.cycleStorageAvailable)),facilityTextRow('Spaces',c.spaces?.numberOfSpaces),
   facilityTextRow('Storage types',Array.isArray(c.typesOfStorage)?c.typesOfStorage.join(', '):''),facilityTextRow('Location',c.location),
   facilityTextRow('Sheltered',yesNo(c.sheltered))
  ]));
  const links=s.transportLinks||{},taxi=links.taxi||{};
  sections.push(facilitySection('🚌 Transport links',[
   facilityRow('Bus',links.bus),facilityRow('Replacement bus',links.replacementBus),facilityRow('Underground',links.underground),
   facilityRow('Airport links',links.airport),facilityRow('Car hire',links.carHire),
   facilityTextRow('Taxi availability',yesNo(taxi.available)),
   ...(Array.isArray(taxi.taxiRanks)?taxi.taxiRanks.map(tx=>facilityTextRow(tx?.name||'Taxi rank',[tx?.taxiConfiguration,tx?.covered,tx?.helpPoint].filter(Boolean).join(' · '))):[])
  ]));
  const cp=s.carParks||{};
  sections.push(facilitySection('🅿️ Car parking & drop-off',[
   facilityTextRow('Parking spaces',cp.numberOfSpaces),facilityTextRow('Accessible spaces',cp.numberOfAccessibleSpaces),
   facilityTextRow('Parking available',yesNo(cp.parkingSpacesAvailable)),facilityTextRow('Accessible parking',yesNo(cp.accessibleParkingSpacesAvailable)),
   facilityTextRow('Drop-off / pick-up',yesNo(s.dropOffPickUp?.available)),facilityTextRow('Drop-off / pick-up location',s.dropOffPickUp?.location),
   facilityTextRow('Drop-off / pick-up notes',s.dropOffPickUp?.notes)
  ]));
  const alerts=Array.isArray(s.stationAlerts)?s.stationAlerts.map(x=>`<div class="station-facility-alert"><b>${esc(plain(x?.title)||plain(x?.name)||'Station alert')}</b><span>${esc(plain(x?.alertText))}</span></div>`).join(''):'';
  const address=s.address?[s.address.addressLine1,s.address.addressLine2,s.address.addressLine3,s.address.addressLine4,s.address.addressLine5,s.address.postcode].filter(Boolean).join(', '):'';
  body=`<div class="station-facility-summary">${address?`<div>${esc(address)}</div>`:''}${s.staffingLevel?`<div>Staffing: ${esc(s.staffingLevel)}</div>`:''}${s.stationOperator?.name?`<div>Station operator: ${esc(s.stationOperator.name)}</div>`:''}</div>${alerts}${sections.join('')||'<div class="trainiac-board-message">No facility details were supplied for this station.</div>'}`;
 }
 const updated=facilityState==='ready'&&facilityData?.changeHistory?.lastChangedDate?`<small class="trainiac-board-updated">Station information last changed ${esc(time(facilityData.changeHistory.lastChangedDate))}</small>`:'';
 return `<section class="station-facilities-board"><div class="trainiac-board-heading"><div><strong>🏢 Station facilities ${replacementBusBadge}</strong><small>${esc(selected.name)} · ${esc(selected.crs)}</small></div><button type="button" class="trainiac-board-refresh" data-station-facilities-refresh="${esc(selected.crs)}" ${facilityState==='loading'?'disabled':''}>↻ Refresh</button></div>${body}${updated}</section>`;
}
async function fetchFacilities(crs){
 const token=++facilityToken;facilityState='loading';facilityData=null;activePanel='facilities';render();
 try{
  const response=await fetch(`${STATION_API}/stations/${encodeURIComponent(crs.toLowerCase())}`,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',headers:{'Accept':'application/json'}});
  if(response.status===304){const cached=sessionStorage.getItem(facilityCacheKey(crs));if(cached){facilityData=JSON.parse(cached);facilityState='ready';}else throw new Error('No cached station details');}
  else{
   const payload=await response.json();
   if(!response.ok)throw new Error(payload?.message||`HTTP ${response.status}`);
   if(token!==facilityToken||!selected||selected.crs!==crs)return;
   facilityData=payload?.data||payload?.station||payload;
   if(!facilityData||typeof facilityData!=='object')throw new Error('Unexpected station details response');
   try{sessionStorage.setItem(facilityCacheKey(crs),JSON.stringify(facilityData));}catch(e){}
   facilityState='ready';
  }
  if(token===facilityToken)render();
 }catch(error){
  if(token!==facilityToken)return;
  facilityState='error';facilityData=null;render();
 }
}
function renderBoard(){
 if(!selected)return '';
 let body='';
 if(departureState==='loading')body='<div class="trainiac-board-message">⏳ Loading live departures…</div>';
 else if(departureState==='error')body='<div class="trainiac-board-message trainiac-board-error">Live departures could not be loaded. Check your connection and try again.</div>';
 else if(departureState==='empty')body='<div class="trainiac-board-message">No upcoming departures were returned for this station.</div>';
 else if(departureState==='ready')body=departures.map(d=>{
  const train=d.train||{},dep=d.departs||{},estimate=dep.estimate||{},platform=d.platform?.type==='known'?d.platform.number:d.platform?.type==='withheld'?'Withheld':'—';
  const reason=d.delay_reason?`<div class="trainiac-board-reason">⚠️ ${esc(d.delay_reason)}</div>`:'';
  const dest=d.destination?.name||'Destination unavailable',origin=d.origin?.name||'';
  const cancelled=estimate.type==='cancelled';
  return `<article class="trainiac-departure ${cancelled?'is-cancelled':''}">
   <div class="trainiac-departure-time"><strong>${esc(time(dep.scheduled))}</strong>${estimate.at?`<small>${estimate.type==='actual'?'Actual':'Expected'} ${esc(time(estimate.at))}</small>`:''}</div>
   <div class="trainiac-departure-main">
    <div class="trainiac-departure-route"><strong>${esc(dest)}</strong><span>${esc(origin)}${origin?' → ':''}${esc(dest)}</span></div>
    <div class="trainiac-departure-meta"><b>${esc(train.headcode||'—')}</b><span>Platform ${esc(platform)}</span>${delayLabel(dep)}</div>
    ${reason}
   </div>
  </article>`;
 }).join('');
 const freshness=generatedAt?`<small class="trainiac-board-updated">Traini data updated ${esc(time(generatedAt))}</small>`:'';
 return `<section class="trainiac-departure-board" aria-label="Live departures from ${esc(selected.name)}">
  <div class="trainiac-board-heading"><div><strong>🚆 Live departures</strong><small>${esc(selected.name)} · ${esc(selected.crs)}</small></div><button type="button" class="trainiac-board-refresh" data-traini-refresh="${esc(selected.crs)}" ${departureState==='loading'?'disabled':''}>↻ Refresh</button></div>
  ${liveWarning()}${body}${freshness}
 </section>`;
}
function render(){
 if(!loaded)return;
 const q=search.value.trim().toLowerCase();
 if(!q){
  status.textContent=`${stations.length.toLocaleString()} UK stations in the directory`;
  results.innerHTML='<div class="station-lookup-empty"><span class="station-lookup-empty-icon">🔎</span><strong>Find a station</strong><span>Enter a station name or its three-letter CRS code. For example, <b>Newcastle</b> or <b>NCL</b>.</span></div>';
  return;
 }
 const matches=stations.map(x=>{
  const name=String(x.name).toLowerCase(),code=String(x.code).toLowerCase();let rank=99;
  if(code===q)rank=0;else if(name===q)rank=1;else if(code.startsWith(q))rank=2;else if(name.startsWith(q))rank=3;else if(name.split(/\s+/).some(word=>word.startsWith(q)))rank=4;else if(name.includes(q)||code.includes(q))rank=5;
  return {x,rank};
 }).filter(v=>v.rank<99).sort((a,b)=>a.rank-b.rank||String(a.x.name).localeCompare(String(b.x.name)));
 const total=matches.length,shown=matches.slice(0,60);
 status.textContent=total?`${total.toLocaleString()} result${total===1?'':'s'}${total>60?' · showing the first 60':''}`:'No matching stations';
 if(!total){results.innerHTML='<div class="station-lookup-empty"><span class="station-lookup-empty-icon">🚉</span><strong>No stations found</strong><span>Try another spelling or search using the station’s three-letter CRS code.</span></div>';return;}
 results.innerHTML=shown.map(({x})=>{
  const code=codeOf(x),isSelected=selected?.crs===code;
  return `<article class="station-lookup-card station-lookup-card-simple ${isSelected?'station-lookup-card-selected':''}">
   <div class="station-lookup-card-top"><div class="station-lookup-result-main"><strong>${esc(x.name)}</strong></div><span class="station-lookup-crs" aria-label="CRS code ${esc(code)}">${esc(code)}</span></div>
   <div class="station-lookup-live-action station-lookup-actions">
    <button type="button" class="trainiac-board-open" data-traini-station="${esc(code)}" data-traini-name="${esc(x.name)}">${isSelected&&activePanel==='departures'?'Hide departures':'🚆 Live departures'}</button>
    <button type="button" class="trainiac-board-open station-facilities-open" data-station-facilities="${esc(code)}" data-station-name="${esc(x.name)}">${isSelected&&activePanel==='facilities'?'Hide facilities':'🏢 Station facilities'}</button>
   </div>
   ${isSelected?(activePanel==='facilities'?renderFacilities():renderBoard()):''}
  </article>`;
 }).join('');
}
async function load(){
 if(loaded)return;
 try{const r=await fetch('./stations.json');if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();stations=Array.isArray(data)?data.filter(x=>x&&x.name&&x.code):[];loaded=true;status.textContent=`${stations.length.toLocaleString()} UK stations in the directory`;render();}
 catch(e){status.textContent='Station list unavailable';results.innerHTML='<div class="station-lookup-empty"><span class="station-lookup-empty-icon">🚉</span><strong>We couldn’t load the station list</strong><span>Check your connection, then close and reopen Station Lookup.</span></div>';}
}
async function fetchDepartures(crs){
 const token=++requestToken;departureState='loading';departures=[];generatedAt='';liveData=null;render();
 try{
  const response=await fetch(`${API}/departures/${encodeURIComponent(crs)}?limit=15`,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store'});
  const payload=await response.json();
  if(!response.ok||payload.type==='error')throw new Error(payload.error?.message||`HTTP ${response.status}`);
  if(token!==requestToken||!selected||selected.crs!==crs)return;
  if(payload.type!=='ok'||!Array.isArray(payload.data))throw new Error('Unexpected Traini response');
  departures=payload.data;generatedAt=payload.generated_at||'';liveData=payload.live_data||null;departureState=departures.length?'ready':'empty';render();
 }catch(error){
  if(token!==requestToken)return;
  departureState='error';render();
 }
}
function stopRefresh(){if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null;}}
function chooseStation(crs,name){
 if(selected?.crs===crs&&activePanel==='departures'){selected=null;stopRefresh();requestToken++;facilityToken++;render();return;}
 selected={crs,name};activePanel='departures';stopRefresh();fetchDepartures(crs);refreshTimer=setInterval(()=>{if(!dialog.hidden&&selected?.crs===crs&&activePanel==='departures')fetchDepartures(crs);},90000);
}
function chooseFacilities(crs,name){
 if(selected?.crs===crs&&activePanel==='facilities'){selected=null;facilityToken++;requestToken++;stopRefresh();render();return;}
 selected={crs,name};stopRefresh();requestToken++;activePanel='facilities';fetchFacilities(crs);
}
let previousFocus=null;
function hideLookupFocus(){if(document.activeElement&&dialog.contains(document.activeElement))document.activeElement.blur();}
function closeLookup(){
 if(dialog.hidden)return;dialog.hidden=true;dialog.setAttribute('aria-hidden','true');hideLookupFocus();stopRefresh();requestToken++;facilityToken++;
 const target=previousFocus&&document.contains(previousFocus)?previousFocus:document.getElementById('openStationLookup');previousFocus=null;
 if(target){try{target.focus({preventScroll:true})}catch(e){target.focus()}}
}
function open(){
 previousFocus=document.activeElement;dialog.hidden=false;dialog.setAttribute('aria-hidden','false');
 load().then(()=>{if(dialog.hidden)return;render();try{search.focus({preventScroll:true})}catch(e){search.focus()}});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#openStationLookup,#stationLookupClose,#stationLookupClear,[data-traini-station],[data-traini-refresh],[data-station-facilities],[data-station-facilities-refresh]');
 if(!b)return;
 if(b.id==='openStationLookup'){e.preventDefault();open();}
 else if(b.id==='stationLookupClose'){e.preventDefault();e.stopPropagation();closeLookup();}
 else if(b.id==='stationLookupClear'){e.preventDefault();e.stopPropagation();search.value='';selected=null;stopRefresh();requestToken++;facilityToken++;activePanel='departures';render();search.focus();}
 else if(b.hasAttribute('data-traini-station')){e.preventDefault();e.stopPropagation();chooseStation(b.dataset.trainiStation,b.dataset.trainiName);}
 else if(b.hasAttribute('data-traini-refresh')){e.preventDefault();e.stopPropagation();if(selected){activePanel='departures';fetchDepartures(selected.crs);}}
 else if(b.hasAttribute('data-station-facilities')){e.preventDefault();e.stopPropagation();chooseFacilities(b.dataset.stationFacilities,b.dataset.stationName);}
 else if(b.hasAttribute('data-station-facilities-refresh')){e.preventDefault();e.stopPropagation();if(selected)fetchFacilities(selected.crs);}
},true);
document.addEventListener('click',e=>{if(e.target===dialog&&!dialog.hidden)closeLookup();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.hidden){e.preventDefault();e.stopPropagation();closeLookup();}},true);
search.addEventListener('input',()=>{selected=null;stopRefresh();requestToken++;facilityToken++;activePanel='departures';render();});
document.addEventListener('DOMContentLoaded',()=>{
 const canonical=document.querySelector('#shiftToolsReference #openStationLookup');
 document.querySelectorAll('#openStationLookup').forEach(button=>{if(button!==canonical)button.remove()});
});
load();
})();