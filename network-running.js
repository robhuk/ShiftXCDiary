(()=>{
'use strict';
const $=id=>document.getElementById(id);
const page=$('networkRunningPage');
if(!page)return;
const API='https://api.traini.ac/v1';
const STORE='uk.co.crosscountry.shiftapp.shiftdata.v1';
const OP_NAMES={XC:'CrossCountry',LNER:'LNER',GR:'LNER',TP:'TransPennine Express',NT:'Northern',EM:'East Midlands Railway',GW:'Great Western Railway',SW:'South Western Railway',AW:'Transport for Wales',VT:'Avanti West Coast',SR:'ScotRail',SE:'Southeastern'};
let refreshTimer=null,refreshBusy=false,lastDelayRows=[],lastCancellationRows=[],lastSummary=null,lastStatus=null;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const place=p=>p?.name||p?.crs||'Not available';
const time=v=>{if(!v)return '—';const s=String(v);return s.length>=16?s.slice(11,16):s};
const delayText=n=>n===null||n===undefined?'Delay not supplied':Number(n)>0?`${n} min late`:Number(n)<0?`${Math.abs(n)} min early`:'On time';
const selectedOperator=()=>($('networkOperatorFilter')?.value||'XC').toUpperCase();
const operatorCode=item=>String(item?.train?.operator?.code||'').toUpperCase();
const operatorAllowed=item=>selectedOperator()==='ALL'||operatorCode(item)===selectedOperator();
const api=async(path)=>{
 const res=await fetch(`${API}${path}`,{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',headers:{'Accept':'application/json'}});
 let body={};try{body=await res.json()}catch{}
 if(!res.ok||body?.type==='error')throw new Error(body?.error?.message||`Traini returned ${res.status}`);
 if(body?.type&&body.type!=='ok')throw new Error(body?.error?.message||`Traini returned ${body.type}`);
 return body;
};
const workedHeadcodes=()=>{
 try{
  const state=JSON.parse(localStorage.getItem(STORE)||'{}');
  const rows=Array.isArray(state.trains)?state.trains:[];
  return [...new Set(rows.map(t=>String(t?.headcode||'').trim().toUpperCase()).filter(h=>/^[0-9][A-Z][0-9]{2}$/.test(h)))];
 }catch{return []}
};
const statusBadge=(delay,cancelled=false)=>{
 if(cancelled)return ['Cancelled','cancelled'];
 if(delay===null||delay===undefined||delay==='')return ['Status unavailable',''];
 const n=Number(delay);
 if(n>=10)return [`${n} min late`,'late'];
 if(n>0)return [`${n} min late`,'late'];
 if(n<0)return [`${Math.abs(n)} min early`,'good'];
 return ['On time','good'];
};
const renderService=(item,kind)=>{
 const t=item.train||{},hc=t.headcode||'—',op=t.operator?.name||OP_NAMES[operatorCode(item)]||operatorCode(item)||'Operator unavailable';
 const origin=place(item.origin),dest=place(item.destination);
 let delay=item.delay_minutes??item.progress?.last_report?.delay_minutes??null;
 let cancelled=kind==='cancelled'||item.progress?.type==='cancelled';
 let location=place(item.last_seen?.location||item.progress?.last_report?.location);
 let reportAt=item.last_seen?.at||item.progress?.last_report?.at||'';
 let reason=kind==='cancelled'?(item.reason?.description||item.progress?.reason||'Reason not supplied'):(item.delay_reason||item.progress?.last_report?.delay_reason||'');
 let [badge,cls]=statusBadge(delay,cancelled);
 let detailId=t.id||'';
 let why=reason?`<div class="network-service-reason">${kind==='cancelled'?'Reason':'Delay reason'}: ${esc(reason)}</div>`:'';
 let loc=location&&location!=='Not available'?` · Last reported: ${esc(location)}`:'';
 let when=reportAt?` · Reported ${esc(new Date(reportAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}`:'';
 let cancelAt=item.cancelled?.at?` · Ends/cancelled at ${esc(place(item.cancelled.at))}`:'';
 return `<article class="network-service-card ${cancelled?'is-cancelled':Number(delay)>=10?'is-alert':'is-ok'}">
  <div class="network-service-head"><span class="network-service-code">${esc(hc)}</span><span class="network-service-status ${cls}">${esc(badge)}</span></div>
  <div class="network-service-route">${esc(origin)} → ${esc(dest)}</div>
  <div class="network-service-details">${esc(op)}${loc}${when}${cancelAt}</div>${why}
  <div class="network-service-actions"><button type="button" class="secondary" data-network-detail="${esc(detailId)}" data-network-headcode="${esc(hc)}" data-network-operator="${esc(operatorCode(item))}">Full train details</button></div>
 </article>`;
};
const renderDelays=()=>{
 const rows=lastDelayRows.filter(operatorAllowed);
 $('networkDelayResults').innerHTML=rows.length?rows.map(x=>renderService(x,'delay')).join(''):'<span class="muted">No services matching this operator are currently reported 10 minutes or more late.</span>';
};
const renderCancellations=()=>{
 const rows=lastCancellationRows.filter(operatorAllowed);
 $('networkCancellationResults').innerHTML=rows.length?rows.map(x=>renderService(x,'cancelled')).join(''):'<span class="muted">No cancellations matching this operator were returned.</span>';
};
const renderStats=()=>{
 if(!lastSummary)return;
 const filter=selectedOperator();
 // The headline figures are network-wide. Do not imply that the API summary is operator-specific.
 $('networkStatRunning').textContent=lastSummary.running_now?.count??'—';
 $('networkStatCancelled').textContent=lastSummary.cancelled?.total??'—';
 $('networkStatPunctuality').textContent=Number.isFinite(Number(lastSummary.punctuality?.on_time_percent))?`${Number(lastSummary.punctuality.on_time_percent).toFixed(1)}%`:'—';
 $('networkStatDelayed').textContent=lastDelayRows.filter(operatorAllowed).length;
 const statLabels=$('networkRunningStats')?.querySelectorAll('span');
 if(statLabels?.length)statLabels[0].textContent=filter==='XC'?'GB running now':'GB running now';
 if(statLabels?.length)statLabels[2].textContent=filter==='XC'?'GB cancellations':'GB cancellations';
 if(statLabels?.length)statLabels[3].textContent='GB on time today';
};
const renderFeedHealth=()=>{
 const el=$('networkFeedHealth');if(!el||!lastStatus)return;
 const feeds=lastStatus.feeds||{};
 const labels={trust:'TRUST',td:'Train describer',darwin:'Darwin',vstp:'VSTP'};
 const bad=Object.entries(feeds).filter(([,f])=>!['arriving','quiet'].includes(f?.condition));
 const text=Object.entries(feeds).map(([k,f])=>`${labels[k]||k}: ${f?.condition||'unknown'}`).join(' · ');
 el.className='network-feed-health '+(bad.length?'is-warning':'is-good');
 el.textContent=`Feed health: ${lastStatus.health||'unknown'} · ${text||'Feed status unavailable'}.`;
};
const refresh=async(manual=false)=>{
 if(refreshBusy)return;refreshBusy=true;renderWorked();
 $('networkRunningRefresh').disabled=true;
 if(manual)$('networkRunningStatus').textContent='Refreshing live network information…';
 const tasks=await Promise.allSettled([
  api('/v1/summary'),api('/v1/status'),
  api('/v1/delays?min_minutes=10&limit=100&passenger_only=true'),
  api('/v1/cancellations?limit=100&passenger_only=true')
 ]);
 const names=['summary','status','delays','cancellations'];let errors=[];
 tasks.forEach((result,i)=>{
  if(result.status==='rejected'){errors.push(`${names[i]}: ${result.reason?.message||'unavailable'}`);return}
  const body=result.value;
  if(i===0)lastSummary=body.data||body;
  if(i===1)lastStatus=body.data||body;
  if(i===2)lastDelayRows=Array.isArray(body.data)?body.data:[];
  if(i===3)lastCancellationRows=Array.isArray(body.data)?body.data:[];
 });
 renderStats();renderFeedHealth();renderDelays();renderCancellations();
 const now=new Date();
 $('networkRunningUpdated').textContent=`Updated ${now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}`;
 $('networkRunningSummary').textContent=`${lastDelayRows.filter(operatorAllowed).length} delayed · ${lastCancellationRows.filter(operatorAllowed).length} cancelled`;
 const relevantDelayed=lastDelayRows.filter(operatorAllowed);
 const relevantCancelled=lastCancellationRows.filter(operatorAllowed);
 const alerts=relevantDelayed.filter(x=>Number(x.delay_minutes)>=15).length+relevantCancelled.length;
 $('networkRunningStatus').textContent=errors.length?`Some live feeds could not be checked: ${errors.join(' · ')}`:alerts?`${alerts} potential disruption alert(s) for ${selectedOperator()==='XC'?'CrossCountry':'selected operator'}.`:'Live data refreshed. No significant disruption flagged in the returned results.';
 $('networkRunningRefresh').disabled=false;refreshBusy=false;
};
const renderWorked=()=>{
 const codes=workedHeadcodes(),wrap=$('networkWorkedTrains');
 if(!codes.length){wrap.innerHTML='<span class="muted">No worked trains entered on the current shift.</span>';return}
 wrap.innerHTML=codes.map(h=>`<button type="button" data-network-worked="${esc(h)}">${esc(h)}</button>`).join('');
};
const showRuns=(runs,code)=>{
 const box=$('networkHeadcodeResults');
 if(!runs.length){box.innerHTML=`<span class="muted">No service found for ${esc(code)}.</span>`;return}
 box.innerHTML=(runs.length>1?'<p class="muted"><strong>Multiple services share this headcode.</strong> Select the correct service using its operator, origin, destination, date and last reported location.</p>':'')+runs.map((run,i)=>{
  const t=run.train||{},p=run.progress||{},r=p.last_report||{},d=r.delay_minutes, cancelled=p.type==='cancelled';
  const [badge,cls]=statusBadge(d,cancelled);
  const status=p.type==='not_started'?'Not started':p.type==='finished'?'Finished':p.type==='unknown'?'Status unknown':badge;
  const reason=p.reason||r.delay_reason||r.reason||'';
  return `<article class="network-service-card ${cancelled?'is-cancelled':Number(d)>=10?'is-alert':'is-ok'}">
   <div class="network-service-head"><span class="network-service-code">${esc(t.headcode||code)}</span><span class="network-service-status ${cls}">${esc(status)}</span></div>
   <div class="network-service-route">${esc(place(run.origin))} → ${esc(place(run.destination))}</div>
   <div class="network-service-details">${esc(t.operator?.name||OP_NAMES[t.operator?.code]||t.operator?.code||'Operator unavailable')} · Run date ${esc(run.run_date||'Not supplied')} · ${esc(place(r.location))}${r.at?' · Reported '+esc(new Date(r.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})):''}</div>
   <div class="network-service-details">Booked departure: ${esc(time(p.departs||run.departs))} · Booked arrival: ${esc(time(p.arrives||run.arrives))}${d!==null&&d!==undefined?' · '+esc(delayText(d)):''}</div>
   ${reason?`<div class="network-service-reason">Reason: ${esc(reason)}</div>`:''}
   <div class="network-service-actions"><button type="button" class="secondary" data-network-expand="${i}">Calling points &amp; full information</button></div>
   <div class="network-service-details" data-network-run-extra="${i}" hidden>${renderCallingPoints(run)}</div>
  </article>`;
 }).join('');
 box.dataset.runPayload=JSON.stringify(runs);
};
const renderCallingPoints=run=>{
 const points=Array.isArray(run.calling_points)?run.calling_points:[];
 if(!points.length)return 'Calling points were not supplied in this response.';
 return '<strong>Calling points</strong><ol>'+points.map(p=>`<li>${esc(place(p.station||p.location||p))}${p.time?.scheduled?' · '+esc(time(p.time.scheduled)):''}${p.time?.estimate?.at?' · Expected '+esc(time(p.time.estimate.at)):''}${p.time?.delay_minutes!==null&&p.time?.delay_minutes!==undefined?' · '+esc(delayText(p.time.delay_minutes)):''}</li>`).join('')+'</ol>';
};
const search=async(code)=>{
 const box=$('networkHeadcodeResults');
 if(!/^[0-9][A-Z][0-9]{2}$/.test(code)){box.textContent='Enter a valid four-character headcode, for example 1V50.';return}
 box.textContent=`Searching Traini for ${code}…`;
 try{
  const q=new URLSearchParams({headcode:code});
  if(selectedOperator()!=='ALL')q.set('operator',selectedOperator());
  const body=await api(`/v1/train?${q}`);
  const runs=(Array.isArray(body.data)?body.data:[]).filter(run=>String(run.train?.headcode||'').toUpperCase()===code);
  showRuns(runs,code);
 }catch(err){box.innerHTML=`<span class="muted">${esc(err.message||'Could not retrieve this service.')}</span>`}
};
$('networkHeadcodeInput').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4)});
$('networkHeadcodeForm').addEventListener('submit',e=>{e.preventDefault();search($('networkHeadcodeInput').value.trim().toUpperCase())});
$('networkWorkedTrains').addEventListener('click',e=>{const b=e.target.closest('[data-network-worked]');if(!b)return;$('networkHeadcodeInput').value=b.dataset.networkWorked;search(b.dataset.networkWorked)});
$('networkHeadcodeResults').addEventListener('click',e=>{
 const more=e.target.closest('[data-network-expand]');
 if(more){const n=more.dataset.networkExpand;const el=document.querySelector(`[data-network-run-extra="${n}"]`);if(el)el.hidden=!el.hidden;return}
});
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-network-detail]');if(!btn)return;
 const id=btn.dataset.networkDetail,hc=btn.dataset.networkHeadcode,op=btn.dataset.networkOperator;
 const box=$('networkHeadcodeResults');box.textContent=`Loading full details for ${hc}…`;
 try{
  const q=new URLSearchParams(id?{train_id:id}:{headcode:hc,operator:op||selectedOperator()});
  const body=await api(`/v1/train?${q}`);
  const runs=Array.isArray(body.data)?body.data:[];
  if(runs.length>1){showRuns(runs,hc);return}
  showRuns(runs,hc);
 }catch(err){box.textContent=err.message||'Could not retrieve full train details.'}
});
$('networkDelayResults').addEventListener('click',()=>{});
$('networkCancellationResults').addEventListener('click',()=>{});
$('networkOperatorFilter').addEventListener('change',()=>{renderStats();renderDelays();renderCancellations();$('networkRunningSummary').textContent=`${lastDelayRows.filter(operatorAllowed).length} delayed · ${lastCancellationRows.filter(operatorAllowed).length} cancelled`});
$('networkRunningRefresh').addEventListener('click',()=>refresh(true));
const startMonitoring=()=>{
 if(refreshTimer)clearInterval(refreshTimer);
 refresh(true);
 refreshTimer=setInterval(()=>{if(page.open&&document.visibilityState==='visible')refresh(false)},60000);
};
const stopMonitoring=()=>{if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null}};
page.addEventListener('toggle',()=>{if(page.open){renderWorked();startMonitoring()}else stopMonitoring()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&page.open)refresh(false)});
window.addEventListener('storage',e=>{if(e.key===STORE&&page.open)renderWorked()});
renderWorked();
})();
