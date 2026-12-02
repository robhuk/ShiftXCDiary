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
