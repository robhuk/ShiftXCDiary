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
 const operatorName=r=>r.train?.operator?.name||r.train?.operator?.code||'Operator not supplied';
 function updateOperatorFilter(rows){
  const select=$('stationDeparturesOperator'),previous=select.value||'ALL';
  const ops=[...new Map((Array.isArray(rows)?rows:[]).map(r=>[r.train?.operator?.code||operatorName(r),{value:r.train?.operator?.code||operatorName(r),label:operatorName(r)}])).values()].sort((a,b)=>a.label.localeCompare(b.label));
  select.innerHTML='<option value="ALL">All operators</option>'+ops.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
  select.disabled=!ops.length;
  select.value=ops.some(o=>o.value===previous)?previous:'ALL';
 }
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
 let stationSearchSeq=0;
 const normalStationName=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(station|railway station)\b/g,'').replace(/[^a-z0-9]/g,'').trim();
 const fetchStationMatches=async q=>{
  const query=String(q||'').trim();
  const crsMatch=query.match(/\b([A-Za-z]{3})\b/);
  const directCrs=query.match(/^\s*([A-Za-z]{3})\s*$/);
  if(directCrs)return [{name:directCrs[1].toUpperCase(),crs:directCrs[1].toUpperCase(),type:'station'}];
  const terms=[query];
  if(crsMatch&&query.length>3)terms.push(crsMatch[1]);
  const collected=[];
  for(const term of terms){
   const res=await fetch(`${API}/stations?q=${encodeURIComponent(term)}`,{cache:'no-store',headers:{Accept:'application/json'}});
   const body=await res.json();
   if(!res.ok)throw new Error(body.error?.message||'Station lookup failed.');
   const matches=Array.isArray(body.data)?body.data:(body.data?.matches||body.data?.stations||body.data?.results||body.matches||body.stations||body.results||[]);
   if(Array.isArray(matches))collected.push(...matches);
  }
  const unique=new Map();
  collected.filter(x=>x&&(!x.type||x.type==='station')&&/^[A-Z]{3}$/i.test(String(x.crs||x.code||''))).forEach(x=>{
   const crs=String(x.crs||x.code).toUpperCase(),name=String(x.name||x.station_name||'').trim();
   if(name)unique.set(crs,{...x,name,crs,type:'station'});
  });
  const all=[...unique.values()],needle=normalStationName(query.replace(/\b[A-Za-z]{3}\b/g,''));
  const ranked=all.sort((a,b)=>{
   const an=normalStationName(a.name),bn=normalStationName(b.name);
   const score=x=>x===needle?0:x.startsWith(needle)?1:x.includes(needle)?2:3;
   return score(an)-score(bn)||a.name.localeCompare(b.name);
  });
  return ranked;
 };
 const showStationMatches=(matches)=>{
  const box=$('stationDeparturesStationMatches');
  stationMatches=matches;
  box.innerHTML=stationMatches.length?stationMatches.slice(0,8).map((s,i)=>`<button type="button" class="station-departures-match" data-match-index="${i}"><b>${esc(s.name)}</b><span>${esc(s.crs)}</span></button>`).join(''):'<p class="muted">No station matches found. Try the full station name or its three-letter CRS code.</p>';
  box.hidden=false;
  box.querySelectorAll('[data-match-index]').forEach(b=>b.addEventListener('click',()=>{const s=stationMatches[Number(b.dataset.matchIndex)];if(!s)return;selectedStation=s;$('stationDeparturesCrs').value=s.crs;box.hidden=true;load(s.crs,s.name)}));
 };
 const searchStations=async q=>{
  const box=$('stationDeparturesStationMatches');q=String(q||'').trim();
  const seq=++stationSearchSeq;
  if(q.length<2){box.hidden=true;return}
  try{
   const matches=await fetchStationMatches(q);
   if(seq!==stationSearchSeq)return;
   showStationMatches(matches);
  }catch(e){if(seq!==stationSearchSeq)return;box.innerHTML=`<p class="muted">${esc(e.message||'Station lookup failed.')}</p>`;box.hidden=false}
 };
 const load=async(raw,displayName='')=>{
  const entered=String(raw||'').trim(),query=extractCrs(entered).toUpperCase();
  if(!/^[A-Z]{3}$/.test(query)){say('Choose a station from the lookup results, or enter its three-letter CRS code.','error');return}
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
 const refreshButton=$('stationDeparturesRefresh');
 if(refreshButton)refreshButton.addEventListener('click',()=>{
  const query=lastQuery||extractCrs($('stationDeparturesCrs').value).toUpperCase();
  if(/^[A-Z]{3}$/.test(query))load(query,selectedStation?.name||query);
  else say('Enter a station name or CRS code, then choose a station match.','error');
 });
 const clearButton=$('stationDeparturesClear');
 if(clearButton)clearButton.addEventListener('click',()=>{
  clearTimeout(searchTimer);stationSearchSeq++;detailSeq++;
  $('stationDeparturesCrs').value='';$('stationDeparturesStationMatches').hidden=true;
  $('stationDeparturesStationMatches').innerHTML='';
  $('stationDeparturesStation').textContent='Enter a CRS code to begin';
  $('stationDeparturesResults').innerHTML='<p class="muted station-departures-empty">Ready to search.</p>';
  $('stationDeparturesUpdated').textContent='';
  $('stationDeparturesOperator').innerHTML='<option value="ALL">All operators</option>';
  $('stationDeparturesOperator').value='ALL';$('stationDeparturesOperator').disabled=true;
  lastStation='';lastQuery='';lastRows=[];selectedStation=null;busy=false;
  say('Ready to search.');
 });
 const quickOpen=$('quickStationDepartures');
 if(quickOpen)quickOpen.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();$('stationDeparturesCrs').focus()});
 $('stationDeparturesCrs').addEventListener('input',e=>{
  clearTimeout(searchTimer);const q=e.target.value;
  selectedStation=null;lastQuery='';
  searchTimer=setTimeout(()=>{
   const entered=String(q||'').trim();
   const direct=entered.match(/^([A-Za-z]{3})$/)||entered.match(/\(([A-Za-z]{3})\)\s*$/);
   if(direct){const code=direct[1].toUpperCase();load(code,code);return}
   searchStations(entered);
  },280);
 });
 $('stationDeparturesOperator').addEventListener('change',render);
 $('stationDeparturesClose')?.addEventListener('click',()=>{if(dialog.open)dialog.close()});
 dialog.addEventListener('cancel',()=>{clearTimeout(searchTimer);stationSearchSeq++});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();