(()=>{
'use strict';
const $=id=>document.getElementById(id);
const page=$('networkRunningPage');
if(!page)return;
const API='https://api.traini.ac';
const STORE='uk.co.crosscountry.shiftapp.shiftdata.v1';
const OP_NAMES={XC:'CrossCountry',LNER:'LNER',GR:'LNER',TP:'TransPennine Express',NT:'Northern',EM:'East Midlands Railway',GW:'Great Western Railway',SW:'South Western Railway',AW:'Transport for Wales',VT:'Avanti West Coast',SR:'ScotRail',SE:'Southeastern'};
let refreshTimer=null,refreshBusy=false,lastDelayRows=[],lastCancellationRows=[],lastStatus=null,lastWorkedRuns=[];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const place=p=>p?.name||p?.crs||'Not available';
const time=v=>{if(!v)return '—';const s=String(v);return s.length>=16?s.slice(11,16):s};
const delayText=n=>n===null||n===undefined?'Delay not supplied':Number(n)>0?`${n} min late`:Number(n)<0?`${Math.abs(n)} min early`:'On time';
const SOUND_KEY='xcNetworkSoundEnabled';
const SLIGHT_SOUND_KEY='xcNetworkSlightSound';
const MEDIUM_SOUND_KEY='xcNetworkMediumSound';
const SEVERE_SOUND_KEY='xcNetworkSevereSound';
let audioContext=null,audioUnlocked=false;
const soundEnabled=()=>{try{return localStorage.getItem(SOUND_KEY)!=='0'}catch{return true}};
const soundChoice=severity=>{
 const key=severity==='severe'?SEVERE_SOUND_KEY:severity==='medium'?MEDIUM_SOUND_KEY:SLIGHT_SOUND_KEY;
 const fallback=severity==='severe'?'major-long-alert':severity==='medium'?'medium-pulse-pair':'chime';
 try{return localStorage.getItem(key)||fallback}catch{return fallback}
};
const SOUND_PRESETS={
 chime:{type:'sine',tones:[784,988],spacing:.16,duration:.24,gain:.12},
 beep:{type:'square',tones:[660],spacing:.18,duration:.14,gain:.09},
 bell:{type:'sine',tones:[880,1175,1568],spacing:.08,duration:.34,gain:.13},
 double:{type:'triangle',tones:[740,740],spacing:.22,duration:.16,gain:.11},
 siren:{type:'sawtooth',tones:[880,587,880,587],spacing:.18,duration:.16,gain:.10},
 'pa-dingdong':{type:'sine',tones:[880,659],spacing:.34,duration:.52,gain:.14},
 'pa-tritone':{type:'sine',tones:[659,784,988],spacing:.22,duration:.42,gain:.14},
 'pa-platform':{type:'sine',tones:[784,659,523,659],spacing:.20,duration:.32,gain:.13},
 'pa-soft-two':{type:'sine',tones:[698,880],spacing:.30,duration:.46,gain:.12},
 'pa-rising-three':{type:'sine',tones:[523,659,784],spacing:.25,duration:.40,gain:.12},
 'pa-four-note':{type:'triangle',tones:[659,784,988,784],spacing:.18,duration:.30,gain:.12},
 'platform-double':{type:'sine',tones:[988,740,988,740],spacing:.24,duration:.24,gain:.12},
 'departure-chime':{type:'sine',tones:[587,784,988,1175],spacing:.16,duration:.28,gain:.11},
 'attention-pulse':{type:'square',tones:[740,740,988],spacing:.14,duration:.18,gain:.075},
 'warning-pulse':{type:'triangle',tones:[880,660,880,660,880],spacing:.13,duration:.17,gain:.10},
 'urgent-dual-siren':{type:'sawtooth',tones:[1046,523,1046,523,1175,587,1175,587],spacing:.12,duration:.20,gain:.11},
 'urgent-triple-alarm':{type:'square',tones:[988,784,988,784,1175,880,1175,880,1318],spacing:.095,duration:.16,gain:.085},
 'descending-alert':{type:'sawtooth',tones:[1175,988,784,659],spacing:.20,duration:.24,gain:.085},
 'soft-warning-bell':{type:'sine',tones:[1046,880,1046],spacing:.28,duration:.34,gain:.11},
 'rising-attention':{type:'triangle',tones:[440,554,659,880],spacing:.19,duration:.29,gain:.12},
 'three-pulse-alert':{type:'square',tones:[784,784,784],spacing:.22,duration:.15,gain:.075},
 'urgent-alternating':{type:'sawtooth',tones:[1175,698,1175,698,1318,784,1318,784],spacing:.11,duration:.18,gain:.10},
 'urgent-fast-tritone':{type:'square',tones:[784,988,1175,784,988,1175,880,1046,1318],spacing:.085,duration:.14,gain:.085},
 'warm-station-bell':{type:'sine',tones:[784,988,1175,988],spacing:.27,duration:.38,gain:.12},
 'urgent-rising-klaxon':{type:'sawtooth',tones:[523,659,784,988,1175,988,1175],spacing:.105,duration:.19,gain:.095},
 'minor-soft-double':{type:'sine',tones:[659,784],spacing:.30,duration:.30,gain:.10},
 'minor-gentle-triple':{type:'triangle',tones:[587,698,784],spacing:.24,duration:.27,gain:.10},
 'minor-single-bell':{type:'sine',tones:[988],spacing:.20,duration:.48,gain:.12},
 'medium-pulse-pair':{type:'triangle',tones:[784,659,784,659],spacing:.20,duration:.22,gain:.105},
 'medium-rising-warning':{type:'sawtooth',tones:[587,740,880,740],spacing:.17,duration:.22,gain:.075},
 'medium-triple-chime':{type:'sine',tones:[784,988,784,988],spacing:.19,duration:.25,gain:.11},
 'major-warning-sequence':{type:'sawtooth',tones:[988,784,988,784,1175,880],spacing:.17,duration:.28,gain:.09},
 'major-double-klaxon':{type:'square',tones:[1046,659,1046,659,1318,784],spacing:.15,duration:.25,gain:.085},
 'major-triple-siren':{type:'sawtooth',tones:[1175,784,1175,784,1318,880,1397,988],spacing:.14,duration:.25,gain:.09},
 'major-long-alert':{type:'sawtooth',tones:[784,988,1175,988,784,988,1175,1318,1175,988,1318,1568],spacing:.24,duration:.42,gain:.095}
};
const playAlertSound=(severity,preview=false)=>{
 if(!preview&&(!soundEnabled()||!audioUnlocked))return;
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  audioContext=audioContext||new Ctx();
  if(audioContext.state==='suspended')audioContext.resume();
  const preset=SOUND_PRESETS[soundChoice(severity)]||SOUND_PRESETS[severity==='severe'?'siren':'chime'];
  const now=audioContext.currentTime;
  preset.tones.forEach((frequency,index)=>{
   const start=now+index*preset.spacing,osc=audioContext.createOscillator(),gain=audioContext.createGain();
   osc.type=preset.type;osc.frequency.setValueAtTime(frequency,start);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(preset.gain,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+preset.duration);
   osc.connect(gain);gain.connect(audioContext.destination);osc.start(start);osc.stop(start+preset.duration+.01);
  });
 }catch{}
};
const unlockAlertAudio=()=>{
 if(audioUnlocked)return;audioUnlocked=true;
 try{const Ctx=window.AudioContext||window.webkitAudioContext;if(Ctx){audioContext=audioContext||new Ctx();if(audioContext.state==='suspended')audioContext.resume()}}catch{}
};
document.addEventListener('pointerdown',unlockAlertAudio,{once:true,capture:true});
document.addEventListener('keydown',unlockAlertAudio,{once:true,capture:true});
const soundEnabledSetting=$('settingsSoundEnabled');
const slightSoundSetting=$('settingsSlightSound');
const mediumSoundSetting=$('settingsMediumSound');
const severeSoundSetting=$('settingsSevereSound');
const soundStatus=$('soundSettingsStatus');
if(soundEnabledSetting){
 soundEnabledSetting.checked=soundEnabled();
 soundEnabledSetting.addEventListener('change',()=>{try{localStorage.setItem(SOUND_KEY,soundEnabledSetting.checked?'1':'0')}catch{};if(soundEnabledSetting.checked)unlockAlertAudio();if(soundStatus)soundStatus.textContent=soundEnabledSetting.checked?'Sound alerts are enabled.':'Sound alerts are switched off.'});
}
if(slightSoundSetting){try{slightSoundSetting.value=localStorage.getItem(SLIGHT_SOUND_KEY)||'chime'}catch{};slightSoundSetting.addEventListener('change',()=>{try{localStorage.setItem(SLIGHT_SOUND_KEY,slightSoundSetting.value)}catch{};if(soundStatus)soundStatus.textContent='Slight disruption sound saved.'})}
if(mediumSoundSetting){try{mediumSoundSetting.value=localStorage.getItem(MEDIUM_SOUND_KEY)||'medium-pulse-pair'}catch{};mediumSoundSetting.addEventListener('change',()=>{try{localStorage.setItem(MEDIUM_SOUND_KEY,mediumSoundSetting.value)}catch{};if(soundStatus)soundStatus.textContent='Medium disruption sound saved.'})}
if(severeSoundSetting){try{severeSoundSetting.value=localStorage.getItem(SEVERE_SOUND_KEY)||'major-long-alert'}catch{};severeSoundSetting.addEventListener('change',()=>{try{localStorage.setItem(SEVERE_SOUND_KEY,severeSoundSetting.value)}catch{};if(soundStatus)soundStatus.textContent='Major disruption sound saved.'})}
$('previewSlightSound')?.addEventListener('click',()=>{unlockAlertAudio();playAlertSound('slight',true)});
$('previewMediumSound')?.addEventListener('click',()=>{unlockAlertAudio();playAlertSound('medium',true)});
$('previewSevereSound')?.addEventListener('click',()=>{unlockAlertAudio();playAlertSound('severe',true)});

const selectedOperator=()=>($('networkOperatorFilter')?.value||'XC').toUpperCase();
const operatorCode=item=>String(item?.train?.operator?.code||'').toUpperCase();
const operatorAllowed=item=>selectedOperator()==='ALL'||operatorCode(item)===selectedOperator();
const areaSelected=()=>($('networkAreaFilter')?.value||'ALL');
const areaForText=value=>{
 const s=String(value||'').toLowerCase();
 const groups={
  NE:/newcastle|gateshead|durham|darlington|berwick|morpeth|hexham|sunderland|tyne|northumberland|chester-le-street|hartlepool|middlesbrough|stockton|bishop auckland/,
  NW:/manchester|liverpool|preston|blackpool|warrington|chester|crewe|macclesfield|stockport|bolton|wigan|lancaster|carlisle|kendal|cumbria|barrow/,
  YH:/york|leeds|sheffield|doncaster|wakefield|huddersfield|bradford|halifax|harrogate|scarborough|hull|selby|dewsbury|barnsley/,
  SC:/scotland|edinburgh|glasgow|aberdeen|dundee|inverness|perth|stirling|ayr|motherwell|falkirk|kilmarnock/,
  MID:/birmingham|coventry|wolverhampton|worcester|hereford|nottingham|derby|leicester|lincoln|stoke|stafford|tamworth|kettering|northampton|rutland/,
  WA:/wales|cardiff|newport|swansea|wrexham|holyhead|chester|bangor|aberystwyth/,
  SW:/bristol|bath|exeter|plymouth|cornwall|truro|penzance|taunton|yeovil|swindon|gloucester|cheltenham|bournemouth|weymouth|southampton/,
  SE:/brighton|portsmouth|guildford|reading|oxford|canterbury|dover|ashford|folkestone|hastings|chichester|worthing|winchester|kent|surrey|sussex/,
  LON:/london|euston|kings cross|king's cross|st pancras|paddington|waterloo|victoria|liverpool street|marylebone|farringdon|clapham/,
  EA:/norwich|ipswich|cambridge|ely|colchester|chelmsford|peterborough|lowestoft|great yarmouth|essex|suffolk|norfolk/
 };
 for(const [k,rex] of Object.entries(groups))if(rex.test(s))return k;
 return '';
};
const itemArea=item=>{
 const t=item.train||{},p=item.progress||{},r=p.last_report||{};
 const text=[place(item.origin),place(item.destination),place(item.last_seen?.location),place(r.location)].join(' ');
 return areaForText(text);
};
const areaAllowed=item=>areaSelected()==='ALL'||itemArea(item)===areaSelected();
const filteredRows=rows=>rows.filter(x=>operatorAllowed(x)&&areaAllowed(x));
const areaName=code=>({NE:'North East',NW:'North West',YH:'Yorkshire & Humber',SC:'Scotland',MID:'Midlands',WA:'Wales',SW:'South West',SE:'South East',LON:'London',EA:'East Anglia'}[code]||'All areas');

const renderXcAlerts=()=>{
 const delays=lastDelayRows.filter(x=>operatorCode(x)==='XC'&&Number(x.delay_minutes)>=15&&areaAllowed(x));
 const cancels=lastCancellationRows.filter(x=>operatorCode(x)==='XC'&&areaAllowed(x));
 const entries=[...cancels.map(x=>({item:x,kind:'Cancellation',reason:x.reason?.description||''})),...delays.map(x=>({item:x,kind:'Significant delay',reason:`${x.delay_minutes} minutes late`}))];
 $('networkXcAlertsContent').innerHTML=entries.length?entries.slice(0,12).map(({item,kind,reason})=>`<article class="network-message-card"><strong>${esc(item.train?.headcode||'Service')} · ${esc(kind)}</strong>${esc(place(item.origin))} → ${esc(place(item.destination))}<div>${reason?`<div>${esc(reason)}</div>`:''}</article>`).join(''):'No CrossCountry delay of 15+ minutes or cancellations returned at this refresh.';
};
const renderDarwinMessages=()=>{
 const el=$('networkDarwinMessages');if(!el)return;
 const rows=[],seen=new Set();
 const add=(hc,route,kind,value)=>{
  const message=String(value??'').replace(/\\s+/g,' ').trim();
  if(!message)return;
  const key=`${hc}|${kind}|${message}`;if(seen.has(key))return;seen.add(key);
  rows.push({hc,route,kind,message});
 };
 const fields=['delay_reason','reason','message','description','operator_message','disruption_message','alteration_reason','cancellation_reason','remarks','alert'];
 for(const x of lastDelayRows.filter(operatorAllowed).filter(areaAllowed).concat(lastCancellationRows.filter(operatorAllowed).filter(areaAllowed))){
  const hc=x.train?.headcode||'Service',route=`${place(x.origin)} → ${place(x.destination)}`;
  fields.forEach(k=>add(hc,route,k.replace(/_/g,' '),x[k]));
  fields.forEach(k=>add(hc,route,k.replace(/_/g,' '),x.progress?.[k]));
  fields.forEach(k=>add(hc,route,k.replace(/_/g,' '),x.progress?.last_report?.[k]));
  (Array.isArray(x.messages)?x.messages:[]).forEach(m=>add(hc,route,'Darwin message',typeof m==='string'?m:m.message||m.text||m.description));
  (Array.isArray(x.alerts)?x.alerts:[]).forEach(m=>add(hc,route,'Service alert',typeof m==='string'?m:m.message||m.text||m.description));
 }
 for(const {headcode,run} of lastWorkedRuns){
  if(selectedOperator()!=='ALL'&&String(run.train?.operator?.code||'').toUpperCase()!==selectedOperator())continue;
  const p=run.progress||{},route=`${place(run.origin)} → ${place(run.destination)}`;
  fields.forEach(k=>add(headcode,route,k.replace(/_/g,' '),run[k]));
  fields.forEach(k=>add(headcode,route,k.replace(/_/g,' '),p[k]));
  fields.forEach(k=>add(headcode,route,k.replace(/_/g,' '),p.last_report?.[k]));
 }
 el.innerHTML=rows.length?rows.slice(0,50).map(x=>`<article class="network-message-card"><strong>${esc(x.hc||'Service')} · ${esc(x.kind)}</strong>${esc(x.route)}<div>${esc(x.message)}</div></article>`).join(''):'No additional train-specific messages or delay reasons were supplied for this filter.';
};
const checkWorkedServices=async()=>{
 const codes=workedHeadcodes().slice(0,12),results=await Promise.allSettled(codes.map(async hc=>{
  const q=new URLSearchParams({headcode:hc,operator:'XC'});
  const b=await api(`/v1/train?${q}`);
  return {headcode:hc,runs:(Array.isArray(b.data)?b.data:[]).filter(r=>String(r.train?.headcode||'').toUpperCase()===hc&&String(r.train?.operator?.code||'').toUpperCase()==='XC')};
 }));
 lastWorkedRuns=results.flatMap((r,i)=>r.status==='fulfilled'?r.value.runs.map(run=>({headcode:codes[i],run})):[]);
 const affected=lastWorkedRuns.filter(({run})=>{
  const p=run.progress||{},d=p.last_report?.delay_minutes;
  return p.type==='cancelled'||p.last_report?.off_route||Number(d)>=10||p.type==='unknown';
 });
 const warning=$('networkShiftWarning'),summary=$('networkRunningSummary');
 if(affected.length){
  const items=affected.map(({headcode,run})=>{
   const p=run.progress||{},d=p.last_report?.delay_minutes;
   const status=p.type==='cancelled'?'Cancelled':p.last_report?.off_route?'Reported off route':p.type==='unknown'?'No recent running report':`${d} minutes late`;
   const message=p.reason||p.last_report?.delay_reason||p.last_report?.reason||p.last_report?.message||p.last_report?.description||'';
   const delay=d===null||d===undefined||d===''?'':`${Number(d)} min ${Number(d)<0?'early':'late'}`;
   return {headcode,run,status,delay,message,reason:message};
  });
  warning.hidden=false;
  warning.innerHTML=`⚠️ ${items.length} CrossCountry service${items.length===1?'':'s'} you are working may be affected:`+items.map(x=>`<div class="network-affected-line"><strong>${esc(x.headcode)}</strong> · ${esc(x.status)}${x.delay?` · ${esc(x.delay)}`:''}${x.message?`<div>${esc(x.message)}</div>`:''}</div>`).join('');
  summary.classList.add('is-warning');
  page.querySelector(':scope > summary')?.classList.add('has-shift-disruption');
  const major=items.some(x=>x.status==='Cancelled'||x.status==='Reported off route'||x.status==='No recent running report'||Number(x.run.progress?.last_report?.delay_minutes)>=60);
  const medium=!major&&items.some(x=>Number(x.run.progress?.last_report?.delay_minutes)>=30);
  const severity=major?'severe':medium?'medium':'slight';
  const light=major?'🔴':medium?'🟠':'🟡';
  summary.innerHTML=`<span class="network-status-light" aria-label="${major?'Major disruption':medium?'Medium disruption':'Minor disruption'}">${light}</span> ⚠️ ${items.length} service${items.length===1?'':'s'} affected`+`<div class="network-affected-minimized">${items.map(x=>`<div class="network-affected-line"><strong>${esc(x.headcode)}</strong> · ${esc(x.status)}${x.delay?` · ${esc(x.delay)}`:''}${x.message?`<div>${esc(x.message)}</div>`:''}</div>`).join('')}</div>`;
  const signature=items.map(x=>`${x.headcode}:${x.status}:${x.reason}`).sort().join('|');
  let lastSoundSignature='';
  try{lastSoundSignature=localStorage.getItem('xcNetworkSoundLastSignature')||''}catch{}
  if(signature!==lastSoundSignature){
   try{localStorage.setItem('xcNetworkSoundLastSignature',signature)}catch{}
   playAlertSound(severity);
  }
  let dismissed='';
  try{dismissed=localStorage.getItem('xcNetworkDismissedDisruption')||''}catch{}
  if(signature!==dismissed&&page.open){
   $('networkDisruptionPopupBody').innerHTML=items.map(x=>`<div class="network-disruption-item"><strong>${esc(x.headcode)} · ${esc(x.status)}${x.delay?` · ${esc(x.delay)}`:''}</strong><div>${esc(place(x.run.origin))} → ${esc(place(x.run.destination))}</div>${x.message?`<div>${esc(x.message)}</div>`:''}</div>`).join('');
   $('networkDisruptionPopup').hidden=false;
   try{localStorage.setItem('xcNetworkCurrentDisruption',signature)}catch{}
  }
 }else{
  warning.hidden=true;warning.textContent='';
  summary.classList.remove('is-warning');
  page.querySelector(':scope > summary')?.classList.remove('has-shift-disruption');
  const severe=filteredRows(lastCancellationRows).length>0||filteredRows(lastDelayRows).some(x=>Number(x.delay_minutes)>=30);
  const slight=filteredRows(lastDelayRows).some(x=>Number(x.delay_minutes)>=10);
  const light=severe?'🔴':slight?'🟡':'🟢';
  summary.innerHTML=`<span class="network-status-light" aria-label="${severe?'Severe disruption':slight?'Slight disruption':'Good service'}">${light}</span> ${filteredRows(lastDelayRows).length} delayed · ${filteredRows(lastCancellationRows).length} cancelled`;
  try{localStorage.removeItem('xcNetworkDismissedDisruption');localStorage.removeItem('xcNetworkCurrentDisruption')}catch{}
 }
};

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
 if(cancelled)return ['🛑 Cancelled','cancelled'];
 if(delay===null||delay===undefined||delay==='')return ['Status unavailable',''];
 const n=Number(delay);
 if(n>=60)return [`🔴 ${n} min severely delayed`,'severe'];
 if(n>=30)return [`🟠 ${n} min delayed`,'delayed'];
 if(n>=10)return [`🟡 ${n} min slight delay`,'slight'];
 if(n>0)return [`🟢 ${n} min late`,'good'];
 if(n<0)return [`🟢 ${Math.abs(n)} min early`,'good'];
 return ['🟢 On time','good'];
};
const renderService=(item,kind)=>{
 const t=item.train||{},hc=t.headcode||'—',op=t.operator?.name||OP_NAMES[operatorCode(item)]||operatorCode(item)||'Operator unavailable';
 const origin=place(item.origin),dest=place(item.destination);
 let delay=item.delay_minutes??item.progress?.last_report?.delay_minutes??null;
 let cancelled=kind==='cancelled'||item.progress?.type==='cancelled';
 let location=place(item.last_seen?.location||item.progress?.last_report?.location);
 let reportAt=item.last_seen?.at||item.progress?.last_report?.at||'';
 let reason=kind==='cancelled'?(item.reason?.description||item.progress?.reason||''):(item.delay_reason||item.progress?.last_report?.delay_reason||'');
 let [badge,cls]=statusBadge(delay,cancelled);
 let detailId=t.id||'';
 let why=reason?`<div class="network-service-reason">${kind==='cancelled'?'Reason':'Delay reason'}: ${esc(reason)}</div>`:'';
 let loc=location&&location!=='Not available'?` · Last reported: ${esc(location)}`:'';
 let when=reportAt?` · Reported ${esc(new Date(reportAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}`:'';
 let cancelAt=item.cancelled?.at?` · Ends/cancelled at ${esc(place(item.cancelled.at))}`:'';
 if(kind==='delay'){
  const mins=delay===null||delay===undefined?'Delay unavailable':`${Math.abs(Number(delay))} min ${Number(delay)<0?'early':'late'}`;
  const shortReason=reason?String(reason).replace(/\\s+/g,' ').trim().slice(0,72):'';
  const delayTone=Number(delay)>=60?'severe':Number(delay)>=30?'delayed':Number(delay)>=10?'slight':'good';
  const platform=item.platform||item.platform_number||item.progress?.last_report?.platform||'';
  const compactInfo=`<span class="network-delay-train-info">${esc(origin)} → ${esc(dest)} · ${esc(op)}${platform?` · Plat ${esc(platform)}`:''}</span>`;
  return `<details class="network-delay-compact ${delayTone}"><summary><strong>${esc(hc)}</strong><span class="network-delay-minutes ${delayTone}">${esc(mins)}</span>${shortReason?`<span class="network-delay-reason">${esc(shortReason)}</span>`:''}${compactInfo}</summary><div class="network-delay-expanded"><div class="network-service-route">${esc(origin)} → ${esc(dest)}</div><div class="network-service-details">${esc(op)}${loc}${when}${platform?` · Platform ${esc(platform)}`:''}</div>${why}<div class="network-service-actions"><button type="button" class="secondary" data-network-detail="${esc(detailId)}" data-network-headcode="${esc(hc)}" data-network-operator="${esc(operatorCode(item))}">Full train details</button></div></div></details>`;
 }
 return `<article class="network-service-card ${cancelled?'is-cancelled':Number(delay)>=60?'is-severe':Number(delay)>=30?'is-delayed':Number(delay)>=10?'is-slight':'is-ok'}">
  <div class="network-service-head"><span class="network-service-code">${esc(hc)}</span><span class="network-service-status ${cls}">${esc(badge)}</span></div>
  <div class="network-service-route">${esc(origin)} → ${esc(dest)}</div>
  <div class="network-service-details">${esc(op)}${loc}${when}${cancelAt}</div>${why}
  <div class="network-service-actions"><button type="button" class="secondary" data-network-detail="${esc(detailId)}" data-network-headcode="${esc(hc)}" data-network-operator="${esc(operatorCode(item))}">Full train details</button></div>
 </article>`;
};
const renderDelays=()=>{
 const rows=filteredRows(lastDelayRows);
 $('networkDelayResults').innerHTML=rows.length?rows.map(x=>renderService(x,'delay')).join(''):'<span class="muted">No services matching this operator are currently reported 10 minutes or more late.</span>';
};
const renderCancellations=()=>{
 const rows=filteredRows(lastCancellationRows);
 $('networkCancellationResults').innerHTML=rows.length?rows.map(x=>renderService(x,'cancelled')).join(''):'<span class="muted">No cancellations matching this operator were returned.</span>';
};
const renderStats=()=>{
 const xcDelays=lastDelayRows.filter(x=>operatorCode(x)==='XC'&&Number(x.delay_minutes)>=10);
 const xcCancels=lastCancellationRows.filter(x=>operatorCode(x)==='XC');
 const worked=lastWorkedRuns.map(x=>x.run).filter(run=>String(run.train?.operator?.code||'').toUpperCase()==='XC');
 const running=worked.filter(run=>run.progress?.type==='running');
 const knownDelays=worked.map(run=>run.progress?.last_report?.delay_minutes).filter(v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))).map(Number);
 const underTen=knownDelays.filter(n=>n<10).length;
 const average=knownDelays.length?knownDelays.reduce((a,b)=>a+b,0)/knownDelays.length:null;
 $('networkStatRunning').textContent=worked.length?running.length:'—';
 $('networkStatDelayed').textContent=xcDelays.length;
 $('networkStatCancelled').textContent=xcCancels.length;
 $('networkStatPunctuality').textContent=worked.length?underTen:'—';
 $('networkStatAverageDelay').textContent=average===null?'—':`${average>0?'+':''}${average.toFixed(1)} min`;
};
const renderFeedHealth=()=>{
 const el=$('networkFeedHealth');if(!el)return;
 const feeds=lastStatus?.feeds||{};
 const known=Object.keys(feeds).length>0;
 const good=known&&Object.values(feeds).every(f=>['arriving','quiet'].includes(f?.condition));
 el.className='network-feed-health '+(good?'is-good':'is-bad');
 el.innerHTML=`<span class="network-feed-light ${good?'is-green':'is-red'}" role="img" aria-label="${good?'Feed data working':'Feed data not working'}"></span>`;
 el.title=good?'Feed data working':'Feed data not working';
};
const refresh=async(manual=false)=>{
 if(refreshBusy)return;refreshBusy=true;renderWorked();
 $('networkRunningRefresh').disabled=true;
 if(manual)$('networkRunningStatus').textContent='Refreshing live network information…';
 const tasks=await Promise.allSettled([
  api('/v1/status'),
  api('/v1/delays?min_minutes=10&limit=100&passenger_only=true'),
  api('/v1/cancellations?limit=100&passenger_only=true')
 ]);
 const names=['feed status','delays','cancellations'];let errors=[];
 tasks.forEach((result,i)=>{
  if(result.status==='rejected'){errors.push(`${names[i]}: ${result.reason?.message||'unavailable'}`);return}
  const body=result.value;
  if(i===0)lastStatus=body.data||body;
  if(i===1)lastDelayRows=Array.isArray(body.data)?body.data:[];
  if(i===2)lastCancellationRows=Array.isArray(body.data)?body.data:[];
 });
 renderStats();renderDelays();renderCancellations();renderXcAlerts();renderDarwinMessages();await checkWorkedServices();renderStats();renderDarwinMessages();page.querySelectorAll('[data-collapsible-ready="1"]').forEach(x=>x._networkCountUpdate?.());
 const now=new Date();
 $('networkRunningUpdated').textContent=`Updated ${now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}`;
 const relevantDelayed=filteredRows(lastDelayRows);
 const relevantCancelled=filteredRows(lastCancellationRows);
 const alerts=relevantDelayed.filter(x=>Number(x.delay_minutes)>=15).length+relevantCancelled.length;
 $('networkRunningStatus').textContent=errors.length?`Some live feeds could not be checked: ${errors.join(' · ')}`:alerts?`${alerts} potential disruption alert(s) for ${selectedOperator()==='ALL'?'all operators':(OP_NAMES[selectedOperator()]||selectedOperator())}.`:'Live data refreshed. No significant disruption flagged in the returned results.';
 $('networkRunningRefresh').disabled=false;refreshBusy=false;
};
const renderWorked=()=>{
 const codes=workedHeadcodes(),wrap=$('networkWorkedTrains');
 if(!codes.length){wrap.innerHTML='<span class="muted">No worked trains entered on the current shift.</span>';return}
 wrap.innerHTML=codes.map(h=>`<button type="button" data-network-worked="${esc(h)}">${esc(h)}</button>`).join('');
};
const updateNetworkLookupSummary=()=>{
 const bubble=$('networkLookupSummaryBubble');if(!bubble)return;
 let runs=[];try{runs=JSON.parse($('networkHeadcodeResults')?.dataset.runPayload||'[]')}catch{}
 if(!runs.length){bubble.hidden=true;bubble.textContent='';bubble.className='network-lookup-summary-bubble';return}
 const severe=runs.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='cancelled'||p.type==='unknown'||(Number.isFinite(d)&&d>=60)});
 const caution=runs.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return Number.isFinite(d)&&d>=30});
 const state=severe?'is-red':caution?'is-amber':'is-green';
 bubble.hidden=false;bubble.className='network-lookup-summary-bubble '+state;
 bubble.textContent=String(runs.length);
 bubble.title=`${runs.length} train${runs.length===1?'':'s'} in train lookup`;
 bubble.setAttribute('aria-label',bubble.title);
};
const showRuns=(runs,code,box=$('networkHeadcodeResults'))=>{
 if(!runs.length){box.dataset.runPayload='[]';box.innerHTML=`<span class="muted">No service found for ${esc(code)}.</span>`;updateNetworkLookupSummary();return}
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
   <div class="network-service-actions"><button type="button" class="secondary" data-network-expand="${i}">Calling points &amp; full information</button><button type="button" class="secondary" data-network-delete="${i}">✕ Delete</button></div>
   <div class="network-service-details" data-network-run-extra="${i}" hidden>${renderCallingPoints(run)}</div>
  </article>`;
 }).join('');
 box.dataset.runPayload=JSON.stringify(runs);
 updateNetworkLookupSummary();
};
const renderCallingPoints=run=>{
 const points=Array.isArray(run.calling_points)?run.calling_points:[];
 if(!points.length)return 'Calling points were not supplied in this response.';
 return '<strong>Calling points</strong><ol>'+points.map(p=>`<li>${esc(place(p.station||p.location||p))}${p.time?.scheduled?' · '+esc(time(p.time.scheduled)):''}${p.time?.estimate?.at?' · Expected '+esc(time(p.time.estimate.at)):''}${p.time?.delay_minutes!==null&&p.time?.delay_minutes!==undefined?' · '+esc(delayText(p.time.delay_minutes)):''}</li>`).join('')+'</ol>';
};
const search=async(code)=>{
 const box=$('networkHeadcodeResults');
 box.dataset.runPayload='[]';updateNetworkLookupSummary();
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
 const del=e.target.closest('[data-network-delete]');
 if(del){let runs=[];try{runs=JSON.parse($('networkHeadcodeResults').dataset.runPayload||'[]')}catch{};runs.splice(Number(del.dataset.networkDelete),1);showRuns(runs,$('networkHeadcodeInput').value.trim().toUpperCase());return}
 const more=e.target.closest('[data-network-expand]');
 if(more){const n=more.dataset.networkExpand;const el=document.querySelector(`[data-network-run-extra="${n}"]`);if(el)el.hidden=!el.hidden;return}
});
// Full train details use a dedicated in-app dialog, separate from the lookup results.
const ensureTrainDetailModal=()=>{
 let modal=$('networkTrainDetailModal');if(modal)return modal;
 modal=document.createElement('div');modal.id='networkTrainDetailModal';modal.className='network-train-detail-overlay';modal.hidden=true;
 modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','networkTrainDetailTitle');
 modal.innerHTML=`<section class="network-train-detail-card"><header class="network-train-detail-header"><h3 id="networkTrainDetailTitle">Full train details</h3><button type="button" class="network-train-detail-close" aria-label="Close full train details" title="Close">×</button></header><div id="networkTrainDetailContent" class="network-train-detail-content" aria-live="polite"></div></section>`;
 document.body.appendChild(modal);
 modal.querySelector('.network-train-detail-close').addEventListener('click',()=>{modal.hidden=true});
 modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
 return modal;
};
const detailModal=ensureTrainDetailModal();
const closeTrainDetail=()=>{detailModal.hidden=true};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!detailModal.hidden)closeTrainDetail()});
$('networkTrainDetailModal').addEventListener('click',e=>{
 const del=e.target.closest('[data-network-delete]');
 if(del){let runs=[];try{runs=JSON.parse($('networkTrainDetailContent').dataset.runPayload||'[]')}catch{};runs.splice(Number(del.dataset.networkDelete),1);showRuns(runs,$('networkHeadcodeInput').value.trim().toUpperCase(),$('networkTrainDetailContent'));return}
 const more=e.target.closest('[data-network-expand]');
 if(more){const el=$('networkTrainDetailContent').querySelector(`[data-network-run-extra="${more.dataset.networkExpand}"]`);if(el)el.hidden=!el.hidden}
});
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-network-detail]');if(!btn)return;
 e.preventDefault();
 const id=btn.dataset.networkDetail,hc=btn.dataset.networkHeadcode,op=btn.dataset.networkOperator;
 const content=$('networkTrainDetailContent');
 $('networkTrainDetailTitle').textContent=`Full train details · ${hc}`;
 content.textContent=`Loading full details for ${hc}…`;
 detailModal.hidden=false;
 try{
  const q=new URLSearchParams(id?{train_id:id}:{headcode:hc,operator:op||selectedOperator()});
  const body=await api(`/v1/train?${q}`);
  const runs=Array.isArray(body.data)?body.data:[];
  showRuns(runs,hc,content);
 }catch(err){content.textContent=err.message||'Could not retrieve full train details.'}
});
$('networkDelayResults').addEventListener('click',()=>{});
$('networkCancellationResults').addEventListener('click',()=>{});
$('networkOperatorFilter').addEventListener('change',()=>{
 const selected=selectedOperator();
 $('networkRunningStatus').textContent=selected==='ALL'?'Loading all operators…':`Loading ${$('networkOperatorFilter').selectedOptions[0]?.textContent||selected}…`;
 $('networkDelayResults').innerHTML='<span class="muted">Loading selected operator…</span>';
 $('networkCancellationResults').innerHTML='<span class="muted">Loading selected operator…</span>';
 $('networkDarwinMessages').innerHTML='<span class="muted">Loading selected operator…</span>';
 refresh(true);
});
$('networkAreaFilter').addEventListener('change',()=>{renderStats();renderDelays();renderCancellations();renderDarwinMessages();if(!$('networkRunningSummary').classList.contains('is-warning'))$('networkRunningSummary').innerHTML=`<span class="network-status-light">${filteredRows(lastCancellationRows).length||filteredRows(lastDelayRows).some(x=>Number(x.delay_minutes)>=30)?'🔴':filteredRows(lastDelayRows).some(x=>Number(x.delay_minutes)>=10)?'🟡':'🟢'}</span> ${filteredRows(lastDelayRows).length} delayed · ${filteredRows(lastCancellationRows).length} cancelled`});
$('networkDisruptionDismiss').addEventListener('click',()=>{
 $('networkDisruptionPopup').hidden=true;
 try{localStorage.setItem('xcNetworkDismissedDisruption',localStorage.getItem('xcNetworkCurrentDisruption')||'')}catch{}
});
$('networkRunningRefresh').addEventListener('click',()=>refresh(true));
const startMonitoring=()=>{
 if(refreshTimer)clearInterval(refreshTimer);
 refresh(true);
 // Keep Network Status current while the panel is collapsed.
 refreshTimer=setInterval(()=>{if(document.visibilityState==='visible')refresh(false)},60000);
};
startMonitoring();
page.addEventListener('toggle',()=>{if(page.open)renderWorked()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh(false)});
window.addEventListener('storage',e=>{if(e.key===STORE)renderWorked()});
const setupCollapsibleSections=()=>{
 const sections=[...new Set([...page.querySelectorAll('section'),...page.querySelectorAll('.network-running-block')])];
 sections.forEach((section,index)=>{
  const heading=section.querySelector(':scope > h3');if(!heading||section.dataset.collapsibleReady)return;
  section.dataset.collapsibleReady='1';
  const body=document.createElement('div');body.className='network-collapsible-body';
  while(heading.nextSibling)body.appendChild(heading.nextSibling);
  section.appendChild(body);
  const key='xcNetworkSectionCollapsed:v2:'+String(section.id||section.className||index).replace(/[^a-z0-9_-]/gi,'-');
  let collapsed=true;try{const saved=localStorage.getItem(key);collapsed=saved===null?true:saved==='1'}catch{}
  const toggle=document.createElement('button');toggle.type='button';toggle.className='network-section-toggle';toggle.setAttribute('aria-expanded',String(!collapsed));
  const label=document.createElement('span');label.textContent=heading.textContent;
  const bubble=document.createElement('span');bubble.className='network-count-bubble';
  const chevron=document.createElement('span');chevron.className='network-section-chevron';chevron.textContent=collapsed?'＋':'−';
  toggle.append(label,bubble,chevron);heading.replaceChildren(toggle);body.hidden=collapsed;
  const count=()=>{
   if(section.id==='networkXcAlerts')return section.querySelectorAll('.network-message-card').length;
   if(section.classList.contains('network-status-search')){try{return JSON.parse($('networkHeadcodeResults').dataset.runPayload||'[]').length}catch{return 0}}
   if(section.querySelector('#networkWorkedTrains'))return section.querySelectorAll('[data-network-worked]').length;
   return section.querySelectorAll('.network-message-card,.network-delay-compact,.network-service-card').length;
  };
  const bubbleState=()=>{
   let rows=[];
   if(section.classList.contains('network-status-search')){
    try{rows=JSON.parse($('networkHeadcodeResults').dataset.runPayload||'[]')}catch{}
   }else if(section.querySelector('#networkWorkedTrains')){
    rows=lastWorkedRuns.map(x=>x.run);
   }
   if(!rows.length)return 'is-neutral';
   const severe=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='cancelled'||p.type==='unknown'||p.last_report?.off_route||(Number.isFinite(d)&&d>=60)});
   const caution=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='finished'?false:(Number.isFinite(d)&&d>=10)});
   const orange=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type!=='cancelled'&&p.type!=='unknown'&&!p.last_report?.off_route&&d>=30&&d<60});return severe?'is-red':orange?'is-orange':caution?'is-amber':'is-green';
  };
  const update=()=>{const n=count();bubble.textContent=String(n);bubble.classList.remove('is-neutral','is-green','is-amber','is-orange','is-red');bubble.classList.add(bubbleState());bubble.hidden=n===0};update();
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));body.hidden=open;chevron.textContent=open?'＋':'−';try{localStorage.setItem(key,open?'1':'0')}catch{}});
  section._networkCountUpdate=update;
 });
};
setupCollapsibleSections();
const countObserver=new MutationObserver(()=>page.querySelectorAll('[data-collapsible-ready="1"]').forEach(x=>x._networkCountUpdate?.()));
page.querySelectorAll('.network-running-results,#networkWorkedTrains,#networkXcAlertsContent').forEach(el=>countObserver.observe(el,{childList:true,subtree:true}));
renderWorked();
})();
