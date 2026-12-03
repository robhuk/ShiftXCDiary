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
  const response=await fetch('./stations.json',{cache:'no-store'});
  if(!response.ok)throw new Error('The offline station list could not be loaded.');
  const data=await response.json();
  if(!Array.isArray(data))throw new Error('The station list is not in the expected format.');
  stations=data.filter(s=>s&&/^[A-Z]{3}$/.test(norm(s.code))&&String(s.name||'').trim()).sort((a,b)=>String(a.name).localeCompare(String(b.name),'en-GB'));
  stationByCode=new Map(stations.map(s=>[norm(s.code),s]));
  stationOptions.innerHTML=stations.map(s=>`<option value="${safe(norm(s.code))} — ${safe(s.name)}"></option>`).join('');
  return stations;
 }
 async function resolveStation(value){
  const raw=String(value??'').trim();
  const crs=norm(raw);
  let station=stationByCode.get(crs);
  if(!station){
   const match=raw.match(/^([A-Za-z]{3})\s*[—–-]\s*(.+)$/);
   if(match){const byCode=stationByCode.get(norm(match[1]));if(byCode&&norm(byCode.name)===norm(match[2]))station=byCode;}
  }
  if(!station)station=stations.find(s=>norm(s.name)===crs)||null;
  if(!station)throw new Error('Enter a valid station name or CRS code from the station list.');
  return {crs: norm(station.code), name: station.name, lat:station.lat, lon:station.lon};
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
  if(!runs.length)return null;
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
  // Prefer a matching service which actually calls at the selected station.
  enriched.sort((a,b)=>Number(!!findStationCall(b,station))-Number(!!findStationCall(a,station)));
  return enriched[0];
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
 const runCheck=async()=>{
  const code1=norm(h1.value),code2=norm(h2.value),date=dateInput.value||today();
  if(!/^[0-9][A-Z][0-9]{2}$/.test(code1)||!/^[0-9][A-Z][0-9]{2}$/.test(code2))throw new Error('Enter two valid four-character headcodes, for example 1E79 and 1S35.');
  if(code1===code2)throw new Error('Enter two different headcodes to compare.');
  const station=await resolveStation(stationInput.value);
  results.innerHTML=`<p class="muted">Checking ${safe(station.name)} (${safe(station.crs)}) and retrieving both services…</p>`;
  const [r1,r2]=await Promise.all([fetchRun(code1,date,station),fetchRun(code2,date,station)]);
  const first=serviceData(code1,r1,station),second=serviceData(code2,r2,station);
  const oldPlatforms={...lastPlatforms};
  let comparison='';
  if(first.expected&&second.expected){
   const a=minutes(first.expected),b=minutes(second.expected);
   if(a!==null&&b!==null){
    const diff=Math.abs(a-b),firstEarlier=a<=b;
    comparison=`<div class="connection-difference"><span>Difference between expected times</span><strong>${diff} minute${diff===1?'':'s'}</strong>${safe(firstEarlier?code1:code2)} is expected first · ${safe(firstEarlier?first.expected:second.expected)} vs ${safe(firstEarlier?second.expected:first.expected)}</div>`;
   }else comparison='<p class="muted">The expected times could not be compared because the feed did not provide a recognisable 24-hour time.</p>';
  }else comparison='<p class="muted">A time comparison is unavailable until both expected times are supplied by the live feed.</p>';
  results.innerHTML=`<p class="muted"><strong>${safe(station.name)} (${safe(station.crs)})</strong> · ${safe(date)}</p>${renderService(first)}${renderService(second)}${comparison}<p class="muted">Minimum interchange time: Not available from the connected feed. The displayed time difference is not a confirmed connection allowance.</p>`;
  [first,second].forEach(item=>{if(item.platform)lastPlatforms[item.headcode]=item.platform});
  if(refresh)refresh.hidden=false;
 };
 open.addEventListener('click',async()=>{dateInput.value=today();results.innerHTML='';dialog.showModal();stationInput.disabled=true;try{await loadStations();stationInput.disabled=false;stationInput.focus()}catch(err){stationInput.value='';stationInput.disabled=true;results.innerHTML=`<p class="connection-status warning">${safe(err.message||'Unable to load station list.')}</p>`}});
 $('headcodeConnectionCheckerClose')?.addEventListener('click',()=>dialog.close());
 refresh?.addEventListener('click',async()=>{
  refresh.disabled=true;refresh.textContent='⏳ Refreshing…';
  try{await runCheck()}catch(err){results.innerHTML+=`<p class="connection-status warning">${safe(err.message||'Refresh failed')}</p>`}
  finally{refresh.disabled=false;refresh.textContent='↻ Refresh live information'}
 });
 stationInput.addEventListener('input',()=>{stationInput.setCustomValidity('')});
 stationInput.addEventListener('change',()=>{stationInput.setCustomValidity('')});
 [h1,h2].forEach(input=>input.addEventListener('input',()=>{input.value=norm(input.value).replace(/[^0-9A-Z]/g,'').slice(0,4)}));
 form.addEventListener('submit',async e=>{
  e.preventDefault();submit.disabled=true;submit.textContent='⏳ Checking…';
  try{await runCheck()}catch(err){results.innerHTML=`<p class="connection-status warning">Unable to complete comparison</p><p>${safe(err.message||'Check failed. Please try again.')}</p>`}
  finally{submit.disabled=false;submit.textContent='🔎 Check connections'}
 });
})();
