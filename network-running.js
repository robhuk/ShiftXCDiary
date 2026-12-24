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
const operatorCode=item=>String(item?.train?.operator?.code||item?.operator?.code||'').toUpperCase();
const selectedOperator=()=> $('networkOperatorFilter')?.value||'XC';
const operatorAllowed=item=>selectedOperator()==='ALL'||operatorCode(item)===selectedOperator();
const areaSelected=()=> $('networkAreaFilter')?.value||'ALL';
const areaForText=text=>{
 const s=String(text||'').toLowerCase();
 const groups={
  NE:/newcastle|sunderland|durham|darlington|middlesbrough|berwick|hexham|northumberland|tyne|wear/,
  NW:/manchester|liverpool|preston|blackpool|warrington|chester|cumbria|lancaster|windermere/,
  YH:/york|leeds|sheffield|doncaster|hull|bradford|huddersfield|harrogate|wakefield/,
  SC:/edinburgh|glasgow|aberdeen|dundee|perth|inverness|scotland/,
  MID:/birmingham|coventry|wolverhampton|nottingham|derby|leicester|stafford|stoke|midlands/,
  WA:/cardiff|swansea|newport|wales|hereford/,
  SW:/bristol|exeter|plymouth|truro|bath|taunton|southampton|bournemouth/,
  SE:/brighton|portsmouth|canterbury|dover|ashford|kent|surrey|sussex/,
  LON:/london|euston|kings cross|king's cross|st pancras|paddington|waterloo|victoria|liverpool street|marylebone/,
  EA:/norwich|ipswich|cambridge|ely|colchester|chelmsford|peterborough|lowestoft|essex|suffolk|norfolk/
 };
 for(const [code,rex] of Object.entries(groups))if(rex.test(s))return code;
 return '';
};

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
 $('networkXcAlertsContent').innerHTML=entries.length?entries.slice(0,12).map(({item,kind,reason})=>`<article class="network-message-card"><strong>${kind==='Cancellation'?'<span class="network-flash-cancel">🚫</span>':''}${kind==='Significant delay'&&Number(item.delay_minutes)>60?'<span class="network-flash-warning">⚠️</span>':''}${esc(item.train?.headcode||'Service')} · ${esc(kind)}</strong><div>${esc(place(item.origin))} → ${esc(place(item.destination))}</div>${reason?`<div>${esc(reason)}</div>`:''}</article>`).join(''):'No CrossCountry delay of 15+ minutes or cancellations returned at this refresh.';
};
const runMessage=run=>{
 const p=run?.progress||{},r=p.last_report||{};
 const fields=[p.reason,r.delay_reason,r.reason,r.message,r.description,r.operator_message,r.disruption_message,p.message,p.description,run?.message,run?.reason?.description];
 const list=[...(Array.isArray(run?.messages)?run.messages:[]),...(Array.isArray(r.messages)?r.messages:[]),...(Array.isArray(r.alerts)?r.alerts:[])];
 for(const item of list)fields.push(typeof item==='string'?item:item?.message||item?.text||item?.description);
 return [...new Set(fields.map(x=>String(x??'').replace(/\s+/g,' ').trim()).filter(Boolean))].join(' · ');
};
const workedRunDetails=()=>{
 const byHeadcode=new Map();
 lastWorkedRuns.forEach(({headcode,run})=>{
  if(!byHeadcode.has(headcode))byHeadcode.set(headcode,run);
  else{
   const old=byHeadcode.get(headcode),oldDelay=Number(old?.progress?.last_report?.delay_minutes),newDelay=Number(run?.progress?.last_report?.delay_minutes);
   if(run?.progress?.type==='cancelled'||newDelay>oldDelay)byHeadcode.set(headcode,run);
  }
 });
 return [...byHeadcode.entries()].map(([headcode,run])=>{
  const p=run.progress||{},r=p.last_report||{},delay=r.delay_minutes??p.delay_minutes??null;
  const cancelled=p.type==='cancelled'||r.estimate?.type==='cancelled';
  const offRoute=!!(r.off_route||p.off_route);
  const mins=delay===null||delay===undefined||delay===''?null:Number(delay);
  const serious=cancelled||offRoute||(mins!==null&&mins>60);
  const red=serious||(mins!==null&&mins>30);
  let status=cancelled?'Cancelled':offRoute?'Off route':p.type==='finished'?'Finished':p.type==='not_started'?'Not started':mins!==null?delayText(mins):p.type==='running'?'Running':'No live status';
  const message=runMessage(run);
  const location=place(r.location||run.last_seen?.location);
  return {headcode,run,delay:mins,status,message,location,serious,red,cancelled};
 });
};
const renderWorked=()=>{
 const rows=workedRunDetails(),wrap=$('networkWorkedTrains');
 if(!wrap)return;
 if(!workedHeadcodes().length){wrap.innerHTML='<span class="muted">No trains added to this shift yet.</span>';return}
 if(!rows.length){wrap.innerHTML=workedHeadcodes().map(h=>`<article class="network-worked-card"><strong>${esc(h)}</strong><span class="muted">Waiting for live train information…</span></article>`).join('');return}
 wrap.innerHTML=rows.map(x=>{
  const lifecycle=x.cancelled?'<span class="network-flash-cancel">🚫</span>':x.status==='Not started'?'<span aria-label="Not started">🚦</span>':x.status==='Finished'?'<span aria-label="Finished">🏁</span>':'';const icon=x.cancelled?lifecycle+'<span class="network-flash-warning" aria-label="Serious disruption">⚠️</span>':x.serious?'<span class="network-flash-warning" aria-label="Major disruption">⚠️</span>':x.delay!==null&&x.delay>30?'<span class="network-flash-timer" aria-label="Over 30 minutes late">⏱️</span>':lifecycle;
  const reason=x.message?`<div class="network-worked-message">${esc(x.message)}</div>`:'';
  const location=x.location&&x.location!=='Not available'?`<small>Last reported: ${esc(x.location)}</small>`:'';
  return `<article class="network-worked-card ${x.red?'is-red':''} ${x.cancelled?'is-cancelled':''}"><div class="network-worked-card-head"><strong>${esc(x.headcode)}</strong><span>${icon}${esc(x.status)}</span></div>${location}${reason}</article>`;
 }).join('');
};
const renderWorkedSummary=()=>{
 const summary=$('networkRunningSummary');if(!summary)return;
 const delays=lastDelayRows.filter(x=>operatorCode(x)==='XC'),cancels=lastCancellationRows.filter(x=>operatorCode(x)==='XC');
 const rows=workedRunDetails();
 const snippets=rows.filter(x=>x.cancelled||x.serious||x.red||x.message||(x.delay!==null&&x.delay>=10)).map(x=>{
  const icon=x.cancelled?'<span class="network-flash-cancel">🚫</span><span class="network-flash-warning">⚠️</span>':x.status==='Not started'?'<span>🚦</span>':x.status==='Finished'?'<span>🏁</span>':x.delay!==null&&x.delay>30?'<span class="network-flash-timer">⏱️</span>':x.serious?'<span class="network-flash-warning">⚠️</span>':'';
  return `<div class="network-affected-line ${x.red?'is-red':''}"><strong>${esc(x.headcode)}</strong> · ${icon}${esc(x.status)}${x.delay!==null?` · ${esc(delayText(x.delay))}`:''}<div>${esc(place(x.run.origin))} → ${esc(place(x.run.destination))}${x.location&&x.location!=='Not available'?` · ${esc(x.location)}`:''}</div>${x.message?`<div>${esc(x.message)}</div>`:''}</div>`;
 });
 summary.classList.toggle('is-warning',snippets.length>0);
 summary.innerHTML=`<span class="network-summary-status"><span class="network-status-light">${cancels.length||delays.some(x=>Number(x.delay_minutes)>30)?'🔴':delays.some(x=>Number(x.delay_minutes)>=10)?'🟡':'🟢'}</span><span>XC network · ${delays.length} delayed · ${cancels.length} cancelled</span><span id="networkLookupSummaryBubble" class="network-lookup-summary-bubble" hidden aria-label="Train lookup results"></span></span>`+(snippets.length?`<div class="network-affected-minimized">${snippets.join('')}</div>`:'');
};
const checkWorkedServices=async()=>{
 const codes=workedHeadcodes().slice(0,12),results=await Promise.allSettled(codes.map(async hc=>{
  const q=new URLSearchParams({headcode:hc,operator:'XC'});
  const b=await api(`/v1/train?${q}`);
  return {headcode:hc,runs:(Array.isArray(b.data)?b.data:[]).filter(r=>String(r.train?.headcode||'').toUpperCase()===hc&&String(r.train?.operator?.code||'').toUpperCase()==='XC')};
 }));
 lastWorkedRuns=results.flatMap((r,i)=>r.status==='fulfilled'?r.value.runs.map(run=>({headcode:codes[i],run})):[]);
 const affected=workedRunDetails().filter(x=>x.cancelled||x.serious||x.red||(x.delay!==null&&x.delay>=10));
 const warning=$('networkShiftWarning');
 renderWorked();renderWorkedSummary();
 if(affected.length){
  const items=affected.map(x=>({headcode:x.headcode,run:x.run,status:x.status,delay:x.delay===null?'':`${x.delay} min ${x.delay<0?'early':'late'}`,message:x.message,reason:x.message}));
  warning.hidden=false;
  warning.innerHTML=`⚠️ ${items.length} worked CrossCountry service${items.length===1?'':'s'} with disruption or live information:`+items.map(x=>`<div class="network-affected-line"><strong>${esc(x.headcode)}</strong> · ${x.status==='Cancelled'?'<span class="network-flash-cancel">🚫</span><span class="network-flash-warning">⚠️</span>':''}${esc(x.status)}${x.delay?` · ${esc(x.delay)}`:''}${x.message?`<div>${esc(x.message)}</div>`:''}</div>`).join('');
  page.querySelector(':scope > summary')?.classList.add('has-shift-disruption');
  const major=items.some(x=>x.status==='Cancelled'||x.status==='Off route'||Number(x.run.progress?.last_report?.delay_minutes)>60);
  const medium=!major&&items.some(x=>Number(x.run.progress?.last_report?.delay_minutes)>30);
  const severity=major?'severe':medium?'medium':'slight';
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
  page.querySelector(':scope > summary')?.classList.remove('has-shift-disruption');
  try{localStorage.removeItem('xcNetworkDismissedDisruption');localStorage.removeItem('xcNetworkCurrentDisruption')}catch{}
  renderWorkedSummary();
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
 if(n>60)return [`🔴 ${n} min severely delayed`,'severe'];
 if(n>30)return [`🟠 ${n} min delayed`,'delayed'];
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
 if(cancelled)badge='<span class="network-flash-cancel">🚫</span> Cancelled';
 else if(Number(delay)>60)badge='<span class="network-flash-warning">⚠️</span> '+badge;
 let detailId=t.id||'';
 let why=reason?`<div class="network-service-reason">${kind==='cancelled'?'Reason':'Delay reason'}: ${esc(reason)}</div>`:'';
 let loc=location&&location!=='Not available'?` · Last reported: ${esc(location)}`:'';
 let when=reportAt?` · Reported ${esc(new Date(reportAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))}`:'';
 let cancelAt=item.cancelled?.at?` · Ends/cancelled at ${esc(place(item.cancelled.at))}`:'';
 if(kind==='delay'){
  const mins=delay===null||delay===undefined?'Delay unavailable':`${Math.abs(Number(delay))} min ${Number(delay)<0?'early':'late'}`;
  const shortReason=reason?String(reason).replace(/\\s+/g,' ').trim().slice(0,72):'';
  const delayTone=Number(delay)>60?'severe':Number(delay)>30?'delayed':Number(delay)>=10?'slight':'good';
  const platform=item.platform||item.platform_number||item.progress?.last_report?.platform||'';
  const compactInfo=`<span class="network-delay-train-info">${esc(origin)} → ${esc(dest)} · ${esc(op)}${platform?` · Plat ${esc(platform)}`:''}</span>`;
  return `<details class="network-delay-compact ${delayTone}"><summary><strong>${esc(hc)}</strong>${Number(delay)>60?'<span class="network-flash-warning">⚠️</span>':''}<span class="network-delay-minutes ${delayTone}">${esc(mins)}</span>${shortReason?`<span class="network-delay-reason">${esc(shortReason)}</span>`:''}${compactInfo}</summary><div class="network-delay-expanded"><div class="network-service-route">${esc(origin)} → ${esc(dest)}</div><div class="network-service-details">${esc(op)}${loc}${when}${platform?` · Platform ${esc(platform)}`:''}</div>${why}<div class="network-service-actions"><button type="button" class="secondary" data-network-detail="${esc(detailId)}" data-network-headcode="${esc(hc)}" data-network-operator="${esc(operatorCode(item))}">Full train details</button></div></div></details>`;
 }
 return `<article class="network-service-card ${cancelled?'is-cancelled':Number(delay)>60?'is-severe':Number(delay)>30?'is-delayed':Number(delay)>=10?'is-slight':'is-ok'}">
  <div class="network-service-head"><span class="network-service-code">${esc(hc)}</span><span class="network-service-status ${cls}">${badge}</span></div>
  <div class="network-service-route">${esc(origin)} → ${esc(dest)}</div>
  <div class="network-service-details">${esc(op)}${loc}${when}${cancelAt}</div>${why}
  <div class="network-service-actions"><button type="button" class="secondary" data-network-detail="${esc(detailId)}" data-network-headcode="${esc(hc)}" data-network-operator="${esc(operatorCode(item))}">Full train details</button></div>
 </article>`;
};
const renderDelays=()=>{
 const rows=filteredRows(lastDelayRows).filter(x=>Number(x.delay_minutes)>=1).sort((a,b)=>Number(b.delay_minutes)-Number(a.delay_minutes));
 $('networkDelayResults').innerHTML=rows.length?rows.map(x=>{
  const mins=Number(x.delay_minutes),severe=mins>=30,hc=x.train?.headcode||'—';
  const origin=place(x.origin),dest=place(x.destination),reason=(x.delay_reason||x.progress?.last_report?.delay_reason||'').toString().replace(/\\s+/g,' ').trim();
  const platform=x.platform||x.platform_number||'';
  return `<details class="network-delay-compact ${severe?'severe':mins>=10?'delayed':'slight'}"><summary><strong>${esc(hc)}</strong><span class="network-delay-minutes ${severe?'severe':mins>=10?'delayed':'slight'}">${severe?'⚠️ Severe disruption · ':''}${esc(mins+' min late')}</span><span class="network-delay-train-info">${esc(origin)} → ${esc(dest)}${platform?' · Plat '+esc(platform):''}</span></summary><div class="network-delay-expanded"><div class="network-service-details">${esc(x.train?.operator?.name||'CrossCountry')}${reason?' · '+esc(reason):''}</div></div></details>`;
 }).join(''):'<span class="muted">No delayed services currently reported.</span>';
};
const renderCancellations=()=>{
 const rows=filteredRows(lastCancellationRows);
 const shortRows=filteredRows(lastDelayRows).filter(x=>/short|reduced formation|fewer car|formation change/i.test([x.reason?.description,x.delay_reason,x.message,x.progress?.reason].join(' ')));
 const block=$('networkCancellationBlock');
 const all=[...rows.map(x=>({x,kind:'cancelled'})),...shortRows.map(x=>({x,kind:'short'}))];
 if(block)block.hidden=!all.length;
 $('networkCancellationResults').innerHTML=all.map(({x,kind})=>kind==='cancelled'?renderService(x,'cancelled'):`<article class="network-service-card"><strong>${esc(x.train?.headcode||'—')} · Short formation</strong><div>${esc(place(x.origin))} → ${esc(place(x.destination))}</div><div>${esc(x.reason?.description||x.delay_reason||x.message||'Formation information')}</div></article>`).join('');
};
const renderStats=()=>{
 const xcDelays=lastDelayRows.filter(x=>operatorCode(x)==='XC');
 const xcCancels=lastCancellationRows.filter(x=>operatorCode(x)==='XC');
 const severe=xcDelays.filter(x=>Number(x.delay_minutes)>30).length;
 const major=xcDelays.filter(x=>Number(x.delay_minutes)>60).length;
 const feeds=lastStatus?.feeds||{},feedValues=Object.values(feeds),healthy=feedValues.filter(f=>['arriving','quiet'].includes(f?.condition)).length;
 if($('networkStatDelayed'))$('networkStatDelayed').textContent=xcDelays.filter(x=>Number(x.delay_minutes)>=10).length;
 if($('networkStatSevere'))$('networkStatSevere').textContent=severe;
 if($('networkStatMajor'))$('networkStatMajor').textContent=major;
 if($('networkStatCancelled'))$('networkStatCancelled').textContent=xcCancels.length;
 if($('networkStatFeeds'))$('networkStatFeeds').textContent=feedValues.length?`${healthy}/${feedValues.length}`:'—';
 const performanceCard=$('networkStatPerformanceCard'),performanceValue=$('networkStatPerformance');
 const findPerformance=(value,depth=0)=>{
  if(!value||typeof value!=='object'||depth>5)return null;
  for(const [key,val] of Object.entries(value)){
   if(/(?:on.?time|punctuality|performance).*?(?:percent|pct)|(?:percent|pct).*?(?:on.?time|punctuality|performance)/i.test(key)){
    const raw=typeof val==='object'&&val?(val.value??val.percentage??val.percent):val;const n=typeof raw==='string'?Number(raw.replace('%','').trim()):Number(raw);
    if(Number.isFinite(n)&&n>=0&&n<=100)return n;
   }
  }
  for(const val of Object.values(value)){const found=findPerformance(val,depth+1);if(found!==null)return found;}
  return null;
 };
 const performance=findPerformance(lastStatus);
 if(performanceCard&&performanceValue){performanceCard.hidden=performance===null;performanceValue.textContent=performance===null?'—':`${performance.toFixed(1)}%`;}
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
 if(refreshBusy)return;
 refreshBusy=true;
 const refreshButton=$('networkRunningRefresh');
 const statusEl=$('networkRunningStatus');
 const updatedEl=$('networkRunningUpdated');
 if(refreshButton)refreshButton.disabled=true;
 if(statusEl)statusEl.textContent='Refreshing live network information…';
 const tasks=await Promise.allSettled([
  api('/v1/status'),
  api('/v1/delays?min_minutes=10&limit=15&passenger_only=true'),
  api('/v1/cancellations?limit=15&passenger_only=true')
 ]);
 const names=['feed status','delays','cancellations'],errors=[];
 tasks.forEach((result,i)=>{
  if(result.status==='rejected'){errors.push(`${names[i]}: ${result.reason?.message||'unavailable'}`);return;}
  const body=result.value||{};
  const rows=Array.isArray(body.data)?body.data:(Array.isArray(body.results)?body.results:(Array.isArray(body)?body:[]));
  if(i===0)lastStatus=body.data||body;
  if(i===1){lastDelayRows=rows;try{console.info('[XC Network] Traini delays loaded:',rows.length,body.generated_at||'timestamp unavailable')}catch{}}
  if(i===2){lastCancellationRows=rows;try{console.info('[XC Network] Traini cancellations loaded:',rows.length)}catch{}}
 });
 try{
  renderDelays();
  renderCancellations();
  renderFeedHealth();
  renderStats();
  await checkWorkedServices();
  renderWorked();
  renderWorkedSummary();
  page.querySelectorAll('[data-collapsible-ready="1"]').forEach(x=>x._networkCountUpdate?.());
 }catch(err){errors.push(`Display update: ${err?.message||'failed'}`);}
 const now=new Date();
 if(updatedEl)updatedEl.textContent=`Updated ${now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}`;
 const total=filteredRows(lastDelayRows).length;
 const cancelled=filteredRows(lastCancellationRows).length;
 if(statusEl){
  statusEl.textContent=errors.length
   ?`Live data partially available — ${errors.join(' · ')}`
   :`Live data loaded · ${total} delayed service${total===1?'':'s'} · ${cancelled} cancellation${cancelled===1?'':'s'}`;
 }
 refreshBusy=false;
 if(refreshButton)refreshButton.disabled=false;
};
const updateNetworkLookupSummary=()=>{
 const bubble=$('networkLookupSummaryBubble');if(!bubble)return;
 let runs=[];try{runs=JSON.parse($('networkHeadcodeResults')?.dataset.runPayload||'[]')}catch{}
 if(!runs.length){bubble.hidden=true;bubble.textContent='';bubble.className='network-lookup-summary-bubble';return}
 const severe=runs.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='cancelled'||p.last_report?.off_route||(Number.isFinite(d)&&d>60)});
 const caution=runs.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return Number.isFinite(d)&&d>30});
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
 if(!/^[0-9][A-Z][0-9]{2}$/.test(code)){box.textContent='Enter a valid four-character headcode, including Zulu services such as 1Z50.';return}
 box.textContent=`Searching Traini for ${code}…`;
 try{
  const q=new URLSearchParams({headcode:code});
  if(selectedOperator()!=='ALL')q.set('operator',selectedOperator());
  const body=await api(`/v1/train?${q}`);
  const runs=(Array.isArray(body.data)?body.data:[]).filter(run=>String(run.train?.headcode||run.headcode||'').toUpperCase()===code);
  if(runs.length===0){
   box.innerHTML=`<div class="network-match-prompt"><strong>${esc(code)} was not found in the live Traini results.</strong><p>This does not mean the service is not running. It may be a Zulu headcode for a short-term alteration, alternative working or restarted service.</p><p>Check the latest operational information or try again shortly. The headcode is valid and can still be used for manual recording.</p></div>`;
   updateNetworkLookupSummary();
  }else if(runs.length>1){
   box.dataset.runPayload=JSON.stringify(runs);
   box.innerHTML=`<div class="network-match-prompt"><strong>More than one train matches ${esc(code)}.</strong><p>Select the correct service:</p>${runs.map((run,i)=>{
    const t=run.train||{},p=run.progress||{},origin=place(run.origin||t.origin),destination=place(run.destination||t.destination);
    const dep=time(p.departs||run.departs||t.departure_time||run.departure_time),arr=time(p.arrives||run.arrives||t.arrival_time||run.arrival_time);
    const op=t.operator?.name||run.operator?.name||'Operator not supplied';
    const uid=run.uid||t.uid||run.train_id||t.id||'';
    const delay=p.last_report?.delay_minutes??run.delay_minutes??'';
    const location=place(run.last_seen?.location||p.last_report?.location);
    return `<button type="button" class="network-match-option" data-network-select-run="${i}"><strong>${esc(code)} · ${esc(op)}</strong><span>${esc(origin)} → ${esc(destination)}</span><small>${dep!=='—'?'Dep '+esc(dep):''}${arr!=='—'?' · Arr '+esc(arr):''}${delay!==''?' · '+esc(delay)+' min late':''}</small><small>${uid?'Service ID '+esc(uid):''}${location&&location!=='Not available'?' · '+esc(location):''}</small></button>`;
   }).join('')}</div>`;
   updateNetworkLookupSummary();
  }else{showRuns(runs,code);}
 }catch(err){box.innerHTML=`<span class="muted">${esc(err.message||'Could not retrieve this service.')}</span>`}
};
$('networkHeadcodeInput')?.addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4)});
$('networkHeadcodeForm')?.addEventListener('submit',e=>{e.preventDefault();search($('networkHeadcodeInput').value.trim().toUpperCase())});
$('networkWorkedTrains').addEventListener('click',e=>{const b=e.target.closest('[data-network-worked]');if(!b)return;$('networkHeadcodeInput').value=b.dataset.networkWorked;search(b.dataset.networkWorked)});
$('networkHeadcodeResults')?.addEventListener('click',e=>{
 const select=e.target.closest('[data-network-select-run]');
 if(select){
  let matches=[];try{matches=JSON.parse($('networkHeadcodeResults').dataset.runPayload||'[]')}catch{}
  const chosen=matches[Number(select.dataset.networkSelectRun)];
  if(chosen){const code=String(chosen.train?.headcode||chosen.headcode||$('networkHeadcodeInput')?.value||'').toUpperCase();showRuns([chosen],code)}
  return;
 }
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
 
 refresh(true);
});
$('networkAreaFilter').addEventListener('change',()=>{renderDelays();renderCancellations();renderXcAlerts();renderWorkedSummary();});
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
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',startMonitoring,{once:true});}else{startMonitoring();}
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
   if(section.querySelector('#networkWorkedTrains'))return section.querySelectorAll('#networkWorkedTrains .network-worked-card').length;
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
   const severe=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='cancelled'||p.last_report?.off_route||(Number.isFinite(d)&&d>60)});
   const caution=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type==='finished'?false:(Number.isFinite(d)&&d>=10)});
   const orange=rows.some(run=>{const p=run.progress||{},d=Number(p.last_report?.delay_minutes);return p.type!=='cancelled'&&p.type!=='unknown'&&!p.last_report?.off_route&&d>30&&d<=60});return severe?'is-red':orange?'is-orange':caution?'is-amber':'is-green';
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
