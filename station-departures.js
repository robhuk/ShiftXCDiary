(()=>{
 'use strict';
 const $=id=>document.getElementById(id),dialog=$('stationDeparturesDialog');
 if(!dialog)return;
 const API='https://api.traini.ac/v1';
 let lastStation='',lastQuery='',lastRows=[],busy=false,searchTimer=null,stationMatches=[],selectedStation=null,detailSeq=0;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clock=v=>{if(!v)return '—';const d=new Date(v);return Number.isNaN(d.getTime())?String(v).slice(11,16):d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})};
 const platform=p=>p?.type==='known'?p.number:(p?.type==='withheld'?'Withheld':'—');
 const status=d=>{
  if(d?.estimate?.type==='cancelled')return{text:'CANCELLED',cls:'cancelled'};
  const n=Number.isFinite(d?.delay_minutes)?d.delay_minutes:null;
  if(n===null)return d?.estimate?.type==='delayed_no_estimate'?{text:'Delayed · no estimate',cls:'late'}:d?.estimate?.type==='actual'?{text:'Departed',cls:'on-time'}:{text:'No live estimate',cls:'unknown'};
  if(n<0)return{text:`${Math.abs(n)} min early`,cls:'on-time'};
  if(n<=10)return{text:n===0?'On time':`${n} min late`,cls:'on-time'};
  if(n<20)return{text:`${n} min late`,cls:'slightly-late'};
  if(n<30)return{text:`${n} min late`,cls:'late'};
  return{text:`Severely late · ${n} min`,cls:'severely-late'};
 };
 const extractCrs=value=>{
  const q=String(value||'').trim();
  const bracket=q.match(/\(([A-Za-z]{3})\)\s*$/);
  if(bracket)return bracket[1].toUpperCase();
  if(/^[A-Za-z]{3}$/.test(q))return q.toUpperCase();
  return q;
 };
 const say=(m,k='')=>{$('stationDeparturesStatus').textContent=m;$('stationDeparturesStatus').className=`station-departures-status ${k}`.trim()};
 const nextStationState={runs:[],train:null};
 const nextStatus=(message,kind='')=>{const el=$('nextStationStatus');el.textContent=message;el.className=`muted ${kind}`.trim()};
 const workedTrainOptions=()=>{
  const data=window.getWorkedTrainsForDepartures?.(),select=$('nextStationTrain'),wrap=$('nextStationTrainWrap');
  if(!data){select.innerHTML='<option value="">Train list is not ready — reopen this section</option>';select.disabled=true;wrap.hidden=false;nextStatus('Waiting for Trains Worked to finish loading.','warning');return []}
  const trains=(Array.isArray(data.trains)?data.trains:[]).filter(t=>/^[0-9][A-Z][0-9]{2}$/.test(String(t.headcode||'').trim().toUpperCase()));
  select.innerHTML=trains.length?trains.map((t,i)=>`<option value="${i}">${esc(String(t.headcode||'').trim().toUpperCase())}${(t.workFromCrs||t.trainiac?.originCrs)&&(t.workToCrs||t.trainiac?.destinationCrs)?` · ${esc(t.workFromCrs||t.trainiac.originCrs)} → ${esc(t.workToCrs||t.trainiac.destinationCrs)}`:''}</option>`).join(''):'<option value="">No trains entered on this shift</option>';
  wrap.hidden=false;
  if(!trains.length){select.disabled=true;nextStatus('No valid headcodes found in Trains Worked for this shift. Add a train first, then reopen this section.','error');return []}
  select.disabled=false;
  select.value='0';
  if(trains.length===1)nextStatus(`${trains[0].headcode} is ready to follow. Tap Find next station.`);
  else nextStatus('Select the train you want to follow, then tap Find next station.');
  return trains;
 };
 const callStation=call=>call?.station||call?.location||call?.stop?.station||call?.calling_point||{};
 const callTime=call=>call?.time?.scheduled||call?.time?.departure?.scheduled||call?.time?.arrival?.scheduled||call?.departs?.scheduled||call?.departure?.scheduled||call?.arrival?.scheduled||call?.scheduled||call?.scheduled_time||'';
 const findNextCall=(run,callsOverride=[])=>{
  const calls=Array.isArray(callsOverride)&&callsOverride.length?callsOverride:(run?.calling_points||run?.callingPoints||run?.calls||run?.stops||run?.route?.calling_points||run?.timetable?.calling_points||run?.schedule?.calling_points||[]);
  if(!Array.isArray(calls)||!calls.length)return null;
  const progress=run?.progress||{},report=progress.last_report||{},reported=report.location||progress.location||{};
  const current=String(reported.crs||reported.station?.crs||'').toUpperCase();
  const origin=String(run?.origin?.crs||'').toUpperCase();
  let index=-1;
  if(current)index=calls.findIndex(c=>String(callStation(c)?.crs||'').toUpperCase()===current);
  if(index>=0)return calls.slice(index+1).find(c=>/^[A-Z]{3}$/i.test(String(callStation(c)?.crs||'')))||null;
  // If the last report is between booked stops, use the first future scheduled call.
  const now=Date.now();
  const future=calls.map((call,i)=>({call,i,at:new Date(callTime(call)).getTime()})).filter(x=>Number.isFinite(x.at)&&x.at>now&&String(callStation(x.call)?.crs||'').toUpperCase()!==origin).sort((a,b)=>a.at-b.at);
  if(future.length)return future.find(x=>/^[A-Z]{3}$/i.test(String(callStation(x.call)?.crs||'')))?.call||null;
  // Before the service starts, choose the first calling point after its origin.
  const originIndex=calls.findIndex(c=>String(callStation(c)?.crs||'').toUpperCase()===origin);
  if(originIndex>=0)return calls.slice(originIndex+1).find(c=>/^[A-Z]{3}$/i.test(String(callStation(c)?.crs||'')))||null;
  return null;
 };
 const fetchRunCallingPoints=async run=>{
  const origin=String(run?.origin?.crs||'').toUpperCase();if(!/^[A-Z]{3}$/.test(origin))return [];
  const params=new URLSearchParams({from_time:'00:00',to_time:'23:59',limit:'100'});
  const response=await fetch(`${API}/departures/${encodeURIComponent(origin)}?${params}`,{cache:'no-store',headers:{Accept:'application/json'}});
  if(!response.ok)return [];
  const body=await response.json();if(body.type!=='ok'||!Array.isArray(body.data))return [];
  const train=run.train||{};
  const match=body.data.find(item=>train.id&&item.train?.id===train.id)
    ||body.data.find(item=>train.uid&&item.train?.uid===train.uid)
    ||body.data.find(item=>String(item.train?.headcode||'').toUpperCase()===String(train.headcode||'').toUpperCase()&&String(item.origin?.crs||'').toUpperCase()===origin&&String(item.destination?.crs||'').toUpperCase()===String(run.destination?.crs||'').toUpperCase());
  return Array.isArray(match?.calling_points)?match.calling_points:[];
 };
 const loadNextStation=async()=>{
  const trains=workedTrainOptions();if(!trains.length)return;
  const index=Number($('nextStationTrain').value||0),train=trains[index];if(!train)return;
  const headcode=String(train.headcode||'').toUpperCase(),date=window.getWorkedTrainsForDepartures?.().date||'';
  nextStationState.train=train;
  $('nextStationLoad').disabled=true;nextStatus(`Checking live running information for ${headcode}…`);
  try{
   const q=new URLSearchParams({headcode});if(date)q.set('date',date);
   const response=await fetch(`${API}/train?${q}`,{cache:'no-store',headers:{Accept:'application/json'}});
   const body=await response.json();if(!response.ok||body.type!=='ok')throw new Error(body.error?.message||'Unable to retrieve this train.');
   const runs=(Array.isArray(body.data)?body.data:[]).filter(r=>String(r.train?.headcode||'').toUpperCase()===headcode);
   if(!runs.length)throw new Error(`No live running information found for ${headcode}.`);
   let run=null;
   const knownId=train.trainiac?.train_id;
   if(nextStationState.runs.length&&$('nextStationRunWrap')&&nextStationState.train?.headcode===headcode){
    run=nextStationState.runs[Number($('nextStationRun')?.value||0)]||null;
   }
   if(!run&&knownId)run=runs.find(r=>r.train?.id===knownId)||null;
   if(!run&&runs.length===1)run=runs[0];
   if(!run&&runs.length>1){
    nextStationState.runs=runs;
    const existing=$('nextStationRunWrap');if(existing)existing.remove();
    const wrap=document.createElement('label');wrap.id='nextStationRunWrap';wrap.textContent='Select the matching service ';
    const sel=document.createElement('select');sel.id='nextStationRun';
    sel.innerHTML=runs.map((r,i)=>`<option value="${i}">${esc(r.origin?.name||'Origin')} → ${esc(r.destination?.name||'Destination')} · ${esc(r.train?.operator?.name||r.train?.operator?.code||'Operator unavailable')} · ${esc(r.progress?.type||'Status unknown')}</option>`).join('');
    wrap.append(sel);$('nextStationStatus').insertAdjacentElement('afterend',wrap);
    nextStatus(`Several services match ${headcode}. Select the correct service, then tap Find next station again.`,'warning');
    return;
   }
   let calls=Array.isArray(run.calling_points)?run.calling_points:[];
   if(!calls.length)calls=await fetchRunCallingPoints(run);
   const call=findNextCall(run,calls);
   if(!call){nextStatus(`${headcode}: next calling station could not be established from the live calling points. Your current departures search has been left unchanged.`,'warning');return}
   const station=callStation(call),crs=String(station.crs||'').toUpperCase();
   if(!/^[A-Z]{3}$/.test(crs)){nextStatus(`${headcode}: the next calling station did not include a valid CRS code. Current departures left unchanged.`,'warning');return}
   const runWrap=$('nextStationRunWrap');if(runWrap)runWrap.remove();
   nextStatus(`${headcode} · Next call: ${station.name||crs} (${crs})${callTime(call)?` · ${clock(callTime(call))}`:''}. Loading departures…`,'success');
   $('stationDeparturesCrs').value=crs;selectedStation={name:station.name||crs,crs};load(crs,station.name||crs);
  }catch(err){nextStatus(err.message||'Unable to find the next station.','error')}
  finally{$('nextStationLoad').disabled=false}
 };

 const operatorName=r=>r.train?.operator?.name||r.train?.operator?.code||'Operator not supplied';
 const updateOperatorFilter=rows=>{
  const select=$('stationDeparturesOperator'),previous=select.value||'ALL';
  const ops=[...new Map(rows.map(r=>[r.train?.operator?.code||operatorName(r),{value:r.train?.operator?.code||operatorName(r),label:operatorName(r)}])).values()].sort((a,b)=>a.label.localeCompare(b.label));
  select.innerHTML='<option value="ALL">All operators</option>'+ops.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
  select.disabled=!ops.length;
  select.value=ops.some(o=>o.value===previous)?previous:'ALL';
 };
 const render=()=>{
  const target=$('stationDeparturesResults'),filter=$('stationDeparturesOperator').value||'ALL';
  const list=lastRows.filter(r=>r.advertised!==false&&(filter==='ALL'||(r.train?.operator?.code||operatorName(r))===filter));
  if(!list.length){target.innerHTML='<p class="muted station-departures-empty">No departures match this operator filter.</p>';return}
  target.innerHTML=list.map((r,index)=>{
   const st=status(r.departs),hc=r.train?.headcode||'Headcode unavailable',origin=r.origin?.name||'—',dest=r.destination?.name||'Destination not supplied';
   const dep=clock(r.departs?.scheduled),exp=r.departs?.estimate?.at?clock(r.departs.estimate.at):'';
   const extra=[r.service_class&&r.service_class!=='passenger'?r.service_class.replaceAll('_',' '):'',r.coaches?`${r.coaches} coaches`:'' ].filter(Boolean).join(' · ');
   const via=Array.isArray(r.via)&&r.via.length?r.via.map(x=>x.name).filter(Boolean).join(', '):'';
   const key=esc(r.train?.id||`${hc}-${dep}-${index}`);
   return `<article class="station-departure-card status-${st.cls}" data-departure-index="${lastRows.indexOf(r)}">
    <button type="button" class="station-departure-expand" aria-expanded="false">
     <span class="station-departure-main"><span class="station-departure-top"><strong class="station-departure-time">${esc(dep)}</strong><span class="station-departure-platform">Platform <b>${esc(platform(r.platform))}</b></span></span>
     <span class="station-departure-destination">${esc(dest)}</span>
     <span class="station-departure-statusline"><span class="station-departure-badge">${st.cls==='severely-late'?'<span class="station-severe-warning" aria-label="Warning">⚠️</span> ':''}${esc(st.text)}</span>${exp&&exp!==dep?`<span>Expected ${esc(exp)}</span>`:''}</span>
     <span class="station-departure-details"><span><b>${esc(hc)}</b></span><span>${esc(operatorName(r))}</span><span>${esc(origin)} → ${esc(dest)}</span>${extra?`<span>${esc(extra)}</span>`:''}${via?`<span>Via ${esc(via)}</span>`:''}</span></span>
     <span class="station-departure-chevron" aria-hidden="true">⌄</span>
    </button>
    <div class="station-departure-expanded" hidden data-train-key="${key}"></div>
   </article>`;
  }).join('');
  target.querySelectorAll('.station-departure-expand').forEach(btn=>btn.addEventListener('click',()=>toggleDetails(btn)));
 };
 const toggleDetails=async btn=>{
  const card=btn.closest('.station-departure-card'),panel=card.querySelector('.station-departure-expanded'),idx=Number(card.dataset.departureIndex),r=lastRows[idx];
  const opening=panel.hidden;
  panel.hidden=!opening;btn.setAttribute('aria-expanded',String(opening));card.classList.toggle('expanded',opening);
  if(!opening)return;
  const seq=++detailSeq;
  const cp=(r.calling_points||[]).map(p=>`<div class="station-departure-call"><span>${esc(p.station?.name||'')}</span><span>${esc(clock(p.time?.scheduled))} ${p.time?.delay_minutes>0?`(+${p.time.delay_minutes})`:''}</span><span>Plat ${esc(platform(p.platform))}</span></div>`).join('');
  const formation=(r.formation_changes||[]).map(f=>`${f.type==='joins'?'Joins':'Divides'} at ${f.at?.name||'location'}`).join(' · ');
  panel.innerHTML=`<div class="station-departure-expanded-grid">
   <div><b>Train</b><span>${esc(r.train?.headcode||'Not supplied')}</span></div>
   <div><b>Operator</b><span>${esc(operatorName(r))}</span></div>
   <div><b>Service type</b><span>${esc(r.service_class||'Passenger')}</span></div>
   <div><b>Train ID</b><span>${esc(r.train?.id||'Not yet allocated')}</span></div>
   <div><b>Timetable UID</b><span>${esc(r.train?.uid||'Not supplied')}</span></div>
   <div><b>Formation</b><span>${r.coaches?`${esc(r.coaches)} coaches`:'Not supplied'}</span></div>
   ${r.formed_from?`<div><b>Formed from</b><span>${esc(r.formed_from.headcode)} from ${esc(r.formed_from.origin?.name||'')}</span></div>`:''}
   ${formation?`<div><b>Formation changes</b><span>${esc(formation)}</span></div>`:''}
   ${((Number(r.departs?.delay_minutes)>0||r.departs?.estimate?.type==='delayed_no_estimate')&&String(r.delay_reason||'').trim())?`<div><b>Delay reason</b><span>${esc(r.delay_reason)}</span></div>`:''}
  </div>
  <div class="station-departure-calls"><strong>Calling points</strong>${cp||'<p class="muted">No calling-point information supplied.</p>'}</div>
  <div class="station-train-location-result" aria-live="polite"><span>📍 Checking latest train location…</span></div>`;
  const output=panel.querySelector('.station-train-location-result'),trainId=r.train?.id,headcode=r.train?.headcode;
  output.textContent='📍 Checking the latest train report…';
  try{
    const query=trainId?`train_id=${encodeURIComponent(trainId)}`:`headcode=${encodeURIComponent(headcode||'')}`;
    const response=await fetch(`${API}/train?${query}`,{cache:'no-store',headers:{Accept:'application/json'}});
    const body=await response.json();
    if(!response.ok||body.type!=='ok')throw new Error(body.error?.message||'Current train location is unavailable.');
    const runs=Array.isArray(body.data)?body.data:[];
    const run=trainId?runs.find(x=>x.train?.id===trainId)||runs[0]:runs.find(x=>x.train?.operator?.code===r.train?.operator?.code)||runs[0];
    if(!run)throw new Error('No matching train report was returned.');
    const progress=run.progress||{},report=progress.last_report;
    let where='';
    if(progress.type==='not_started')where=`Not yet started. Booked to depart ${clock(progress.departs)}.`;
    else if(report?.location?.name)where=`${report.location.name}${report.location.crs?` (${report.location.crs})`:''} · ${report.event||'reported'} ${clock(report.at)}`;
    else if(progress.type==='cancelled')where=`Cancelled${progress.reason?`: ${progress.reason}`:''}`;
    else where='No recent location report supplied.';
    const delay=report?.delay_minutes;
    output.innerHTML=`<strong>📍 ${esc(where)}</strong>${delay!==null&&delay!==undefined?`<span>Last reported ${delay>0?`${delay} minutes late`:delay<0?`${Math.abs(delay)} minutes early`:'on time'}.</span>`:''}${report?.off_route?'<span class="station-location-warning">⚠️ Reported off route.</span>':''}${progress.type==='unknown'?'<span class="station-location-warning">⚠️ No recent report; location may be out of date.</span>':''}`;
   }catch(err){output.textContent=err.message||'Unable to retrieve current location.'}
 };
 const fetchStationMatches=async q=>{
  const res=await fetch(`${API}/stations?q=${encodeURIComponent(q)}`,{cache:'no-store',headers:{Accept:'application/json'}});
  const body=await res.json();if(!res.ok)throw new Error(body.error?.message||'Station lookup failed.');
  return (body.data?.matches||body.matches||[]).filter(x=>x.type==='station'&&/^[A-Z]{3}$/i.test(String(x.crs||'')));
 };
 const showStationMatches=(matches)=>{
  const box=$('stationDeparturesStationMatches');
  stationMatches=matches;
  box.innerHTML=stationMatches.length?stationMatches.slice(0,8).map((s,i)=>`<button type="button" class="station-departures-match" data-match-index="${i}"><b>${esc(s.name)}</b><span>${esc(s.crs)}</span></button>`).join(''):'<p class="muted">No station matches found.</p>';
  box.hidden=false;
  box.querySelectorAll('[data-match-index]').forEach(b=>b.addEventListener('click',()=>{const s=stationMatches[Number(b.dataset.matchIndex)];selectedStation=s;$('stationDeparturesCrs').value=s.crs.toUpperCase();box.hidden=true;load(s.crs,s.name)}));
 };
 const searchStations=async q=>{
  const box=$('stationDeparturesStationMatches');q=q.trim();
  if(q.length<2){box.hidden=true;return}
  try{showStationMatches(await fetchStationMatches(q))}
  catch(e){box.innerHTML=`<p class="muted">${esc(e.message)}</p>`;box.hidden=false}
 };
 const load=async(raw,displayName='')=>{
  const query=extractCrs(raw).toUpperCase();
  if(!/^[A-Z]{3}$/.test(query)){say('Enter a three-letter CRS code or choose a station from the lookup results.','error');return}
  if(busy)return;busy=true;lastQuery=query;
  $('stationDeparturesRefresh').disabled=true;
  $('stationDeparturesResults').innerHTML='';$('stationDeparturesUpdated').textContent='';
  say(`Loading live departures for ${query}…`);
  try{
   const res=await fetch(`${API}/departures/${encodeURIComponent(query)}?limit=30`,{cache:'no-store',headers:{Accept:'application/json'}});
   const body=await res.json();
   if(!res.ok||body.type!=='ok')throw new Error(body.error?.message||'Unable to resolve this station. Try the station lookup results.');
   const resolved=body.request?.station?.resolution;
   if(resolved?.type==='group')throw new Error('This search matches several stations. Choose an individual station from the station lookup results.');
   lastStation=resolved?.crs||query.toUpperCase();selectedStation={crs:lastStation,name:resolved?.name||displayName||query};
   $('stationDeparturesCrs').value=`${selectedStation.name} (${lastStation})`;
   $('stationDeparturesStation').textContent=selectedStation.name?`${selectedStation.name} (${lastStation})`:`Departures · ${lastStation}`;
   lastRows=Array.isArray(body.data)?body.data:[];
   updateOperatorFilter(lastRows);render();
   const updated=body.generated_at?new Date(body.generated_at):new Date();
   $('stationDeparturesUpdated').textContent=`Updated ${updated.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`;
   if(body.live_data?.type==='impaired')say('Departures loaded, but one or more live feeds are impaired. Expected times or platforms may be out of date.','warning');
   else if(body.live_data?.type==='unknown')say('Departures loaded. Live feed health could not be confirmed.','warning');
   else say(`${lastRows.length} departures returned. Tap a train for more information.`,'success');
  }catch(e){lastRows=[];render();say(e.message||'Unable to load departures. Check your connection and station name.','error')}
  finally{busy=false;$('stationDeparturesRefresh').disabled=false}
 };
 const quickOpen=$('quickStationDepartures');
 if(quickOpen)quickOpen.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();$('stationDeparturesCrs').focus();refreshWorkedTrainSelector()});
 $('nextStationLoad').addEventListener('click',loadNextStation);
 const refreshWorkedTrainSelector=()=>{
  const panel=$('nextStationDepartures');
  if(!panel?.open)return;
  workedTrainOptions();
 };
 $('nextStationDepartures')?.addEventListener('toggle',refreshWorkedTrainSelector);
 $('nextStationDepartures summary')?.addEventListener('click',()=>setTimeout(refreshWorkedTrainSelector,0));
 window.addEventListener('xc:worked-trains-ready',refreshWorkedTrainSelector);
 dialog.addEventListener('close',()=>{const panel=$('nextStationDepartures');if(panel)panel.open=false});
 dialog.addEventListener('toggle',()=>setTimeout(refreshWorkedTrainSelector,0));
 $('nextStationTrain').addEventListener('change',()=>{const w=$('nextStationRunWrap');if(w)w.remove();nextStatus('Train selected. Tap Find next station to update.');});
 $('stationDeparturesForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const raw=$('stationDeparturesCrs').value.trim(),code=extractCrs(raw).toUpperCase();
  if(/^[A-Z]{3}$/.test(code)){load(code,selectedStation?.name||'');return}
  if(raw.length<2){say('Enter a station name or three-letter CRS code.','error');return}
  say('Looking up station CRS code…');
  try{
   const matches=await fetchStationMatches(raw);
   const normal=s=>String(s||'').toLocaleLowerCase('en-GB').replace(/\\s*\\([^)]*\\)\\s*/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
   const q=normal(raw);
   const exact=matches.filter(s=>normal(s.name)===q);
   const starts=matches.filter(s=>normal(s.name).startsWith(q));
   const chosen=exact.length===1?exact[0]:(!exact.length&&starts.length===1?starts[0]:null);
   if(chosen){selectedStation=chosen;$('stationDeparturesCrs').value=chosen.crs.toUpperCase();$('stationDeparturesStationMatches').hidden=true;load(chosen.crs,chosen.name);return}
   if(matches.length){showStationMatches(matches);say('Choose the correct station below. Departures use its CRS code only.','warning');return}
   say('No matching station found. Check the station name or enter its three-letter CRS code.','error');
  }catch(err){say(err.message||'Station lookup failed.','error')}
 });
 $('stationDeparturesRefresh').addEventListener('click',()=>load(lastStation||lastQuery));
 $('stationDeparturesClear').addEventListener('click',()=>{
  clearTimeout(searchTimer);
  $('stationDeparturesCrs').value='';
  $('nextStationRunWrap')?.remove();
  $('stationDeparturesStationMatches').innerHTML='';
  $('stationDeparturesStationMatches').hidden=true;
  $('stationDeparturesResults').innerHTML='';
  $('stationDeparturesUpdated').textContent='';
  $('stationDeparturesStation').textContent='Enter a CRS code to begin';
  $('stationDeparturesOperator').innerHTML='<option value="ALL">All operators</option>';
  $('stationDeparturesOperator').value='ALL';
  $('stationDeparturesOperator').disabled=true;
  lastQuery='';lastStation='';lastRows=[];selectedStation=null;
  say('Station search cleared.');
  $('stationDeparturesCrs').focus();
 });

 $('stationDeparturesCrs').addEventListener('input',e=>{
  clearTimeout(searchTimer);const q=e.target.value;
  searchTimer=setTimeout(()=>searchStations(q),280);
 });
 $('stationDeparturesOperator').addEventListener('change',render);
 $('stationDeparturesClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();