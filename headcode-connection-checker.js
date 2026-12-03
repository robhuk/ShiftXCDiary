/* XC Staff Shift App — Headcode Connection Checker v1.3.395
   Uses the same Traini service and calling-point feeds as the existing headcode lookup. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const open=$('openHeadcodeConnectionChecker'),dialog=$('headcodeConnectionCheckerDialog'),form=$('headcodeConnectionCheckerForm');
 if(!open||!dialog||!form)return;
 const stationInput=$('connectionStation'),stationOptions=$('connectionStationOptions'),dateInput=$('connectionDate'),h1=$('connectionHeadcode1'),h2=$('connectionHeadcode2');
 const results=$('connectionCheckerResults'),submit=$('connectionCheckSubmit'),refresh=$('connectionRefresh');
 const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=v=>String(v??'').trim().toUpperCase();
 let stations=null,stationByCode=new Map(),lastPlatforms={};
 async function loadStations(){
  if(stations)return stations;
  const response=await fetch(new URL('stations.json',document.baseURI).href,{cache:'no-store'});
  if(!response.ok)throw new Error(`The station list could not be loaded (${response.status}).`);
  const data=await response.json();
  const rows=Array.isArray(data)?data:(Array.isArray(data?.stations)?data.stations:[]);
  if(!rows.length)throw new Error('The station list is empty or in an unsupported format.');
  stations=rows.filter(s=>s&&/^[A-Z]{3}$/.test(norm(s.code||s.crs))&&String(s.name||s.station_name||'').trim())
   .map(s=>({code:norm(s.code||s.crs),name:String(s.name||s.station_name).trim(),lat:s.lat,lon:s.lon}))
   .sort((a,b)=>a.name.localeCompare(b.name,'en-GB'));
  if(!stations.length)throw new Error('No valid CRS station entries were found in the station list.');
  stationByCode=new Map(stations.map(s=>[s.code,s]));
  stationOptions.innerHTML='';
  return stations;
 }
 const updateStationSuggestions=()=>{
  if(!stations||!stationOptions)return;
  const q=norm(stationInput.value).replace(/\s+/g,' ');
  if(!q){stationOptions.innerHTML='';return}
  const matches=stations.filter(s=>s.code.startsWith(q)||norm(s.name).includes(q)||`${s.code} ${s.name}`.includes(q)).slice(0,30);
  stationOptions.innerHTML=matches.map(s=>`<option value="${safe(s.code)} — ${safe(s.name)}"></option>`).join('');
 };
 async function resolveStation(value){
  if(!stations)await loadStations();
  const raw=String(value??'').trim(),q=norm(raw).replace(/\s+/g,' ');
  let station=stationByCode.get(q);
  if(!station){let m=raw.match(/^([A-Za-z]{3})\s*[—–-]\s*(.+)$/)||raw.match(/^([A-Za-z]{3})\s+(.+)$/);
   if(m){const candidate=stationByCode.get(norm(m[1]));if(candidate&&norm(candidate.name)===norm(m[2]))station=candidate;}
  }
  if(!station){const m=raw.match(/^(.+?)\s*\(([A-Za-z]{3})\)$/);if(m){const candidate=stationByCode.get(norm(m[2]));if(candidate&&norm(candidate.name)===norm(m[1]))station=candidate;}}
  if(!station)station=stations.find(s=>norm(s.name)===q)||null;
  if(!station)throw new Error('Choose a valid station from the suggestions, or enter its exact three-letter CRS code (e.g. NCL).');
  return {crs:station.code,name:station.name,lat:station.lat,lon:station.lon};
 }
 const clock=value=>{
  if(!value)return '';
  if(typeof value==='string')return value.length>=16?value.slice(11,16):value;
  if(typeof value==='object'){
   const candidate=value.estimate?.at||value.expected||value.actual||value.scheduled||value.at||'';
   return clock(candidate);
  }
  return '';
 };
 const timeInfo=value=>{
  if(!value)return {booked:'',expected:''};
  if(typeof value==='string')return {booked:clock(value),expected:''};
  const booked=clock(value.scheduled||value.booked||value.public||value.working||'');
  const expected=clock(value.estimate?.at||value.expected||value.actual||value.live||'');
  return {booked,expected};
 };
 const platformText=platform=>{
  if(platform===null||platform===undefined||platform==='')return '';
  if(typeof platform==='string'||typeof platform==='number')return String(platform);
  if(platform.type==='known'||platform.number!==undefined||platform.name)return String(platform.number??platform.name??'');
  return '';
 };
 const findStationCall=(run,station)=>{
  const calls=Array.isArray(run.calling_points)?run.calling_points:[];
  return calls.find(c=>norm(c.station?.crs||c.station?.code)===station.crs)||
         calls.find(c=>norm(c.station?.name)===norm(station.name))||null;
 };
 async function fetchRun(headcode,date,station){
  const q=new URLSearchParams({headcode,date});
  const response=await fetch(`https://api.traini.ac/v1/train?${q}`,{method:'GET',mode:'cors',credentials:'omit'});
  const payload=await response.json().catch(()=>null);
  if(!response.ok||payload?.type==='error')throw new Error(payload?.error?.message||`Traini returned ${response.status}`);
  const runs=(Array.isArray(payload?.data)?payload.data:[]).filter(r=>norm(r.train?.headcode)===headcode);
  if(!runs.length)return [];
  const enriched=await Promise.all(runs.map(async run=>{
   try{
    const origin=run.origin?.crs;
    if(!origin)return {...run,calling_points:[]};
    const params=new URLSearchParams({from_time:'00:00',to_time:'23:59',limit:'100'});
    const r=await fetch(`https://api.traini.ac/v1/departures/${encodeURIComponent(origin)}?${params}`,{method:'GET',mode:'cors',credentials:'omit'});
    if(!r.ok)return {...run,calling_points:[]};
    const body=await r.json().catch(()=>null);
    if(body?.type!=='ok'||!Array.isArray(body.data))return {...run,calling_points:[]};
    const match=body.data.find(item=>run.train?.id&&item.train?.id===run.train.id)||
     body.data.find(item=>run.train?.uid&&item.train?.uid===run.train.uid)||
     body.data.find(item=>norm(item.train?.headcode)===headcode&&item.origin?.crs===origin&&item.destination?.crs===run.destination?.crs);
    return {...run,calling_points:Array.isArray(match?.calling_points)?match.calling_points:[]};
   }catch{return {...run,calling_points:[]}}
  }));
  // Keep every matching service; never silently pick one when a headcode is duplicated.
  enriched.sort((a,b)=>Number(!!findStationCall(b,station))-Number(!!findStationCall(a,station)));
  return enriched;
 }
 const serviceData=(headcode,run,station)=>{
  if(!run)return {headcode,missing:true};
  const call=findStationCall(run,station),progress=run.progress||{},report=progress.last_report||{};
  const status=progress.type==='cancelled'?'Cancelled':progress.type==='not_started'?'Not started':progress.type==='finished'?'Finished':progress.type==='running'?'Running':'Status unavailable';
  const time=timeInfo(call?.time||call?.arrives||call?.arrival||call?.departs||call?.departure);
  const booked=time.booked||clock(call?.scheduled_arrival||call?.scheduled||call?.public_time)||'';
  const expected=clock(call?.estimate?.at||call?.expected||call?.actual_arrival||call?.expected_arrival)||time.expected||booked;
  const platform=platformText(call?.platform)||platformText(call?.expected_platform)||'';
  const delayRaw=report.delay_minutes??progress.delay_minutes;
  const delay=delayRaw===null||delayRaw===undefined||delayRaw===''?null:Number(delayRaw);
  return {headcode,run,call,station,status,operator:run.train?.operator?.name||run.train?.operator?.code||run.train?.operator||'',origin:run.origin?.name||run.origin?.crs||'',destination:run.destination?.name||run.destination?.crs||'',booked,expected,platform,delay:Number.isFinite(delay)?delay:null,foundAtStation:!!call};
 };
 const minutes=value=>{
  if(!value||!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return null;
  const [h,m]=value.split(':').map(Number);return h*60+m;
 };
 const formatDelay=delay=>delay===null?'Not reported':delay>0?`${delay} min late`:delay<0?`${Math.abs(delay)} min early`:'On time';
 const statusClass=s=>s==='Cancelled'?'cancelled':s==='Running'?'good':s==='Not started'?'warning':'';
 const renderService=data=>{
  if(data.missing)return `<article class="connection-service-card"><h3>${safe(data.headcode)}</h3><p class="muted">No service found for this headcode on the selected date.</p></article>`;
  const liveStatus=data.status==='Cancelled'?'<span class="connection-status cancelled">⚠ Cancelled</span>':`<span class="connection-status ${statusClass(data.status)}">${safe(data.status)}</span>`;
  const oldPlatform=lastPlatforms[data.headcode]||'';
  const platformChanged=oldPlatform&&data.platform&&oldPlatform!==data.platform;
  return `<article class="connection-service-card"><h3>${safe(data.headcode)} ${liveStatus}</h3>
   ${platformChanged?`<p class="connection-status warning">⚠ Platform changed: ${safe(oldPlatform)} → ${safe(data.platform)}</p>`:''}
   <table><tbody>
    <tr><th>Operator</th><td>${safe(data.operator||'Not supplied')}</td></tr>
    <tr><th>Origin</th><td>${safe(data.origin||'Not supplied')}</td></tr>
    <tr><th>Destination</th><td>${safe(data.destination||'Not supplied')}</td></tr>
    <tr><th>Booked at ${safe(data.station.name)}</th><td>${safe(data.booked||'Not available')}</td></tr>
    <tr><th>Expected at ${safe(data.station.name)}</th><td><strong>${safe(data.expected||'Not available')}</strong></td></tr>
    <tr><th>Expected platform</th><td>${safe(data.platform||'Not supplied by feed')}</td></tr>
    <tr><th>Delay</th><td>${safe(formatDelay(data.delay))}</td></tr>
   </tbody></table>
   ${!data.foundAtStation?'<p class="muted">This service was found, but a calling point for the selected station was not returned.</p>':''}
  </article>`;
 };
 let pendingComparison=null;
 const serviceChoiceLabel=run=>{
  const origin=run.origin?.name||run.origin?.crs||'Unknown origin',dest=run.destination?.name||run.destination?.crs||'Unknown destination';
  const operator=run.train?.operator?.name||run.train?.operator?.code||'Operator not supplied';
  const report=run.progress?.last_report||{},location=report.location?.name||report.location?.crs||'Location not reported';
  const delay=report.delay_minutes,delayText=delay===null||delay===undefined||delay===''?'':` · ${formatDelay(Number(delay))}`;
  return `${origin} → ${dest} · ${operator} · ${location}${delayText}`;
 };
 const renderChoice=(code,runs,index)=>{
  if(!runs.length)return `<article class="connection-service-card"><h3>${safe(code)}</h3><p class="muted">No service found for this headcode on the selected date.</p></article>`;
  const multiple=runs.length>1;
  return `<label class="connection-service-card"><strong>${safe(code)} — ${multiple?'Select the correct service':'Service found'}</strong><select id="connectionPick${index}" ${multiple?'required':''}>${multiple?'<option value="">Choose the correct journey…</option>':''}${runs.map((run,i)=>`<option value="${i}" ${multiple?'':'selected'}>${safe(serviceChoiceLabel(run))}</option>`).join('')}</select>${multiple?'<small class="muted">More than one train uses this headcode. Check the origin, destination and reported location before selecting.</small>':''}</label>`;
 };
 const compareSelected=()=>{
  if(!pendingComparison)return;
  const {code1,code2,date,station,runs1,runs2}=pendingComparison,pick1=$('connectionPick1'),pick2=$('connectionPick2');
  if((pick1&&pick1.value==='')||(pick2&&pick2.value===''))throw new Error('Select the correct service for each headcode before comparing.');
  const first=serviceData(code1,runs1[pick1?Number(pick1.value):0],station),second=serviceData(code2,runs2[pick2?Number(pick2.value):0],station);
  let comparison='';
  if(first.expected&&second.expected){const x=minutes(first.expected),y=minutes(second.expected);if(x!==null&&y!==null){const diff=Math.abs(x-y),earlier=x<=y;comparison=`<div class="connection-difference"><span>Difference between expected times</span><strong>${diff} minute${diff===1?'':'s'}</strong>${safe(earlier?code1:code2)} is expected first · ${safe(earlier?first.expected:second.expected)} vs ${safe(earlier?second.expected:first.expected)}</div>`;}else comparison='<p class="muted">The expected times could not be compared because the feed did not provide a recognisable 24-hour time.</p>';}
  else comparison='<p class="muted">A time comparison is unavailable until both expected times are supplied by the live feed.</p>';
  results.innerHTML=`<p class="muted"><strong>${safe(station.name)} (${safe(station.crs)})</strong> · ${safe(date)}</p>${renderService(first)}${renderService(second)}${comparison}<p class="muted">Minimum interchange time: Not available from the connected feed. The displayed time difference is not a confirmed connection allowance.</p>`;
  [first,second].forEach(item=>{if(item.platform)lastPlatforms[item.headcode]=item.platform});if(refresh)refresh.hidden=false;
 };
 const runCheck=async()=>{
  const code1=norm(h1.value),code2=norm(h2.value),date=dateInput.value||today();
  if(!/^[0-9][A-Z][0-9]{2}$/.test(code1)||!/^[0-9][A-Z][0-9]{2}$/.test(code2))throw new Error('Enter two valid four-character headcodes, for example 1E79 and 1S35.');
  if(code1===code2)throw new Error('Enter two different headcodes to compare.');
  const station=await resolveStation(stationInput.value);
  results.innerHTML=`<p class="muted">Checking ${safe(station.name)} (${safe(station.crs)}) and retrieving both services…</p>`;
  const [runs1,runs2]=await Promise.all([fetchRun(code1,date,station),fetchRun(code2,date,station)]);
  pendingComparison={code1,code2,date,station,runs1,runs2};
  results.innerHTML=`<p class="muted"><strong>${safe(station.name)} (${safe(station.crs)})</strong> · ${safe(date)}</p>${renderChoice(code1,runs1,1)}${renderChoice(code2,runs2,2)}<button type="button" class="primary full" id="connectionCompareSelected">Compare selected services</button>`;
  $('connectionCompareSelected')?.addEventListener('click',()=>{try{compareSelected()}catch(err){results.insertAdjacentHTML('beforeend',`<p class="connection-status warning">${safe(err.message)}</p>`)}});
 };
 open.addEventListener('click',async()=>{dateInput.value=today();results.innerHTML='';dialog.showModal();stationInput.disabled=true;try{await loadStations();stationInput.disabled=false;stationInput.focus()}catch(err){stationInput.value='';stationInput.disabled=true;results.innerHTML=`<p class="connection-status warning">${safe(err.message||'Unable to load station list.')}</p>`}});
 $('headcodeConnectionCheckerClose')?.addEventListener('click',()=>dialog.close());
 refresh?.addEventListener('click',async()=>{
  refresh.disabled=true;refresh.textContent='⏳ Refreshing…';
  try{await runCheck()}catch(err){results.innerHTML+=`<p class="connection-status warning">${safe(err.message||'Refresh failed')}</p>`}
  finally{refresh.disabled=false;refresh.textContent='↻ Refresh live information'}
 });
 stationInput.addEventListener('input',()=>{stationInput.setCustomValidity('');updateStationSuggestions()});
 stationInput.addEventListener('change',()=>{stationInput.setCustomValidity('')});
 stationInput.addEventListener('blur',()=>{if(stationInput.value.trim())resolveStation(stationInput.value).then(()=>stationInput.setCustomValidity('')).catch(err=>stationInput.setCustomValidity(err.message))});
 [h1,h2].forEach(input=>input.addEventListener('input',()=>{input.value=norm(input.value).replace(/[^0-9A-Z]/g,'').slice(0,4)}));
 form.addEventListener('submit',async e=>{
  e.preventDefault();submit.disabled=true;submit.textContent='⏳ Checking…';
  try{await runCheck()}catch(err){results.innerHTML=`<p class="connection-status warning">Unable to complete comparison</p><p>${safe(err.message||'Check failed. Please try again.')}</p>`}
  finally{submit.disabled=false;submit.textContent='🔎 Check connections'}
 });
})();
