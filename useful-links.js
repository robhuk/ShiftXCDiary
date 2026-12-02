(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const links=$('usefulLinksDialog'),hot=$('hotWhatGuideDialog'),buzzer=$('buzzerCodesDialog'),emergency=$('emergencyCallReminderDialog');
 if(!links||!hot)return;
 const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const open=(d)=>{if(d&&!d.open)d.showModal()};
 $('openUsefulLinks')?.addEventListener('click',()=>open(links));
 $('usefulLinksClose')?.addEventListener('click',()=>links.close());
 $('openHotWhatGuide')?.addEventListener('click',()=>open(hot));
 $('hotWhatGuideClose')?.addEventListener('click',()=>hot.close());
 $('openBuzzerCodes')?.addEventListener('click',()=>open(buzzer));
 $('buzzerCodesClose')?.addEventListener('click',()=>buzzer?.close());
 $('openEmergencyCallReminder')?.addEventListener('click',()=>open(emergency));
 $('emergencyCallReminderClose')?.addEventListener('click',()=>emergency?.close());

 const rulesDialog=$('rulesExpiryDialog'),rulesStoreKey='uk.co.crosscountry.shiftapp.rulesExpiry.v1';
 const rulesFields={rules:'rulesExamDate',pts:'ptsExamDate'};
 const parseDmy=value=>{const m=String(value||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{2})$/);if(!m)return null;const day=Number(m[1]),month=Number(m[2]),year=2000+Number(m[3]);const date=new Date(year,month-1,day,12);return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day?date:null};
 const formatDmy=date=>date.toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'});
 const expiryFor=date=>{const year=date.getFullYear()+2,month=date.getMonth(),day=date.getDate();const lastDay=new Date(year,month+1,0).getDate();return new Date(year,month,Math.min(day,lastDay),12)};
 const renderExpiry=(key)=>{const input=$(rulesFields[key]),out=$(key==='rules'?'rulesExamResult':'ptsExamResult');if(!input||!out)return;const raw=input.value.trim();if(!raw){out.textContent='Enter your last '+(key==='rules'?'Rules exam':'PTS assessment')+' date.';out.className='rules-expiry-result';return}const taken=parseDmy(raw);if(!taken){out.textContent='Enter a valid date in DD/MM/YY format.';out.className='rules-expiry-result expired';return}const expiry=expiryFor(taken),today=new Date(),todayNoon=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12),days=Math.ceil((expiry-todayNoon)/86400000);out.className='rules-expiry-result '+(days<0?'expired':days<=90?'expiring':'current');out.innerHTML='<strong>Expiry date: '+formatDmy(expiry)+'</strong><span>'+(days<0?'Expired '+Math.abs(days)+' days ago':days===0?'Expires today':days+' days remaining')+'</span>'};
 const loadRulesDates=()=>{try{const saved=JSON.parse(localStorage.getItem(rulesStoreKey)||'{}');$(rulesFields.rules).value=saved.rules||'';$(rulesFields.pts).value=saved.pts||''}catch{}};
 $('openRulesExpiry')?.addEventListener('click',()=>{loadRulesDates();renderExpiry('rules');renderExpiry('pts');open(rulesDialog)});
 $('rulesExpiryClose')?.addEventListener('click',()=>rulesDialog?.close());
 Object.entries(rulesFields).forEach(([key,id])=>$(id)?.addEventListener('input',()=>{const el=$(id);el.value=el.value.replace(/[^0-9/]/g,'').slice(0,8);renderExpiry(key)}));
 $('rulesExpirySave')?.addEventListener('click',()=>{let invalid=false;for(const [key,id] of Object.entries(rulesFields)){const value=$(id).value.trim();if(value&&!parseDmy(value)){renderExpiry(key);invalid=true}}if(invalid){$('rulesExpiryStatus').textContent='Please correct the invalid date(s) before saving.';return}const value={rules:$('rulesExamDate').value.trim(),pts:$('ptsExamDate').value.trim()};localStorage.setItem(rulesStoreKey,JSON.stringify(value));$('rulesExpiryStatus').textContent='Rules and PTS dates saved on this device.';renderExpiry('rules');renderExpiry('pts')});
 $('rulesExpiryClear')?.addEventListener('click',()=>{if(!confirm('Clear both saved Rules and PTS dates?'))return;$('rulesExamDate').value='';$('ptsExamDate').value='';localStorage.removeItem(rulesStoreKey);renderExpiry('rules');renderExpiry('pts');$('rulesExpiryStatus').textContent='Saved dates cleared.';checkRulesExpiryAlerts()});

 // In-app reminders are independently dismissible at six and three months.
 // Dismissal is tied to the exact assessment date, so entering a new date resets it.
 const alertStoreKey='uk.co.crosscountry.shiftapp.rulesExpiryAlerts.v1';
 const addMonths=(date,months)=>{const d=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);const targetMonth=d.getMonth()+months;const last=new Date(d.getFullYear(),targetMonth+1,0).getDate();return new Date(d.getFullYear(),targetMonth,Math.min(d.getDate(),last),12)};
 const alertDialog=$('rulesExpiryAlertDialog');let pendingExpiryAlert=null;
 const getDismissals=()=>{try{return JSON.parse(localStorage.getItem(alertStoreKey)||'{}')}catch{return {}}};
 const checkRulesExpiryAlerts=()=>{
  if(!alertDialog||alertDialog.open)return;
  let saved={};try{saved=JSON.parse(localStorage.getItem(rulesStoreKey)||'{}')}catch{}
  const today=new Date(),todayNoon=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12),dismissed=getDismissals(),due=[];
  for(const key of ['rules','pts']){
   const raw=String(saved[key]||'').trim(),taken=parseDmy(raw);if(!taken)continue;
   const expiry=expiryFor(taken),remaining=Math.ceil((expiry-todayNoon)/86400000);if(remaining<0)continue;
   const stage=expiry<=addMonths(todayNoon,3) ? '3m' : expiry<=addMonths(todayNoon,6) ? '6m' : '';
   if(!stage)continue;
   const id=key+'|'+raw+'|'+stage;if(dismissed[id])continue;
   due.push({key,raw,stage,expiry,remaining,id});
  }
  if(!due.length)return;
  due.sort((a,b)=>a.remaining-b.remaining);pendingExpiryAlert=due[0];
  const label=pendingExpiryAlert.key==='rules'?'Rules exam':'PTS assessment',months=pendingExpiryAlert.stage==='3m'?'3 months':'6 months';
  $('rulesExpiryAlertContent').innerHTML='<p><strong>'+label+'</strong> is approaching expiry.</p><p>Expiry date: <strong>'+formatDmy(pendingExpiryAlert.expiry)+'</strong></p><p>'+pendingExpiryAlert.remaining+' days remaining. This is your '+months+' reminder.</p><p class="muted">Check your current competency status with the relevant company records or training team.</p>';
  alertDialog.showModal();
 };
 $('rulesExpiryAlertDismiss')?.addEventListener('click',()=>{if(pendingExpiryAlert){const d=getDismissals();d[pendingExpiryAlert.id]=true;localStorage.setItem(alertStoreKey,JSON.stringify(d));}alertDialog.close();pendingExpiryAlert=null;setTimeout(checkRulesExpiryAlerts,250);});
 $('rulesExpiryAlertView')?.addEventListener('click',()=>{alertDialog.close();pendingExpiryAlert=null;loadRulesDates();renderExpiry('rules');renderExpiry('pts');open(rulesDialog)});
 $('rulesExpirySave')?.addEventListener('click',()=>{setTimeout(checkRulesExpiryAlerts,0)});
 checkRulesExpiryAlerts();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkRulesExpiryAlerts()});

 const btpDialog=$('btpSmsGeneratorDialog'),btpForm=$('btpSmsGeneratorForm');
 const btpFields=['btpSmsHeadcode','btpSmsOriginTime','btpSmsRoute','btpSmsNextTime','btpSmsNextStop','btpSmsLate','btpSmsLateMinutes','btpSmsIssue'];
 const btpVal=id=>$(id)?.value?.trim()||'';
 const btpMessage=()=>{
  const head=btpVal('btpSmsHeadcode').toUpperCase(),origin=btpVal('btpSmsOriginTime'),route=btpVal('btpSmsRoute'),nextTime=btpVal('btpSmsNextTime'),nextStop=btpVal('btpSmsNextStop'),issue=btpVal('btpSmsIssue');
  const late=$('btpSmsLate')?.checked,minutes=btpVal('btpSmsLateMinutes');
  return `I am rail staff on XC ${head}, the ${origin} ${route}. My next stop is ${nextTime} at ${nextStop}.${late?` This train is running approximately ${minutes||'XX'} minutes late.`:''} I require police attendance due to ${issue}.`;
 };
 const updateBtpPreview=()=>{const preview=$('btpSmsPreview');if(preview)preview.textContent=btpMessage();};
 $('openBtpSmsGenerator')?.addEventListener('click',()=>{open(btpDialog);updateBtpPreview();});
 const closeBtp=()=>btpDialog?.close();
 $('btpSmsClose')?.addEventListener('click',closeBtp);$('btpSmsCancel')?.addEventListener('click',closeBtp);
 btpFields.forEach(id=>$(id)?.addEventListener('input',()=>{if(id==='btpSmsHeadcode')$(id).value=$(id).value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4);updateBtpPreview();}));
 $('btpSmsLate')?.addEventListener('change',()=>{$('btpSmsLateMinutesWrap').hidden=!$('btpSmsLate').checked;$('btpSmsLateMinutes').required=$('btpSmsLate').checked;updateBtpPreview();});
 $('btpSmsOpenMessages')?.addEventListener('click',()=>{
  if(!btpForm?.reportValidity())return;
  const late=$('btpSmsLate').checked,minutes=btpVal('btpSmsLateMinutes');
  if(late&&(!/^\d+$/.test(minutes)||Number(minutes)<1)){alert('Enter the number of minutes the train is late.');$('btpSmsLateMinutes').focus();return;}
  const message=btpMessage();
  const isiOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const separator=isiOS?'&':'?';
  window.location.href=`sms:61016${separator}body=${encodeURIComponent(message)}`;
 });

 const internal=(button,target)=>$(button)?.addEventListener('click',()=>{links.close();$(target)?.click()});
 internal('usefulStationLookup','openStationLookup');
 internal('usefulHeadcodeLookup','openHeadcodeLookup');
 internal('usefulTrainsNearMe','openTrainsNearMe');
})();
