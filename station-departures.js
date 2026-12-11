(()=>{
 'use strict';
 const $=id=>document.getElementById(id),dialog=$('stationDeparturesDialog');
 if(!dialog)return;
 const API='https://api.traini.ac';let lastCrs='',busy=false;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clock=v=>v?String(v).slice(11,16):'—';
 const platform=p=>p?.type==='known'?p.number:(p?.type==='withheld'?'Withheld':'—');
 const status=d=>{
  if(d?.estimate?.type==='cancelled')return{text:'CANCELLED',cls:'cancelled'};
  const n=Number.isFinite(d?.delay_minutes)?d.delay_minutes:null;
  if(n===null)return d?.estimate?.type==='delayed_no_estimate'?{text:'Delayed · no estimate',cls:'late'}:d?.estimate?.type==='actual'?{text:'Departed',cls:'on-time'}:{text:'No live estimate',cls:'unknown'};
  if(n<0)return{text:`${Math.abs(n)} min early`,cls:'on-time'};
  if(n<=10)return{text:n===0?'On time':`${n} min late`,cls:'on-time'};
  if(n<20)return{text:`${n} min late`,cls:'slightly-late'};
  if(n<30)return{text:`${n} min late`,cls:'late'};
  return{text:`<span class="station-severe-warning" aria-label="Warning">⚠️</span> Severely late · ${n} min`,cls:'severely-late'};
 };
 const say=(m,k='')=>{$('stationDeparturesStatus').textContent=m;$('stationDeparturesStatus').className=`station-departures-status ${k}`.trim()};
 const render=rows=>{
  const target=$('stationDeparturesResults');
  const list=rows.filter(x=>x.advertised!==false);
  if(!list.length){target.innerHTML='<p class="muted station-departures-empty">No departures are currently returned for this station.</p>';return}
  target.innerHTML=list.map(r=>{
   const st=status(r.departs),op=r.train?.operator?.name||r.train?.operator?.code||'Operator not supplied';
   const hc=r.train?.headcode||'Headcode unavailable',origin=r.origin?.name||'—',dest=r.destination?.name||'Destination not supplied';
   const dep=clock(r.departs?.scheduled),exp=r.departs?.estimate?.at?clock(r.departs.estimate.at):'';
   const extra=[r.service_class&&r.service_class!=='passenger'?r.service_class.replaceAll('_',' '):'',r.coaches?`${r.coaches} coaches`:'' ].filter(Boolean).join(' · ');
   const via=Array.isArray(r.via)&&r.via.length?r.via.map(x=>x.name).filter(Boolean).join(', '):'';
   return `<article class="station-departure-card status-${st.cls}">
    <div class="station-departure-top"><strong class="station-departure-time">${esc(dep)}</strong><span class="station-departure-platform">Platform <b>${esc(platform(r.platform))}</b></span></div>
    <div class="station-departure-destination">${esc(dest)}</div>
    <div class="station-departure-statusline"><span class="station-departure-badge">${st.cls==='severely-late'?'<span class="station-severe-warning" aria-label="Warning">⚠️</span> ':''}${esc(st.text.replace('⚠️','').trim())}</span>${exp&&exp!==dep?`<span>Expected ${esc(exp)}</span>`:''}</div>
    <div class="station-departure-details"><span><b>${esc(hc)}</b></span><span>${esc(op)}</span><span>${esc(origin)} → ${esc(dest)}</span>${extra?`<span>${esc(extra)}</span>`:''}${via?`<span>Via ${esc(via)}</span>`:''}</div>
    ${r.delay_reason?`<div class="station-departure-reason">Reason: ${esc(r.delay_reason)}</div>`:''}
   </article>`;
  }).join('');
 };
 const load=async raw=>{
  const crs=String(raw||'').trim().toUpperCase();
  if(!/^[A-Z]{3}$/.test(crs)){say('Enter a valid three-letter CRS code, for example NCL.','error');$('stationDeparturesCrs').focus();return}
  if(busy)return;busy=true;lastCrs=crs;$('stationDeparturesCrs').value=crs;
  $('stationDeparturesSearch').disabled=$('stationDeparturesRefresh').disabled=true;
  $('stationDeparturesResults').innerHTML='';$('stationDeparturesStation').textContent=`Departures · ${crs}`;$('stationDeparturesUpdated').textContent='';
  say(`Loading live departures for ${crs}…`);
  try{
   const res=await fetch(`${API}/v1/departures/${encodeURIComponent(crs)}?limit=30`,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',headers:{Accept:'application/json'}});
   const body=await res.json().catch(()=>({}));
   if(!res.ok||body.type!=='ok')throw new Error(body.error?.message||`Departure service returned ${res.status}`);
   const station=body.request?.station?.resolution;
   $('stationDeparturesStation').textContent=station?.name?`${station.name} (${station.crs||crs})`:`Departures · ${crs}`;
   render(Array.isArray(body.data)?body.data:[]);
   const updated=body.generated_at?new Date(body.generated_at):new Date();
   $('stationDeparturesUpdated').textContent=`Updated ${updated.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}`;
   if(body.live_data?.type==='impaired')say('Departures loaded, but one or more live feeds are impaired. Expected times or platforms may be out of date.','warning');
   else if(body.live_data?.type==='unknown')say('Departures loaded. Live feed health could not be confirmed.','warning');
   else say(`${(body.data||[]).length} departures returned. Refresh for the latest information.`,'success');
  }catch(e){$('stationDeparturesResults').innerHTML='';say(e.message||'Unable to load departures. Check your connection and CRS code.','error')}
  finally{busy=false;$('stationDeparturesSearch').disabled=$('stationDeparturesRefresh').disabled=false}
 };
 $('stationDeparturesForm').addEventListener('submit',e=>{e.preventDefault();load($('stationDeparturesCrs').value)});
 $('stationDeparturesRefresh').addEventListener('click',()=>load(lastCrs||$('stationDeparturesCrs').value));
 $('stationDeparturesCrs').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3)});
 $('stationDeparturesClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();