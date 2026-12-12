(()=>{'use strict';
const APP_ID='uk.co.crosscountry.shiftapp', VERSION='1.3.535', STORE='uk.co.crosscountry.shiftapp.shiftdata.v1', UPDATE_CHECK_KEY='uk.co.crosscountry.shiftapp.lastUpdateCheck';
const CUSTOMER_SERVICE_STORE='feedbackIncidentLog.v1';
function getCustomerServiceEntries(){try{const value=JSON.parse(localStorage.getItem(CUSTOMER_SERVICE_STORE)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
const $=id=>document.getElementById(id);
// Reliable early handler for the Trains section Add train control.
// Capture the click before later page handlers; initialise and open the dialog once.
document.addEventListener('click',event=>{
 const button=event.target?.closest?.('#addTrain');
 if(!button)return;
 event.preventDefault();event.stopImmediatePropagation();
 const dialog=$('trainDialog'),form=$('trainForm');
 if(!dialog||!form){console.error('Add train: train dialog or form is missing');return}
 if(dialog.open)return;
 try{
  editingTrainIndex=null;form.reset();
  const heading=dialog.querySelector('.dialoghead h2');if(heading)heading.textContent='Add train';
  const submit=$('trainSubmit');if(submit)submit.textContent='Add train';
  if(typeof updateUnitFields==='function')updateUnitFields();
  const job=String($('shiftJobNumber')?.value||'').trim().toUpperCase();
  if(['REFRESH','ROUTES','OTHER'].includes(job)&&$('trainCode'))$('trainCode').value='N/A';
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  $('trainCode')?.focus({preventScroll:true});
 }catch(error){console.error('Unable to open Add train dialog',error);try{dialog.showModal()}catch{}}
},true);
const DEFAULT_COMMISSION_RATES={perScan:0.02,salesPercent:6};
const COMMISSION_RATE_KEY='uk.co.crosscountry.shiftapp.commissionRates';
const CALENDAR_CODES_KEY='uk.co.crosscountry.shiftapp.calendarCodes.v1';
const LEAVE_TIMES_KEY='uk.co.crosscountry.shiftapp.leaveScheduledTimes.v1';
function getLeaveScheduledTimes(){try{return JSON.parse(localStorage.getItem(LEAVE_TIMES_KEY)||'{}')}catch{return {}}}
let leaveScheduledTimes=getLeaveScheduledTimes();
const SB_HOURS_KEY='uk.co.crosscountry.shiftapp.safetyBriefHours.v1';
function getSafetyBriefHours(){try{return JSON.parse(localStorage.getItem(SB_HOURS_KEY)||'{}')}catch{return {}}}
let safetyBriefHours=getSafetyBriefHours();
function getCalendarCodes(){try{return JSON.parse(localStorage.getItem(CALENDAR_CODES_KEY)||'{}')}catch{return {}}}
let calendarCodes=getCalendarCodes();
const DEFAULT_PAY_RATES={weekday:22.62,sunday:40.70};
const PAY_RATE_KEY='uk.co.crosscountry.shiftapp.hourlyPayRates';
const DEFAULT_SPARE_TERM_LENGTH='08:40';
const SPARE_TERM_LENGTH_KEY='uk.co.crosscountry.shiftapp.averageSpareTermLength';
function getSpareTermLength(){const value=localStorage.getItem(SPARE_TERM_LENGTH_KEY)||DEFAULT_SPARE_TERM_LENGTH;return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)?value:DEFAULT_SPARE_TERM_LENGTH}
function spareTermHours(){const [h,m]=getSpareTermLength().split(':').map(Number);return h+m/60}
const DEFAULT_ANNUAL_BASIC_SALARY=42778.51;
const ANNUAL_BASIC_SALARY_KEY='uk.co.crosscountry.shiftapp.annualBasicSalary';
function getAnnualBasicSalary(){const value=Number(localStorage.getItem(ANNUAL_BASIC_SALARY_KEY));return Number.isFinite(value)&&value>=0?value:DEFAULT_ANNUAL_BASIC_SALARY;}
function getPayRates(){try{return {...DEFAULT_PAY_RATES,...JSON.parse(localStorage.getItem(PAY_RATE_KEY)||'{}')}}catch{return {...DEFAULT_PAY_RATES}}}
function getCommissionRates(){try{return {...DEFAULT_COMMISSION_RATES,...JSON.parse(localStorage.getItem(COMMISSION_RATE_KEY)||'{}')}}catch{return {...DEFAULT_COMMISSION_RATES}}}
const DEFAULT_DIVERSION_ROUTES=['Adwick','Barnsley','Beighton','Erewash','Lichfield (Cross City)','Newcastle HLB','Newcastle Forth Banks','Newcastle Bridges Loop','Rotherham','S&K (Swinton & Knottingley)','Whitacre / Coleshill PW / Kingsbury Slow'];
const state={trains:[],entries:[],diversionRoutes:[...DEFAULT_DIVERSION_ROUTES],archivedShifts:[],deletedArchiveIds:[]};window.getWorkedTrainsForDepartures=()=>({trains:Array.isArray(state.trains)?JSON.parse(JSON.stringify(state.trains)):[],date:$('shiftDate')?.value||''});
let stationNameByCrs={};
const stationDirectoryReady=fetch('./stations.json').then(r=>r.ok?r.json():[]).then(rows=>{stationNameByCrs=Object.fromEntries((Array.isArray(rows)?rows:[]).map(x=>[String(x.code||'').toUpperCase(),String(x.name||'')]).filter(x=>x[0]&&x[1]));const list=document.getElementById('workedStationCrsOptions');if(list)list.innerHTML=Object.entries(stationNameByCrs).sort((a,b)=>a[0].localeCompare(b[0])).map(([code,name])=>`<option value="${code}">${name}</option>`).join('');return stationNameByCrs}).catch(()=>stationNameByCrs);
const stationLabelFromCrs=code=>{const crs=String(code||'').toUpperCase();return crs?`${stationNameByCrs[crs]||crs} [${crs}]`:''};
const stationCrsFromName=name=>{const target=String(name||'').trim().toLowerCase();const row=Object.entries(stationNameByCrs).find(([,value])=>value.trim().toLowerCase()===target);return row?.[0]||''};
const trainCrsRoute=t=>{const resolve=(raw,fallback)=>{const value=String(raw||'').trim(),code=value.toUpperCase();if(/^[A-Z]{3}$/.test(code)&&stationNameByCrs[code])return code;return stationCrsFromName(value)||String(fallback||'').trim().toUpperCase()};const from=resolve(t?.workFromCrs||t?.workFromName,t?.trainiac?.originCrs),to=resolve(t?.workToCrs||t?.workToName,t?.trainiac?.destinationCrs||stationCrsFromName(t?.trainiac?.destination));return stationNameByCrs[from]&&stationNameByCrs[to]?`${from} → ${to}`:''};


const TRACKED_SERVICES_KEY='uk.co.crosscountry.shiftapp.trackedServices.v1';
function readTrackedServices(){try{const value=JSON.parse(localStorage.getItem(TRACKED_SERVICES_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
let trackedServices=readTrackedServices();
function saveTrackedServices(){localStorage.setItem(TRACKED_SERVICES_KEY,JSON.stringify(trackedServices))}

let editingTrainIndex=null, editingEntryIndex=null, editingIncidentUpdateIndex=null, editingIncidentUpdateParentIndex=null, archiveViewEntries=[];
let archiveEditingRecord=null, archiveActiveState=null, archiveRecordBackup=null, selectedArchiveRecordId='', selectedArchiveEntryActionIndex=-1;
let archiveCalendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let selectedArchiveDate='';
let ticketCustomOperator='', ticketCustomReason='', ticketCustomTarget='';
let originalShiftHours=null;
const nowLocal=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const stamp=()=>new Date().toISOString();
function archiveTimestamp(reference){const now=new Date(),base=String(reference||'').slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(base)){const time=[now.getHours(),now.getMinutes(),now.getSeconds()].map(v=>String(v).padStart(2,'0'));return new Date(`${base}T${time.join(':')}`).toISOString()}return stamp()}
const fmt=iso=>{const d=new Date(iso);return Number.isNaN(d.getTime())?'Unknown time':d.toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})};
const cleanHead=v=>String(v||'').toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4);
const needsUnit=activity=>!/(PASS|TAXI)/i.test(String(activity||''));
const isCancelledTrain=t=>[t?.unit,t?.unit2].some(v=>String(v??'').trim().toLowerCase()==='cancelled');
const unitValueText=t=>[t?.unit,t?.unit2].filter(v=>String(v??'').trim()).join(' + ')||'Not recorded';
const unitText=t=>{if(!needsUnit(t.from))return '';const value=esc(unitValueText(t));return isCancelledTrain(t)?value:`Unit ${value}`};
const cancellationReasonText=t=>String(t?.cancellationReason||'').trim();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=msg=>{$('status').textContent=msg};
let confirmResolver=null;
function customConfirm({title='Please confirm',message='Are you sure?',accept='Confirm',danger=true}={}){return new Promise(resolve=>{confirmResolver=resolve;$('confirmTitle').textContent=title;$('confirmMessage').textContent=message;$('confirmAccept').textContent=accept;$('confirmAccept').className=danger?'danger':'primary';$('confirmDialog').showModal();$('confirmCancel').focus()})}
function finishConfirm(value){if(!$('confirmDialog').open)return;$('confirmDialog').close();const done=confirmResolver;confirmResolver=null;if(done)done(value)}
$('confirmAccept').addEventListener('click',()=>finishConfirm(true));$('confirmCancel').addEventListener('click',()=>finishConfirm(false));$('confirmClose').addEventListener('click',()=>finishConfirm(false));$('confirmDialog').addEventListener('cancel',e=>{e.preventDefault();finishConfirm(false)});
let delayClassificationResolver=null;
function chooseDelayClassification(){return new Promise(resolve=>{delayClassificationResolver=resolve;$('delayClassificationDialog').showModal();$('delayClassificationDialog').querySelector('[data-delay-classification="NEW"]').focus()})}
function finishDelayClassification(value){const dlg=$('delayClassificationDialog');if(dlg.open)dlg.close();const done=delayClassificationResolver;delayClassificationResolver=null;if(done)done(value)}
document.querySelectorAll('[data-delay-classification]').forEach(button=>button.addEventListener('click',()=>finishDelayClassification(button.dataset.delayClassification)));
$('delayClassificationCancel').addEventListener('click',()=>finishDelayClassification(null));$('delayClassificationClose').addEventListener('click',()=>finishDelayClassification(null));$('delayClassificationDialog').addEventListener('cancel',e=>{e.preventDefault();finishDelayClassification(null)});
let cancellationReasonResolver=null;
function finishCancellationReason(value){const dlg=$('cancellationReasonDialog');if(dlg.open)dlg.close();const done=cancellationReasonResolver;cancellationReasonResolver=null;if(done)done(value)}
function chooseCancellationReason(existing=''){return new Promise(resolve=>{cancellationReasonResolver=resolve;const select=$('cancellationReasonSelect'),other=$('cancellationReasonOther'),wrap=$('cancellationReasonOtherWrap');select.value=existing&&[...select.options].some(o=>o.value===existing)?existing:(existing?'Other':'');other.value=existing&&select.value==='Other'?existing:'';wrap.classList.toggle('hidden',select.value!=='Other');select.onchange=()=>{wrap.classList.toggle('hidden',select.value!=='Other');other.required=select.value==='Other';if(select.value==='Other')other.focus()};other.required=select.value==='Other';$('cancellationReasonDialog').showModal();select.focus()})}
$('cancellationReasonForm').addEventListener('submit',e=>{e.preventDefault();const selected=$('cancellationReasonSelect').value,other=$('cancellationReasonOther').value.trim();if(!selected){$('cancellationReasonSelect').focus();return}if(selected==='Other'&&!other){$('cancellationReasonOther').focus();return}finishCancellationReason(selected==='Other'?other:selected)});
$('cancellationReasonCancel').addEventListener('click',()=>finishCancellationReason(null));$('cancellationReasonClose').addEventListener('click',()=>finishCancellationReason(null));$('cancellationReasonDialog').addEventListener('cancel',e=>{e.preventDefault();finishCancellationReason(null)});
// Live CrossCountry clock: Europe/London handles GMT/BST transitions automatically.
function ledDigits(value){
 return String(value).split('').map(n=>'<span class="led-digit">'+n+'</span>').join('');
}
function updateClock(){
 const now=new Date(), parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now);
 const part=type=>parts.find(x=>x.type===type)?.value||'00';
 $('clockHours').innerHTML=ledDigits(part('hour'));$('clockMinutes').innerHTML=ledDigits(part('minute'));const seconds=Number(part('second'));$('clockSeconds').innerHTML=ledDigits(String(seconds).padStart(2,'0'));$('clockSeconds').classList.remove('seconds-red','seconds-orange','seconds-green');$('clockSeconds').classList.add(seconds<=10?'seconds-red':seconds<=19?'seconds-orange':'seconds-green');
 $('clockDate').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'long',day:'2-digit',month:'long',year:'numeric'}).format(now).toUpperCase();
 const zone=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',timeZoneName:'short'}).formatToParts(now).find(x=>x.type==='timeZoneName')?.value||'UK TIME';
 $('clockZone').textContent=zone;
}
updateClock();window.setInterval(updateClock,250);
$('shiftDate').value=nowLocal();
if($('version'))$('version').textContent='v'+VERSION;
function currentShiftSnapshot(){return {appId:APP_ID,version:VERSION,commissionRates:getCommissionRates(),payRates:getPayRates(),annualBasicSalary:getAnnualBasicSalary(),spareTermLength:getSpareTermLength(),shift:{date:$('shiftDate').value,jobNumber:$('shiftJobNumber').value.trim(),bookOn:$('bookOn').value,bookOff:$('bookOff').value,originalShiftHours,notes:$('shiftNotes').value,rdw:$('shiftIsRDW').checked},trains:state.trains,entries:state.entries,diversionRoutes:state.diversionRoutes,calendarCodes,leaveScheduledTimes,safetyBriefHours,updatedAt:stamp()}}
function snapshot(){return {...currentShiftSnapshot(),archivedShifts:state.archivedShifts,deletedArchiveIds:state.deletedArchiveIds,customerServiceEntries:getCustomerServiceEntries()}}
function hasCurrentShiftData(s=currentShiftSnapshot()){return !!(s.shift?.jobNumber||s.shift?.bookOn||s.shift?.bookOff||s.shift?.notes||s.trains?.length||s.entries?.length)}
function archiveRecord(s,reason='manual'){const copy=JSON.parse(JSON.stringify(s));return {...copy,archiveId:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2)),archivedAt:stamp(),archiveReason:reason}}
function stableArchiveId(record){if(record?.archiveId)return String(record.archiveId);const source=JSON.stringify({shift:record?.shift||{},trains:record?.trains||[],entries:record?.entries||[],archivedAt:record?.archivedAt||''});let hash=2166136261;for(let i=0;i<source.length;i++){hash^=source.charCodeAt(i);hash=Math.imul(hash,16777619)}return 'legacy-'+(hash>>>0).toString(16)}
function mergeArchiveRecords(existing=[],incoming=[],deletedIds=[]){const deleted=new Set(deletedIds||[]),map=new Map();for(const raw of [...(existing||[]),...(incoming||[])]){if(!raw||typeof raw!=='object')continue;const id=stableArchiveId(raw);if(deleted.has(id))continue;const record=raw.archiveId?raw:{...raw,archiveId:id};const old=map.get(id);if(!old||String(record.updatedAt||record.archivedAt||'')>=String(old.updatedAt||old.archivedAt||''))map.set(id,record)}return [...map.values()]}
function shiftContentKey(s){return JSON.stringify({shift:s?.shift||{},trains:s?.trains||[],entries:s?.entries||[],diversionRoutes:s?.diversionRoutes||[]})}
function hasArchivedCopyOf(s,excludeArchiveId=''){const key=shiftContentKey(s);return state.archivedShifts.some(item=>item.archiveId!==excludeArchiveId&&shiftContentKey(item)===key)}
function applyCurrentShift(s){if(Array.isArray(s.customerServiceEntries))localStorage.setItem(CUSTOMER_SERVICE_STORE,JSON.stringify(s.customerServiceEntries));if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(s.spareTermLength||'')))localStorage.setItem(SPARE_TERM_LENGTH_KEY,s.spareTermLength);if(Number.isFinite(Number(s.annualBasicSalary))&&Number(s.annualBasicSalary)>=0)localStorage.setItem(ANNUAL_BASIC_SALARY_KEY,String(Number(s.annualBasicSalary)));if(s.calendarCodes&&typeof s.calendarCodes==='object'){calendarCodes=s.calendarCodes;localStorage.setItem(CALENDAR_CODES_KEY,JSON.stringify(calendarCodes))}if(s.leaveScheduledTimes&&typeof s.leaveScheduledTimes==='object'){leaveScheduledTimes=s.leaveScheduledTimes;localStorage.setItem(LEAVE_TIMES_KEY,JSON.stringify(leaveScheduledTimes))}if(s.safetyBriefHours&&typeof s.safetyBriefHours==='object'){safetyBriefHours=s.safetyBriefHours;localStorage.setItem(SB_HOURS_KEY,JSON.stringify(safetyBriefHours))}if(s.payRates&&Number.isFinite(Number(s.payRates.weekday))&&Number.isFinite(Number(s.payRates.sunday)))localStorage.setItem(PAY_RATE_KEY,JSON.stringify({weekday:Number(s.payRates.weekday),sunday:Number(s.payRates.sunday)}));if(s.commissionRates&&Number.isFinite(Number(s.commissionRates.perScan))&&Number.isFinite(Number(s.commissionRates.salesPercent)))localStorage.setItem(COMMISSION_RATE_KEY,JSON.stringify({perScan:Number(s.commissionRates.perScan),salesPercent:Number(s.commissionRates.salesPercent)}));$('shiftDate').value=s.shift?.date||nowLocal();$('shiftJobNumber').value=s.shift?.jobNumber||s.shift?.headcode||'';originalShiftHours=Number.isFinite(Number(s.shift?.originalShiftHours))&&Number(s.shift?.originalShiftHours)>0?Number(s.shift.originalShiftHours):null;$('shiftNotes').value=s.shift?.notes||'';$('shiftIsRDW').checked=!!s.shift?.rdw;$('bookOn').value=s.shift?.bookOn||'';$('bookOff').value=s.shift?.bookOff||'';updateOriginalShiftHoursLine();updateShiftJobNumberStyle();updateShiftLength();state.trains=Array.isArray(s.trains)?JSON.parse(JSON.stringify(s.trains)):[];state.entries=Array.isArray(s.entries)?JSON.parse(JSON.stringify(s.entries)):[];state.entries.forEach(e=>{if(e?.type==='Passenger Counts'&&typeof e.text==='string')e.text=e.text.replace(/Applies to:/gi,'Train portion:')});state.diversionRoutes=Array.isArray(s.diversionRoutes)?[...new Set([...DEFAULT_DIVERSION_ROUTES,...s.diversionRoutes.filter(r=>r!=='Newcastle Bridges – KEB East to South Jn')])]:[...DEFAULT_DIVERSION_ROUTES]}

// Local-only dated archive backups. No Google Drive, OAuth or remote backup service.
const LOCAL_BACKUP_DB='xc-shiftapp-local-backups';
const LOCAL_BACKUP_STORE='handles';
const LOCAL_BACKUP_HANDLE_KEY='backup-directory';
let localBackupDirectory=null, localBackupBusy=false;
function backupStatus(message,badge='Local files'){
  const status=$('localBackupStatus'),tag=$('localBackupBadge');
  if(status)status.textContent=message;
  if(tag)tag.textContent=badge;
}
function openBackupHandleDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(LOCAL_BACKUP_DB,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(LOCAL_BACKUP_STORE))req.result.createObjectStore(LOCAL_BACKUP_STORE)};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function storeBackupDirectoryHandle(handle){
  const db=await openBackupHandleDB();
  await new Promise((resolve,reject)=>{const tx=db.transaction(LOCAL_BACKUP_STORE,'readwrite');tx.objectStore(LOCAL_BACKUP_STORE).put(handle,LOCAL_BACKUP_HANDLE_KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
  db.close();
}
async function testLocalStorageAccess(){
  const key='__xc_shiftapp_selfcheck_'+Date.now()+'_'+Math.random().toString(36).slice(2);
  try{localStorage.setItem(key,'ok');const valid=localStorage.getItem(key)==='ok';localStorage.removeItem(key);return valid}
  catch(err){try{localStorage.removeItem(key)}catch{};throw new Error('Device storage is blocked or full. Your existing diary data has not been changed.')}
}
async function testBackupFolderWriteAccess(handle){
  const testName='.xc-shiftapp-access-check-'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.tmp';
  let created=false;
  try{
    const file=await handle.getFileHandle(testName,{create:true});created=true;
    const writer=await file.createWritable();await writer.write('XC Shift App permission check');await writer.close();
    await handle.removeEntry(testName);created=false;
    return true;
  }catch(err){
    if(created){try{await handle.removeEntry(testName)}catch(cleanupError){console.warn('Could not remove the temporary permission-check file',cleanupError)}}
    throw new Error('Folder access is available, but the app could not complete a safe test write. Reconnect folder access or choose the folder again.');
  }
}
async function runStorageSelfCheck(){
  await testLocalStorageAccess();
  await openBackupHandleDB().then(db=>db.close());
  return true;
}
async function loadBackupDirectoryHandle(){
  try{
    await runStorageSelfCheck();
    const db=await openBackupHandleDB();
    const handle=await new Promise((resolve,reject)=>{const tx=db.transaction(LOCAL_BACKUP_STORE,'readonly');const req=tx.objectStore(LOCAL_BACKUP_STORE).get(LOCAL_BACKUP_HANDLE_KEY);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});
    db.close();localBackupDirectory=handle;
    if(!handle){backupStatus('Device storage check passed. No automatic backup folder has been selected; local diary saving is ready.','Local ready');return}
    let permission='prompt';try{permission=await handle.queryPermission({mode:'readwrite'})}catch{}
    if(permission==='granted'){
      await testBackupFolderWriteAccess(handle);
      backupStatus('Self-check passed: device storage and backup-folder writing are available.','Ready');
    }else{
      backupStatus('Self-check: device storage is ready, but backup-folder permission needs restoring. Tap Enable access below; your saved folder should be reused.','Action required');
      const section=document.querySelector('.backup-section.local-backup-section');
      if(section)section.open=true;
      const settings=$('driveBackupDialog');
      if(settings&&!settings.open){try{settings.showModal()}catch{}}
    }
  }catch(err){
    console.warn('XC Shift App storage self-check failed',err);
    backupStatus(err.message||'Storage self-check failed. Check device storage settings.','Check failed');
    const section=document.querySelector('.backup-section.local-backup-section');
    if(section)section.open=true;
    const settings=$('driveBackupDialog');
    if(settings&&!settings.open){try{settings.showModal()}catch{}}
  }
}
function localDateParts(value){
  const raw=String(value||'');
  let y,m,d;
  let match=raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(match){[,y,m,d]=match}
  else {match=raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(match){d=match[1];m=match[2];y=match[3]}}
  if(!y){const now=new Date();y=String(now.getFullYear());m=String(now.getMonth()+1).padStart(2,'0');d=String(now.getDate()).padStart(2,'0')}
  return {year:y,month:m,day:d,filename:`${d}_${m}_${y.slice(-2)}.json`,iso:`${y}-${m}-${d}`};
}
function archiveDateGroups(){
  const groups=new Map();
  for(const record of (state.archivedShifts||[])){
    const p=localDateParts(record.shift?.date),list=groups.get(p.iso)||[];
    list.push(record);groups.set(p.iso,list);
  }
  return groups;
}
async function getBackupRoot(){
  if(!localBackupDirectory)throw new Error('Choose a backup folder first.');
  const permission=await localBackupDirectory.queryPermission({mode:'readwrite'});
  if(permission!=='granted')throw new Error('Folder access needs restoring. Tap Reconnect folder access.');
  return await localBackupDirectory.getDirectoryHandle('XC Shift App Backups',{create:true});
}
function cumulativeBackupRecords(){
 const records=mergeArchiveRecords([],state.archivedShifts||[],state.deletedArchiveIds||[]);
 const active=currentShiftSnapshot();
 if(hasCurrentShiftData(active)&&!records.some(r=>shiftContentKey(r)===shiftContentKey(active))){
  const date=String(active.shift?.date||nowLocal()).slice(0,10);
  const job=String(active.shift?.jobNumber||'').trim().replace(/[^A-Za-z0-9_-]/g,'_')||'UNNUMBERED';
  records.push({...JSON.parse(JSON.stringify(active)),archiveId:`active-${date}-${job}`,archivedAt:stamp(),archiveReason:'cumulative-local-backup'});
 }
 return mergeArchiveRecords([],records,state.deletedArchiveIds||[]);
}
async function writeArchiveFiles(){
  if(localBackupBusy)return;
  if(!localBackupDirectory){backupStatus('Choose a folder in the Android Files app to start dated backups.','Folder needed');return}
  localBackupBusy=true;
  try{
    const rootHandle=await getBackupRoot();
    const records=cumulativeBackupRecords();
    if(!records.length){backupStatus('There are no saved shifts to back up yet.','Nothing to save');return}
    const iso=String(currentShiftSnapshot().shift?.date||nowLocal()).slice(0,10);
    const p=localDateParts(iso),year=await rootHandle.getDirectoryHandle(p.year,{create:true}),month=await year.getDirectoryHandle(p.month,{create:true});
    const file=await month.getFileHandle(p.filename,{create:true}),stream=await file.createWritable();
    const payload={appId:APP_ID,backupType:'XC Shift App cumulative local backup',date:iso,exportedAt:new Date().toISOString(),archivedShifts:records,deletedArchiveIds:state.deletedArchiveIds||[]};
    await stream.write(JSON.stringify(payload,null,2));await stream.close();
    backupStatus(`${records.length} shift record(s) saved cumulatively in ${p.filename}. Previous days are retained in this backup.`, 'Saved');
  }catch(err){console.warn('Local archive backup failed',err);backupStatus(err.message||'Could not save local backup files.','Needs attention')}
  finally{localBackupBusy=false}
}
function queueLocalArchiveBackup(){
  if(!localBackupDirectory)return;
  clearTimeout(window.__xcLocalBackupTimer);
  window.__xcLocalBackupTimer=setTimeout(async()=>{try{if(await localBackupDirectory.queryPermission({mode:'readwrite'})==='granted')await writeArchiveFiles();}catch(err){console.warn('Automatic folder backup is waiting for permission',err)}},900);
}
async function reconnectLocalBackupFolder(){
  if(!localBackupDirectory){backupStatus('No saved folder reference was found. Choose backup folder once to set it up.','Folder needed');return}
  try{const permission=await localBackupDirectory.requestPermission({mode:'readwrite'});if(permission!=='granted')throw new Error('Android did not grant folder access. Try again or choose the folder again.');await testBackupFolderWriteAccess(localBackupDirectory);backupStatus('Folder access restored and the safe write test passed. Saving archived shifts…','Connected');await writeArchiveFiles()}catch(err){backupStatus(err.message||'Could not restore folder access.','Needs attention')}
}
async function chooseLocalBackupFolder(){
  if(!window.showDirectoryPicker){backupStatus('This browser does not support folder saving. Open the PWA in a compatible browser with folder access, or use Export backup files.','Not supported');return}
  try{
    const handle=await window.showDirectoryPicker({id:'xc-shiftapp-backup-folder',mode:'readwrite'});
    const permission=await handle.requestPermission({mode:'readwrite'});
    if(permission!=='granted')throw new Error('Folder permission was not granted.');
    localBackupDirectory=handle;await storeBackupDirectoryHandle(handle);
    backupStatus('Folder selected. Saving your archived shifts now…','Folder selected');
    await writeArchiveFiles();
  }catch(err){if(err.name!=='AbortError')backupStatus(err.message||'Could not select the backup folder.','Error')}
}
async function exportLocalBackupFiles(){
  const records=cumulativeBackupRecords();
  if(!records.length){backupStatus('There are no saved shifts to export yet.','Nothing to export');return}
  const iso=String(currentShiftSnapshot().shift?.date||nowLocal()).slice(0,10),p=localDateParts(iso);
  const payload={appId:APP_ID,backupType:'XC Shift App cumulative local backup',date:iso,exportedAt:new Date().toISOString(),archivedShifts:records,deletedArchiveIds:state.deletedArchiveIds||[]};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=`${p.filename.replace('.json','')}_CUMULATIVE.json`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  backupStatus(`${records.length} shift record(s) exported in one cumulative JSON file.`, 'Downloaded');
}
async function importLocalBackupFile(file){
  if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(!data||data.appId!==APP_ID||!Array.isArray(data.archivedShifts))throw new Error('This is not a valid XC Shift App archived-day JSON backup.');
    const imported=data.archivedShifts.filter(record=>record&&typeof record==='object'&&record.shift&&typeof record.shift==='object');
    if(!imported.length)throw new Error('The JSON backup does not contain any archived shift records.');
    const previous=state.archivedShifts.slice();
    state.archivedShifts=mergeArchiveRecords(state.archivedShifts,imported,state.deletedArchiveIds);
    if(!persist(true,true)){state.archivedShifts=previous;throw new Error('Imported backup could not be saved to this device.')}
    renderArchivedShifts();
    backupStatus(`${imported.length} archived shift record(s) imported from ${file.name}. Existing records were retained.`, 'Import complete');
  }catch(err){backupStatus(err.message||'Could not import the selected JSON backup.','Import failed')}
  finally{const input=$('localBackupFileInput');if(input)input.value=''}
}
async function importLocalBackupFolder(){
  if(!window.showDirectoryPicker){
    backupStatus('Folder restore is not supported by this browser. Open the PWA in a compatible browser with folder access, or use Export backup files.','Not supported');
    return;
  }
  try{
    const picked=await window.showDirectoryPicker({id:'xc-shiftapp-import-folder',mode:'read'});
    let root=picked;
    // Accept either the XC Shift App Backups folder itself or its parent folder.
    try{root=await picked.getDirectoryHandle('XC Shift App Backups')}catch{}
    const filesFound=[];
    async function scanDirectory(directory){
      for await(const [name,handle] of directory.entries()){
        if(handle.kind==='directory'){
          await scanDirectory(handle);
        }else if(handle.kind==='file'&&/\.json$/i.test(name)){
          filesFound.push({name,handle});
        }
      }
    }
    await scanDirectory(root);
    const imported=[];
    const importedDeletedIds=[];
    let validFiles=0, invalidFiles=0;
    for(const item of filesFound){
      try{
        const data=JSON.parse(await (await item.handle.getFile()).text());
        if(data?.appId!==APP_ID||!Array.isArray(data.archivedShifts))continue;
        const records=data.archivedShifts.filter(record=>record&&typeof record==='object'&&record.shift&&typeof record.shift==='object');
        if(!records.length)continue;
        validFiles++;
        imported.push(...records);
        if(Array.isArray(data.deletedArchiveIds))importedDeletedIds.push(...data.deletedArchiveIds.filter(x=>typeof x==='string'));
      }catch(err){
        invalidFiles++;
        console.warn('Skipping unreadable local backup file',item.name,err);
      }
    }
    if(!imported.length){
      backupStatus(`No valid XC Shift App backups were found. Checked ${filesFound.length} JSON file(s). Make sure you select the XC Shift App Backups folder or its parent.`, 'No backups found');
      return;
    }

    // Restore the newest available app-wide settings snapshot without replacing the active shift.
    const newest=imported.slice().sort((a,b)=>String(b.updatedAt||b.archivedAt||b.shift?.date||'').localeCompare(String(a.updatedAt||a.archivedAt||a.shift?.date||'')))[0];
    if(newest){
      if(Array.isArray(newest.customerServiceEntries))localStorage.setItem(CUSTOMER_SERVICE_STORE,JSON.stringify(newest.customerServiceEntries));
      if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(newest.spareTermLength||'')))localStorage.setItem(SPARE_TERM_LENGTH_KEY,newest.spareTermLength);
      if(Number.isFinite(Number(newest.annualBasicSalary))&&Number(newest.annualBasicSalary)>=0)localStorage.setItem(ANNUAL_BASIC_SALARY_KEY,String(Number(newest.annualBasicSalary)));
      if(newest.calendarCodes&&typeof newest.calendarCodes==='object'){
        calendarCodes=newest.calendarCodes;
        localStorage.setItem(CALENDAR_CODES_KEY,JSON.stringify(calendarCodes));
      }
      if(newest.leaveScheduledTimes&&typeof newest.leaveScheduledTimes==='object'){
        leaveScheduledTimes=newest.leaveScheduledTimes;
        localStorage.setItem(LEAVE_TIMES_KEY,JSON.stringify(leaveScheduledTimes));
      }
      if(newest.safetyBriefHours&&typeof newest.safetyBriefHours==='object'){
        safetyBriefHours=newest.safetyBriefHours;
        localStorage.setItem(SB_HOURS_KEY,JSON.stringify(safetyBriefHours));
      }
      if(newest.payRates&&Number.isFinite(Number(newest.payRates.weekday))&&Number.isFinite(Number(newest.payRates.sunday))){
        localStorage.setItem(PAY_RATE_KEY,JSON.stringify({weekday:Number(newest.payRates.weekday),sunday:Number(newest.payRates.sunday)}));
      }
      if(newest.commissionRates&&Number.isFinite(Number(newest.commissionRates.perScan))&&Number.isFinite(Number(newest.commissionRates.salesPercent))){
        localStorage.setItem(COMMISSION_RATE_KEY,JSON.stringify({perScan:Number(newest.commissionRates.perScan),salesPercent:Number(newest.commissionRates.salesPercent)}));
      }
    }

    const previous=state.archivedShifts.slice();
    const beforeCount=previous.length;
    // Preserve existing local records; merge by stable archive ID and do not apply imported
    // deletion tombstones, which could otherwise remove records already on this device.
    state.archivedShifts=mergeArchiveRecords(state.archivedShifts,imported,state.deletedArchiveIds);
    const afterCount=state.archivedShifts.length;
    if(!persist(true,true)){
      state.archivedShifts=previous;
      throw new Error('Restored records could not be saved to this device. Your previous archive has been retained.');
    }
    renderArchivedShifts();
    if(typeof renderArchiveCalendar==='function')renderArchiveCalendar();
    const added=Math.max(0,afterCount-beforeCount);
    backupStatus(`RESTORE ALL complete: ${validFiles} backup file(s) read, ${imported.length} archived shift record(s) processed, ${added} new record(s) added. Existing records and your active shift were retained.${invalidFiles?` ${invalidFiles} unreadable file(s) skipped.`:''}`, 'Restore complete');
  }catch(err){
    if(err.name!=='AbortError')backupStatus(err.message||'Could not restore all local backups.','Restore failed');
  }
}
function persist(silent=false,skipCloudBackup=false){try{const active=currentShiftSnapshot();if(archiveEditingRecord){archiveEditingRecord.entries=state.entries;archiveEditingRecord.trains=state.trains;archiveEditingRecord.updatedAt=stamp();/* Keep the live diary's arrays isolated while an archived shift is being edited. */if(archiveActiveState){active.entries=archiveActiveState.entries;active.trains=archiveActiveState.trains}}state.archivedShifts=mergeArchiveRecords([],state.archivedShifts,state.deletedArchiveIds);const payload=JSON.stringify({...active,archivedShifts:state.archivedShifts,deletedArchiveIds:state.deletedArchiveIds});localStorage.setItem(STORE,payload);const verify=JSON.parse(localStorage.getItem(STORE)||'null');if(!verify||!Array.isArray(verify.archivedShifts))throw new Error('Saved diary could not be verified');if(!silent)status('Saved on this device · '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));if(!skipCloudBackup)queueLocalArchiveBackup();return true}catch(err){console.warn('Diary save failed',err);if(!silent)status('Could not save locally. Check device storage settings.');return false}}
$('driveSettingsOpen').addEventListener('click',()=>$('driveBackupDialog').showModal());
$('driveSettingsClose').addEventListener('click',()=>$('driveBackupDialog').close());
function renderCommissionSettings(){const r=getCommissionRates();$('settingsCommissionPerScan').value=r.perScan;$('settingsCommissionSalesRate').value=r.salesPercent;$('commissionSettingsStatus').textContent=`Current rates: £${Number(r.perScan).toFixed(3)} per scan and ${Number(r.salesPercent)}% of ticket sales.`}
$('driveSettingsOpen').addEventListener('click',renderCommissionSettings);
$('driveSettingsOpen').addEventListener('click',()=>{const r=getPayRates();$('settingsWeekdayRate').value=r.weekday;$('settingsSundayRate').value=r.sunday;$('settingsSpareTermLength').value=getSpareTermLength()});
const DISTANCE_UNIT_KEY='shiftapp.mappingDistanceUnit';
$('driveSettingsOpen').addEventListener('click',()=>{$('settingsDistanceUnit').value=localStorage.getItem(DISTANCE_UNIT_KEY)==='km'?'km':'mi';$('distanceUnitStatus').textContent=`Mapping distances are displayed in ${$('settingsDistanceUnit').value==='mi'?'miles':'kilometres'}.`;});
$('saveDistanceUnit').addEventListener('click',()=>{const unit=$('settingsDistanceUnit').value==='km'?'km':'mi';localStorage.setItem(DISTANCE_UNIT_KEY,unit);$('distanceUnitStatus').textContent=`Saved. Mapping distances are now displayed in ${unit==='mi'?'miles':'kilometres'}.`;document.dispatchEvent(new Event('mappingdistancechange'));});
function addHistoricShiftRow(values={}){const row=document.createElement('tr');row.className='historic-shift-row';row.innerHTML=`<td><input type="date" class="historic-shift-date" aria-label="Shift date" value="${esc(values.date||'')}"></td><td><input type="text" class="historic-shift-number" aria-label="Shift number" maxlength="30" placeholder="e.g. NES0613" value="${esc(values.jobNumber||'')}"></td><td><input type="time" class="historic-shift-book-on" aria-label="Book on time" step="60" value="${esc(values.bookOn||'')}"></td><td><input type="time" class="historic-shift-book-off" aria-label="Book off time" step="60" value="${esc(values.bookOff||'')}"></td><td><button type="button" class="historic-shift-remove" aria-label="Remove row" title="Remove row">×</button></td>`;$('historicShiftRows').appendChild(row)}
$('historicShiftAddRow')?.addEventListener('click',()=>addHistoricShiftRow());
$('historicShiftRows')?.addEventListener('click',e=>{const remove=e.target.closest('.historic-shift-remove');if(!remove)return;remove.closest('tr')?.remove();if(!$('historicShiftRows').children.length)addHistoricShiftRow()});
$('historicShiftPopupOpen')?.addEventListener('click',()=>{if(!$('historicShiftRows').children.length)addHistoricShiftRow();$('historicShiftDialog').showModal()});
$('historicShiftPopupClose')?.addEventListener('click',()=>$('historicShiftDialog').close());
$('historicShiftPopupDone')?.addEventListener('click',()=>$('historicShiftDialog').close());
$('historicShiftSave')?.addEventListener('click',()=>{const rows=[...$('historicShiftRows').querySelectorAll('tr')],entries=rows.map((row,index)=>({row,index,date:row.querySelector('.historic-shift-date').value,jobNumber:row.querySelector('.historic-shift-number').value.trim(),bookOn:row.querySelector('.historic-shift-book-on').value,bookOff:row.querySelector('.historic-shift-book-off').value})).filter(x=>x.date||x.jobNumber||x.bookOn||x.bookOff);if(!entries.length){$('historicShiftStatus').textContent='Enter at least one previous shift first.';return}const invalid=entries.find(x=>!x.date||!x.jobNumber||!x.bookOn||!x.bookOff);if(invalid){$('historicShiftStatus').textContent=`Complete all four fields in row ${invalid.index+1} before saving.`;return}const badTime=entries.find(x=>x.bookOn===x.bookOff);if(badTime){$('historicShiftStatus').textContent=`Book on and book off must be different in row ${badTime.index+1}.`;return}const old=state.archivedShifts.slice(),created=entries.map(x=>archiveRecord({appId:APP_ID,version:VERSION,commissionRates:getCommissionRates(),payRates:getPayRates(),spareTermLength:getSpareTermLength(),shift:{date:x.date,jobNumber:x.jobNumber,bookOn:x.bookOn,bookOff:x.bookOff,originalShiftHours:null,notes:'additional historic shift entered. Shift time includes any logged overtime or delay.'},trains:[],entries:[],diversionRoutes:state.diversionRoutes},'additional-historic-shift'));state.archivedShifts.push(...created);if(!persist(true)){state.archivedShifts=old;$('historicShiftStatus').textContent='Could not save these shifts. Your existing records have been preserved; check device storage and try again.';return}const firstDate=entries.map(x=>x.date).sort()[0];selectedArchiveDate=firstDate;const [year,month]=firstDate.split('-').map(Number);archiveCalendarMonth=new Date(year,month-1,1);renderArchivedShifts();$('historicShiftStatus').textContent=`${created.length} additional historic ${created.length===1?'shift':'shifts'} saved and added to the archive calendar.`;$('historicShiftRows').innerHTML='';addHistoricShiftRow();status(`${created.length} additional historic ${created.length===1?'shift':'shifts'} saved.`)});
$('savePayRates').addEventListener('click',()=>{const weekday=Number($('settingsWeekdayRate').value),sunday=Number($('settingsSundayRate').value),spareLength=$('settingsSpareTermLength').value;if(!Number.isFinite(weekday)||weekday<0||!Number.isFinite(sunday)||sunday<0||!/^([01]\d|2[0-3]):[0-5]\d$/.test(spareLength)){$('payRatesStatus').textContent='Enter valid hourly rates and an average spare length in HH:MM format.';return}localStorage.setItem(PAY_RATE_KEY,JSON.stringify({weekday,sunday}));localStorage.setItem(SPARE_TERM_LENGTH_KEY,spareLength);$('payRatesStatus').textContent=`Saved: £${weekday.toFixed(2)}/hour Monday–Saturday, £${sunday.toFixed(2)}/hour Sunday and ${spareLength} average A/R (spare) / Safety Brief length.`;updateShiftLength();persist(true);status('Hourly pay rates updated in App Settings.')});
$('saveCommissionSettings').addEventListener('click',()=>{const per=Number($('settingsCommissionPerScan').value),pct=Number($('settingsCommissionSalesRate').value);if(!Number.isFinite(per)||per<0||!Number.isFinite(pct)||pct<0){$('commissionSettingsStatus').textContent='Enter valid non-negative commission rates.';return}localStorage.setItem(COMMISSION_RATE_KEY,JSON.stringify({perScan:per,salesPercent:pct}));renderCommissionSettings();$('commissionSettingsStatus').textContent='Commission rates saved on this device.';persist(true);status('Commission rates updated in App Settings.')});
$('localBackupChoose').addEventListener('click',chooseLocalBackupFolder);
$('localBackupNow').addEventListener('click',writeArchiveFiles);
$('localBackupReconnect')?.addEventListener('click',reconnectLocalBackupFolder);
$('localBackupExport').addEventListener('click',exportLocalBackupFiles);
$('localBackupImport').addEventListener('click',importLocalBackupFolder);
$('localBackupImportFile')?.addEventListener('click',()=>$('localBackupFileInput')?.click());
$('localBackupFileInput')?.addEventListener('change',event=>importLocalBackupFile(event.target.files?.[0]));
loadBackupDirectoryHandle();
window.addEventListener('pagehide',()=>persist(true,true));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist(true,true)});
function load(){try{const raw=localStorage.getItem(STORE);if(raw){const s=JSON.parse(raw);if(s&&s.appId===APP_ID){applyCurrentShift(s);state.archivedShifts=Array.isArray(s.archivedShifts)?s.archivedShifts:[];state.deletedArchiveIds=Array.isArray(s.deletedArchiveIds)?[...new Set(s.deletedArchiveIds)]:[];state.archivedShifts=state.archivedShifts.filter(r=>!state.deletedArchiveIds.includes(r.archiveId))}}}catch(err){console.warn('Saved shift could not be read',err);status('Saved data could not be read.')}render();renderArchivedShifts()}
function linkedHeadcodes(record){const valid=v=>{const h=String(v||'').trim().toUpperCase().replace(/^\[|\]$/g,'');return /^[0-9][A-Z][0-9]{2}$/.test(h)?h:''};const values=[...(Array.isArray(record?.relatedTrainHeadcodes)?record.relatedTrainHeadcodes:[]),record?.relatedTrainHeadcode,record?.headcode,record?.trainHeadcode];if(Array.isArray(record?.relatedTrainIds))for(const id of record.relatedTrainIds){const t=state.trains.find(x=>x.id&&x.id===id);values.push(t?.headcode)}if(record?.relatedTrainId){const t=state.trains.find(x=>x.id&&x.id===record.relatedTrainId);values.push(t?.headcode)}const label=String(record?.relatedTrainLabel||'');values.push(...(label.match(/\b\d[A-Z]\d{2}\b/gi)||[]));if(!values.some(valid)){const text=String(record?.text||'');values.push(...(text.match(/\[([0-9][A-Z][0-9]{2})\]/gi)||[]).map(x=>x.slice(1,-1)))}return [...new Set(values.map(valid).filter(Boolean))]};function linkedHeadcode(record){return linkedHeadcodes(record)[0]||''}
function entryDetails(e){const headcodes=linkedHeadcodes(e);const stripRepeatedHeadcode=value=>{let text=String(value||'No details recorded').replace(/\\n/g,'\n');for(const hc of headcodes)text=text.replace(new RegExp('\\['+hc+'\\]','gi'),'');if(e.type==='Passenger Counts')text=text.replace(/\s*[·|,;—-]\s*(?:Train portion|Applies to)\s*:\s*[^\n]*/gi,'').replace(/^\s*(?:Train portion|Applies to)\s*:\s*[^\n]*\n?/gim,'');return text.split('\n').map(line=>line.replace(/^\s*[-–—:|]\s*/, '').replace(/\s*[-–—:|]\s*$/, '').replace(/[ \t]{2,}/g,' ').trim()).filter(Boolean).join('\n')};const updates=Array.isArray(e.updates)?e.updates.map(u=>`\n\nUPDATE — ${fmt(u.timestamp)}\n${stripRepeatedHeadcode(u.text)}`):[];const passengerMeta=e.type==='Passenger Counts'?[...(e.fullStanding===true?['Full and standing']:[]),...(Array.isArray(e.trainSets)&&e.trainSets.length?[`Train portion: ${e.trainSets.join(', ')}`]:[])]:[];return [...(e.type==='Photo'&&e.photoTitle?[e.photoTitle]:[]),...headcodes.map(h=>`[${h}]`),...(e.logNumber?[`Log / reference number: ${e.logNumber}`]:[]),...(e.type==='Incident'&&e.incidentLocation?[`Incident location: ${e.incidentLocation}`]:[]),(e.type==='Voice note'?`Description: ${e.voiceDescription||e.text||''}`:stripRepeatedHeadcode(e.text)),...passengerMeta,...updates].filter(Boolean).join('\n')}
function entryDetailsHtml(e,includeLeadingHeadcode=true){const lines=entryDetails(e).split('\n');const headcode=linkedHeadcode(e);if(!includeLeadingHeadcode&&headcode&&lines[0]===`[${headcode}]`)lines.shift();const promptLabels=/^(?:Log \/ reference number|Incident location|Description|First Class|Standard Class|Location|Train portion|Notes(?: \([^)]*\))?|Headcode|Date|Time|Approximate time|When|Who|What happened\??|Where|Why(?: \/ contributing factors)?|Context|Summary(?: \/ follow-up notes| \/ follow-up notes)?|Reason(?: for delay)?|Control aware|Incident date|Nature of complaint \/ incident|Customer service app reference \(for app use only\)|Incident log \/ reference number|Activity being carried out|Service origin and destination|Where you worked the train from and to|Colleagues working alongside you|Other people involved|Number of carriages|Train formation|Unit number\(s\)|Your location at the time|Train location at the time of incident|Platform number|Train travelling from and to|People involved – descriptions \(if applicable\)|Witnesses|Was Body Worn Video used \/ activated\?|BWV camera serial number|Service impact|Closing remarks and what happened afterwards|BTP \/ local police attendance|Other emergency services \/ Network Rail|SERVICE AND DUTY|WHAT HAPPENED\?|WHO WAS INVOLVED\?|BODY WORN VIDEO|SERVICE IMPACT|CLOSING REMARKS \/ WHAT HAPPENED AFTER THE INCIDENT\?|BTP \/ LOCAL POLICE ATTENDANCE|OTHER EMERGENCY SERVICES \/ NETWORK RAIL):?/i;return lines.map(line=>{const m=line.match(promptLabels);const colonLabel=!m?line.match(/^([^:\n]{1,64}):(?=\s|$)/):null;const label=m||colonLabel;let withPrompt=label?`<strong>${esc(label[0])}</strong>${esc(line.slice(label[0].length))}`:esc(line);
if((e.type==='Full and standing'||(e.type==='Passenger Counts'&&e.fullStanding))&&/^Last \/ current station:|^Location:/i.test(line)){
 const colon=line.indexOf(':');withPrompt=`<span class="full-standing-station">${esc(line.slice(0,colon+1))} ${esc(line.slice(colon+1).trim())}</span>`;
}return withPrompt.split(/(\[[0-9][A-Z][0-9]{2}\])/gi).map(part=>/^\[[0-9][A-Z][0-9]{2}\]$/i.test(part)?`<strong class="headcode-highlight" style="color:#c00035 !important;font-weight:900 !important">${esc(part.toUpperCase())}</strong>`:part).join('')}).join('<br>')}
function incidentUpdatesHtml(entry,entryIndex,archived=false){if(entry?.type!=='Incident'||!Array.isArray(entry.updates)||!entry.updates.length)return '';return `<section class="incident-updates"><strong>Incident updates (${entry.updates.length})</strong>${entry.updates.map((u,n)=>`<div class="incident-update-item"><div class="incident-update-heading"><span>Update · ${esc(fmt(u.timestamp))}${u.editedAt?' · Edited':''}</span><button type="button" class="entry-action incident-update-edit" ${archived?`data-archive-edit-update="${entryIndex}"`:`data-edit-incident-update="${entryIndex}"`} data-update-index="${n}" aria-label="Edit incident update" title="Edit update">✏️</button></div><p>${esc(u.text||'').replace(/\n/g,'<br>')}</p></div>`).join('')}</section>`}
function defectMeta(e){if(e?.type!=='Defect')return null;const text=String(e.text||'');const unit=(text.match(/\bUnit\s+(\d{6})\b/i)||[])[1]||'';const pvn=(text.match(/\bPVN\s+(\d+)\b/i)||[])[1]||'';return unit?{unit,pvn,headcode:linkedHeadcode(e)}:null}
function passengerGroupHeadcode(entry){const valid=value=>{const hc=String(value||'').trim().toUpperCase().replace(/^\[|\]$/g,'');return /^[0-9][A-Z][0-9]{2}$/.test(hc)?hc:''};const direct=[entry?.relatedTrainHeadcode,entry?.headcode,entry?.trainHeadcode];for(const value of direct){const hc=valid(value);if(hc)return hc}if(entry?.relatedTrainId){const train=state.trains.find(t=>t.id&&t.id===entry.relatedTrainId);const hc=valid(train?.headcode);if(hc)return hc}if(Array.isArray(entry?.relatedTrainIds)){for(const id of entry.relatedTrainIds){const train=state.trains.find(t=>t.id&&t.id===id);const hc=valid(train?.headcode);if(hc)return hc}}const linked=linkedHeadcodes(entry);if(linked.length)return linked[0];const text=String(entry?.text||'');const match=text.match(/(?:Headcode|Train)\s*[:#-]\s*([0-9][A-Z][0-9]{2})/i)||text.match(/\[([0-9][A-Z][0-9]{2})\]/i);return valid(match?.[1])||'NO-HEADC0DE'}
function groupedEntries(entries){const defectGroups=new Map(),passengerGroups=new Map();entries.forEach((e,index)=>{const meta=defectMeta(e);if(meta){if(!defectGroups.has(meta.unit))defectGroups.set(meta.unit,{meta:{unit:meta.unit},items:[]});defectGroups.get(meta.unit).items.push({entry:e,index,meta})}if(e.type==='Passenger Counts'){const hc=passengerGroupHeadcode(e);if(!passengerGroups.has(hc))passengerGroups.set(hc,{headcode:hc,items:[]});passengerGroups.get(hc).items.push({entry:e,index})}});const firstIndex=new Map(),consumed=new Set();for(const g of defectGroups.values())if(g.items.length>1){firstIndex.set(g.items[0].index,{kind:'defectGroup',meta:g.meta,items:g.items});g.items.slice(1).forEach(x=>consumed.add(x.index))}for(const g of passengerGroups.values()){firstIndex.set(g.items[0].index,{kind:'passengerGroup',headcode:g.headcode,items:g.items});g.items.slice(1).forEach(x=>consumed.add(x.index))}const out=[];entries.forEach((entry,index)=>{if(consumed.has(index))return;out.push(firstIndex.get(index)||{kind:'single',entry,index})});return out.sort((x,y)=>{const xp=x.kind==='single'?x.entry?.pinned===true:x.items?.some(z=>z.entry?.pinned===true);const yp=y.kind==='single'?y.entry?.pinned===true:y.items?.some(z=>z.entry?.pinned===true);return Number(yp)-Number(xp)})}
let passengerStationDirectory=[];
fetch('./stations.json').then(r=>r.ok?r.json():[]).then(rows=>{passengerStationDirectory=Array.isArray(rows)?rows.filter(x=>x&&x.name&&x.code):[]}).catch(()=>{});
function passengerStationName(value){let name=String(value||'').trim();if(!name)return 'Location not recorded';name=name.replace(/\s*(?:[·|,;—-]\s*)?(?:Train portion|Applies to)\s*:\s*.*$/i,'').trim();const codeMatch=name.match(/\s*(?:\[|\()([A-Z]{3})(?:\]|\))\s*$/i);const bare=name.replace(/\s*(?:\[[A-Z]{3}\]|\([A-Z]{3}\))\s*$/i,'').trim();const code=codeMatch?.[1]?.toUpperCase();let station=code?passengerStationDirectory.find(x=>String(x.code).toUpperCase()===code):null;if(!station)station=passengerStationDirectory.find(x=>String(x.name).trim().toLowerCase()===bare.toLowerCase());if(!station&&/^[A-Z]{3}$/i.test(bare))station=passengerStationDirectory.find(x=>String(x.code).toUpperCase()===bare.toUpperCase());return station?`${station.name} [${String(station.code).toUpperCase()}]`:bare||'Location not recorded'}
function passengerGroupRows(group){return group.items.map(x=>{const text=String(x.entry.text||''),counts=x.entry.passengerCounts||{};return {station:passengerStationName(counts.station||(text.match(/Location:\s*([^\n]+)/i)||[])[1]),first:Number.isFinite(Number(counts.first))?Number(counts.first):(Number((text.match(/First Class:\s*(\d+)/i)||[])[1])||0),standard:Number.isFinite(Number(counts.standard))?Number(counts.standard):(Number((text.match(/Standard Class:\s*(\d+)/i)||[])[1])||0),formation:counts.trainPortion||x.entry.trainSets?.[0]||((text.match(/(?:Applies to|Train portion):\s*([^\n]+)/i)||[])[1]?.trim())||'Whole Train',fullStanding:x.entry.fullStanding===true,stationChecked:x.entry.stationChecked===true,entry:x.entry,index:x.index}})}
async function copyPassengerGroupTable(group){const rows=passengerGroupRows(group);const heading=`Passenger Counts${group.headcode!=='NO-HEADC0DE'?' — '+group.headcode:''}`;const text=[heading,'Station | First Class | Standard Class',...rows.map(r=>`${r.station}${r.stationChecked?' ✓':''} | ${r.first} | ${r.standard}${r.fullStanding?' | FULL AND STANDING':''}`)].join('\n');try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(text);else fallbackCopy(text);status('Passenger count table copied to clipboard.')}catch(err){try{fallbackCopy(text);status('Passenger count table copied to clipboard.')}catch(e){status('Could not copy passenger count table. Check clipboard permissions.')}}}
async function savePassengerGroupAsJpeg(group){const rows=passengerGroupRows(group),notes=group.items.map(x=>{const m=String(x.entry.text||'').match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);return m&&m[1].trim()?{time:fmt(x.entry.timestamp),text:m[1].trim()}:null}).filter(Boolean);const width=1200,pad=64,rowH=66,tableTop=270,notesHeight=notes.length?notes.reduce((n,x)=>n+Math.max(54,Math.ceil(x.text.length/75)*36),0)+70:0,standing=rows.some(r=>r.fullStanding)?58:0,height=tableTop+78+rows.length*rowH+notesHeight+standing+100;const c=document.createElement('canvas');c.width=width;c.height=height;const x=c.getContext('2d');x.fillStyle='#f5f2f3';x.fillRect(0,0,width,height);x.fillStyle='#A50034';x.fillRect(0,0,width,190);x.fillStyle='#fff';x.font='bold 30px Arial';x.fillText('CROSSCOUNTRY',pad,62);x.font='bold 43px Arial';x.fillText('PASSENGER COUNTS',pad,126);x.font='26px Arial';x.fillText(`${group.headcode!=='NO-HEADC0DE'?group.headcode+' · ':''}${fmt(group.items[0]?.entry.timestamp)}`,pad,166);const left=pad,cols=[left,left+530,left+800,width-pad];x.fillStyle='#fff';x.fillRect(left,220,width-pad*2,height-270);let y=tableTop;x.fillStyle='#eee5e9';x.fillRect(left,y,width-pad*2,58);x.fillStyle='#251c22';x.font='bold 25px Arial';x.fillText('Station',left+18,y+38);x.fillText('First Class',cols[1]+18,y+38);x.fillText('Standard',cols[2]+18,y+38);y+=58;rows.forEach((r,i)=>{x.fillStyle=r.fullStanding?'#ffe5e7':(i%2?'#faf8f9':'#fff');x.fillRect(left,y,width-pad*2,rowH);x.strokeStyle='#d3c8ce';x.lineWidth=2;x.strokeRect(left,y,width-pad*2,rowH);x.beginPath();x.moveTo(cols[1],y);x.lineTo(cols[1],y+rowH);x.moveTo(cols[2],y);x.lineTo(cols[2],y+rowH);x.stroke();x.fillStyle=r.fullStanding?'#8f001f':'#252025';x.font=r.fullStanding?'bold 25px Arial':'25px Arial';x.fillText(r.station+(r.stationChecked?' ✓':''),left+18,y+42);x.textAlign='center';x.fillText(String(r.first), (cols[1]+cols[2])/2,y+42);x.fillText(String(r.standard),(cols[2]+cols[3])/2,y+42);x.textAlign='left';if(r.fullStanding){x.font='bold 18px Arial';x.fillText('FULL AND STANDING',cols[3]-215,y+42)}y+=rowH});if(notes.length){y+=30;x.fillStyle='#252025';x.font='bold 25px Arial';x.fillText('NOTES',left+8,y);y+=42;for(const n of notes){x.font='20px Arial';x.fillStyle='#655b61';x.fillText(n.time,left+8,y);y+=30;const words=n.text.split(/\s+/);let line='';for(const word of words){const test=line?line+' '+word:word;if(x.measureText(test).width>width-pad*2-30&&line){x.fillStyle='#252025';x.fillText(line,left+8,y);y+=30;line=word}else line=test}if(line){x.fillStyle='#252025';x.fillText(line,left+8,y);y+=34}}}x.fillStyle='#6d6268';x.font='20px Arial';x.fillText('Staff Shift App · Passenger count record',pad,height-34);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.92));if(!blob)throw new Error('JPEG export failed');const safe=(group.headcode||'unassigned').toLowerCase().replace(/[^a-z0-9]+/g,'-');const file=new File([blob],`passenger-counts-${safe}-${new Date().toISOString().slice(0,10)}.jpg`,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){await navigator.share({files:[file],title:file.name});status('Passenger counts JPEG ready to save or share.')}else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status('Passenger counts exported as JPEG.')}}
async function emailAllPassengerCountsForDay(){
 const todayKey=d=>{const x=new Date(d);return Number.isNaN(x.getTime())?'':`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
 const today=todayKey(new Date());
 const entries=state.entries.filter(e=>e.type==='Passenger Counts'&&todayKey(e.timestamp)===today).sort((a,b)=>new Date(a.timestamp)-new Date(b.timestamp));
 if(!entries.length){status('There are no passenger count entries recorded today.');return}
 const getStation=e=>String(e.passengerCounts?.station||((String(e.text||'').match(/Location:\s*([^·\n]+)/i)||[])[1]||'Station not recorded')).trim();
 const getNote=e=>{const m=String(e.text||'').match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);return m?.[1]?.trim()||''};
 const groups=new Map();
 entries.forEach(e=>{
  const hc=passengerGroupHeadcode(e);
  if(!groups.has(hc))groups.set(hc,[]);
  groups.get(hc).push(e);
 });
 const sections=[];
 for(const [hc,items] of groups){
  const heading=hc==='NO-HEADC0DE'?'Passenger Counts — No headcode recorded':`Passenger Counts — ${hc}`;
  const lines=[`**${heading}**`,'Station | First Class | Standard Class'];
  const notes=[];
  items.forEach(e=>{
   const c=e.passengerCounts||{};
   const raw=String(e.text||'');
   const firstMatch=raw.match(/First Class:\s*(\d+)/i);
   const standardMatch=raw.match(/Standard Class:\s*(\d+)/i);
   const first=(c.first!==undefined&&c.first!==null&&c.first!==''&&Number.isFinite(Number(c.first)))?Number(c.first):(firstMatch?Number(firstMatch[1]):0);
   const standard=(c.standard!==undefined&&c.standard!==null&&c.standard!==''&&Number.isFinite(Number(c.standard)))?Number(c.standard):(standardMatch?Number(standardMatch[1]):0);
   const station=getStation(e)+(e.fullStanding?' [F&S]':'');
   lines.push(`${station} | ${first} | ${standard}`);
   const note=getNote(e);
   if(note)notes.push(`${hc} ${getStation(e).match(/\[([A-Z]{3})\]/)?.[1]||''} - ${note}`.replace(/\s+-\s+/,' - '));
  });
  if(notes.length)lines.push('','Notes',...notes);
  sections.push(lines.join('\n'));
 }
 const date=today.split('-').reverse().join('/');
 const body=[...sections,'* [F&S] - denotes full and standing'].join('\n\n');
 try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(body)}catch(err){console.warn('Passenger count text copy unavailable',err)}
 const headcodes=[...groups.keys()].filter(hc=>hc!=='NO-HEADC0DE');
 const subjectHeadcodes=headcodes.join('/');
 window.location.href=`mailto:?subject=${encodeURIComponent(`Passenger counts ${date}${subjectHeadcodes?' '+subjectHeadcodes:''}`)}&body=${encodeURIComponent(body)}`;
 status(`Email prepared with all ${entries.length} passenger-count entries recorded today across ${groups.size} train(s). Full and standing is shown as [F&S] after the station name. No files are attached.`);
}
let passengerGroupEditingHeadcode=null;
function passengerGroupHtml(group){
 const rows=passengerGroupRows(group);
 const editing=passengerGroupEditingHeadcode===group.headcode;
 const notes=group.items.map(x=>{const m=String(x.entry.text||'').match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);return m&&m[1].trim()?{entry:x.entry,text:m[1].trim()}:null}).filter(Boolean);
 return `<article class="entry passenger-count-group${group.items.some(x=>x.entry.pinned===true)?' pinned-log-entry':''}"><div class="entrytop"><span> 🔢 PASSENGER COUNTS${group.headcode!=='NO-HEADC0DE'?` <strong class="headcode-highlight">[${esc(group.headcode)}]</strong>`:''} <span class="incident-ref-marker">${group.items.length} entries</span></span><span class="passenger-table-actions">${editing?`<button type="button" class="entry-action" data-passenger-save-group="${esc(group.headcode)}" title="Save table edits" aria-label="Save table edits">💾</button><button type="button" class="entry-action" data-passenger-cancel-group title="Cancel table edits" aria-label="Cancel table edits">✖️</button>`:`<details class="passenger-actions-menu"><summary class="entry-action" aria-label="Passenger count actions" title="Passenger count actions">…</summary><div class="passenger-actions-popover"><button type="button" data-passenger-edit-group="${esc(group.headcode)}">✏️ Edit table</button><button type="button" data-copy-passenger-table="${esc(group.headcode)}">📋 Copy table</button><button type="button" data-save-passenger-table="${esc(group.headcode)}">🖼️ Save as JPG</button><button type="button" data-email-passenger-day>✉️ Email all counts today</button></div></details>`}</span><time>${esc(fmt(group.items[0].entry.timestamp))}</time></div><div class="passenger-table-wrap"><table class="passenger-count-table"><thead><tr><th>Station</th><th>First Class</th><th>Standard Class</th></tr></thead><tbody>${rows.map(r=>`<tr class="${r.fullStanding?'full-standing-row':''}"><td>${editing?`<input class="passenger-edit-cell passenger-edit-station" data-passenger-row="${r.index}" value="${esc(r.station)}" aria-label="Station">`:`<button type="button" class="passenger-station-toggle${r.stationChecked?' is-checked':''}" data-passenger-station-toggle="${r.index}" aria-pressed="${r.stationChecked?'true':'false'}" title="Tap to mark this station as checked"><span>${esc(r.station)}</span><span class="station-tick" aria-hidden="true">${r.stationChecked?'✓':''}</span></button>`}</td><td>${editing?`<input class="passenger-edit-cell" type="number" min="0" step="1" inputmode="numeric" data-passenger-first="${r.index}" value="${r.first}" aria-label="First Class count">`:r.first}</td><td>${editing?`<input class="passenger-edit-cell" type="number" min="0" step="1" inputmode="numeric" data-passenger-standard="${r.index}" value="${r.standard}" aria-label="Standard Class count">`:r.standard}</td></tr>`).join('')}</tbody></table></div>${notes.length?`<section class="passenger-notes"><h4>📝 Notes for ${group.headcode!=='NO-HEADC0DE'?esc(group.headcode):'this train'}</h4>${notes.map(n=>`<p><strong>${esc(fmt(n.entry.timestamp))}${group.headcode!=='NO-HEADC0DE'?' · '+esc(group.headcode):''}</strong><br>${esc(n.text).replace(/\n/g,'<br>')}</p>`).join('')}</section>`:''}${group.items.filter(x=>x.entry.fullStanding).map(x=>`<p class="full-standing-note">🔴 FULL AND STANDING · ${esc(fmt(x.entry.timestamp))} · ${esc(group.headcode)}</p>`).join('')}</article>`
}

function defectDetailText(e,meta){let text=entryDetails(e);const headcode=linkedHeadcode(e);if(headcode&&text.startsWith(`[${headcode}]\n`))text=text.slice(headcode.length+3);return text.split('\n').map(line=>line.replace(new RegExp('\s*[·|]\s*Unit\s+'+(meta.unit||'')+'\\b','i'),'').replace(/\s*[·|]\s*PVN\s+\d+\b/i,'').replace(/[ \t]{2,}/g,' ').trim()).join('\n')}
function passengerGroupPdfHtml(group){const rows=passengerGroupRows(group);const notes=group.items.map(x=>{const m=String(x.entry.text||'').match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);return m&&m[1].trim()?{entry:x.entry,text:m[1].trim()}:null}).filter(Boolean);return `<div class="passenger-pdf-report"><table class="passenger-count-table" style="width:100%;border-collapse:collapse;margin:8px 0 12px;font-size:13px"><thead><tr><th style="background:#f1e8ec;color:#241821;border:1px solid #cfc5ca;padding:7px;text-align:left">Station</th><th style="background:#f1e8ec;color:#241821;border:1px solid #cfc5ca;padding:7px;text-align:center">First Class</th><th style="background:#f1e8ec;color:#241821;border:1px solid #cfc5ca;padding:7px;text-align:center">Standard Class</th></tr></thead><tbody>${rows.map(r=>`<tr${r.fullStanding?' style="background:#ffe5e7;color:#8f001f;font-weight:700"':''}><td style="border:1px solid #cfc5ca;padding:7px">${esc(r.station)}${r.stationChecked?' ✓':''}</td><td style="border:1px solid #cfc5ca;padding:7px;text-align:center">${r.first}</td><td style="border:1px solid #cfc5ca;padding:7px;text-align:center">${r.standard}</td></tr>`).join('')}</tbody></table>${notes.length?`<div class="passenger-pdf-notes"><strong>Notes${group.headcode!=='NO-HEADC0DE'?' — '+esc(group.headcode):''}</strong>${notes.map(n=>`<p style="margin:4px 0"><b>${esc(fmt(n.entry.timestamp))}</b><br>${esc(n.text).replace(/\n/g,'<br>')}</p>`).join('')}</div>`:''}${group.items.filter(x=>x.entry.fullStanding).map(x=>`<p style="margin:4px 0;color:#8f001f;font-weight:700">FULL AND STANDING — ${esc(fmt(x.entry.timestamp))}${group.headcode!=='NO-HEADC0DE'?' — '+esc(group.headcode):''}</p>`).join('')}</div>`}
function passengerGroupPlain(group){const rows=passengerGroupRows(group);const notes=group.items.map(x=>{const m=String(x.entry.text||'').match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);return m&&m[1].trim()?`     ${fmt(x.entry.timestamp)}${group.headcode!=='NO-HEADC0DE'?' · '+group.headcode:''}: ${m[1].trim()}`:null}).filter(Boolean);const standing=rows.filter(r=>r.fullStanding).map(r=>`     🔴 FULL AND STANDING · ${fmt(r.entry.timestamp)}${group.headcode!=='NO-HEADC0DE'?' · '+group.headcode:''}`);return `🔢 PASSENGER COUNTS${group.headcode!=='NO-HEADC0DE'?' — '+group.headcode:''}\nStation | First Class | Standard Class\n${rows.map(r=>`${r.station}${r.stationChecked?' ✓':''} | ${r.first} | ${r.standard}${r.fullStanding?' | FULL AND STANDING':''}`).join('\n')}${notes.length?'\n\n📝 NOTES\n'+notes.join('\n'):''}${standing.length?'\n\n'+standing.join('\n'):''}` }
function defectGroupPlain(group){const {meta,items}=group;const byPvn=new Map();items.forEach(x=>{const pvn=x.meta.pvn||'PVN not recorded';if(!byPvn.has(pvn))byPvn.set(pvn,[]);byPvn.get(pvn).push(x)});return `🔧 DEFECTS — UNIT ${meta.unit} (${items.length})\n${[...byPvn].map(([pvn,list])=>`     ${pvn==='PVN not recorded'?pvn:`PVN ${pvn}`}\n${list.map((x,i)=>`       Defect ${i+1}${x.meta.headcode?` [${x.meta.headcode}]`:''} · ${fmt(x.entry.timestamp)}\n${defectDetailText(x.entry,meta).split('\n').map(line=>'          '+line).join('\n')}`).join('\n')}`).join('\n')}`}
function emailAllDefectsForUnit(unit){const items=state.entries.map((entry,index)=>({entry,index,meta:defectMeta(entry)})).filter(x=>x.meta?.unit===String(unit));if(!items.length){status(`No defects recorded for unit ${unit}.`);return}const dateValue=String($('shiftDate')?.value||'');const dateMatch=dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);const date=dateMatch?`${dateMatch[3]}/${dateMatch[2]}/${dateMatch[1].slice(-2)}`:dateDMY(dateValue);const subject=`Defects - ${unit} - ${date}`;const unitDisplay=String(unit).length===6?`${String(unit).slice(0,3)} ${String(unit).slice(3)}`:String(unit);const linkedTrain=state.trains.find(t=>[t.unit,t.unitNumber,t.unitNumber1,t.unitNumber2].some(v=>String(v||'').replace(/\D/g,'')===String(unit)));const currentHeadcode=String(linkedTrain?.headcode||items.map(x=>x.meta.headcode).find(Boolean)||'XXXX').toUpperCase();const byPvn=new Map();for(const x of items){const pvn=x.meta.pvn||'PVN not recorded';const details=defectDetailText(x.entry,{unit}).trim()||'No defect description recorded';if(!byPvn.has(pvn))byPvn.set(pvn,[]);byPvn.get(pvn).push(details)}const defectBlocks=[...byPvn.entries()].map(([pvn,defects])=>`${pvn}\n${defects.join('\n')}`).join('\n\n');const body=`Due to an inability to get logged in to the defect app please find the following defects:\n\ncurrent head code: ${currentHeadcode}\nUnit number: ${unitDisplay}\n\n${defectBlocks}\n`;window.location.href=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;status(`Opening your email client with all ${items.length} defects for unit ${unit}.`)}
let defectGroupMenuUnit=null;
function defectGroupHtml(group){const {meta,items}=group;const byPvn=new Map();items.forEach(x=>{const pvn=x.meta.pvn||'PVN not recorded';if(!byPvn.has(pvn))byPvn.set(pvn,[]);byPvn.get(pvn).push(x)});let n=0;return `<article class="entry defect-group${items.some(x=>x.entry.pinned===true)?' pinned-log-entry':''}"><div class="entrytop"><span>🔧 DEFECTS (${items.length})</span><div class="entry-meta-actions"><time>${esc(fmt(items[0].entry.timestamp))}</time><button type="button" class="entry-action entry-menu-trigger" data-defect-unit-menu="${esc(meta.unit)}" aria-label="More options for all defects on unit ${esc(meta.unit)}" title="More options for this unit">⋯</button></div></div><div class="defect-group-meta">UNIT ${esc(meta.unit)}</div>${[...byPvn].map(([pvn,list])=>`<section class="defect-pvn-group"><div class="defect-pvn-heading">${pvn==='PVN not recorded'?pvn:`PVN ${esc(pvn)}`}</div>${list.map(x=>{n++;return `<div class="defect-group-item"><div class="defect-group-item-head"><strong>Defect ${n}${x.meta.headcode?` · <span class="headcode-highlight">${esc(x.meta.headcode)}</span>`:''}</strong><time>${esc(fmt(x.entry.timestamp))}${x.entry.editedAt?' · Edited':''}</time><button type="button" class="entry-action entry-menu-trigger" data-entry-menu="${x.index}" aria-label="More options for defect ${n}">⋯</button></div><p>${esc(defectDetailText(x.entry,meta)).replace(/\n/g,'<br>')}</p></div>`}).join('')}</section>`).join('')}</article>`}

function renderArchiveCalendar(){
 const host=$('archiveCalendarDays');if(!host)return;const y=archiveCalendarMonth.getFullYear(),m=archiveCalendarMonth.getMonth();$('archiveCalTitle').textContent=archiveCalendarMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 const first=new Date(y,m,1),offset=first.getDay(),days=new Date(y,m+1,0).getDate();const byDate=new Map();state.archivedShifts.forEach(r=>{const d=String(r.shift?.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;if(!byDate.has(d))byDate.set(d,[]);byDate.get(d).push(r)});
 let html='';for(let i=0;i<offset;i++)html+='<span class="archive-cal-empty"></span>';
 for(let day=1;day<=days;day++){const key=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`,items=byDate.get(key)||[],dayRaw=calendarCodes[key]||[],dayCodes=Array.isArray(dayRaw)?dayRaw:(dayRaw?[dayRaw]:[]),dayCode=dayCodes[0]||'',jobNumbers=items.map(r=>String(r.shift?.jobNumber||'').trim().toUpperCase()),activityType=jobNumbers.some(j=>['REFRESH','ROUTES'].includes(j)),otherActivity=jobNumbers.includes('OTHER'),hasContent=items.some(r=>(r.entries||[]).length||(r.trains||[]).length||String(r.shift?.notes||'').trim()||String(r.shift?.jobNumber||'').trim());
 const hasRDW=dayCodes.includes('RDW')||items.some(r=>!!r.shift?.rdw);const hasARShift=items.some(r=>/^(?:A\/R|AR|SPARE)(?:\s|$)/i.test(String(r.shift?.jobNumber||'').trim()));const codeClass=dayCodes.includes('SB')?'calendar-sb':dayCodes.includes('RD')?'calendar-rd':dayCodes.some(c=>['AL','ALR'].includes(c))?'calendar-al':dayCodes.includes('ZF')?'calendar-zf':'';
 const payday=isCommissionPayday(key);
 const jobs=items.map(r=>{const raw=String(r.shift?.jobNumber||'').trim().toUpperCase();let label;if(/^A\/R(?:\s|$)/.test(raw)){const supplied=raw.replace(/^A\/R\s*/,'').trim();const rawStart=String(r.shift?.bookOn||'').trim();const start=/^\d{4}$/.test(rawStart)?`${rawStart.slice(0,2)}:${rawStart.slice(2)}`:rawStart;const detail=supplied||start;label=`AR${detail?`<br>${esc(detail)}`:''}`}else if(raw==='RR')label=esc(raw);else{const match=raw.match(/^([A-Z]+)\s*0*(\d+)$/);label=match?`${esc(match[1])}<br>${esc(String(Number(match[2])))}`:esc(raw||'—')}const on=String(r.shift?.bookOn||'').trim(),off=String(r.shift?.bookOff||'').trim(),times=on||off?`<span class="calendar-shift-times">${esc(on||'—')}–${esc(off||'—')}</span>`:'',rdwMark=r.shift?.rdw?'<span class="calendar-rdw-icon" title="Rest Day Work" aria-label="Rest Day Work">💰</span>':'';return `<span class="calendar-shift-item">${label}${rdwMark}${times}</span>`}).join('');
 html+=`<button type="button" class="archive-cal-day ${codeClass} ${(hasContent||hasRDW)?'has-content':''} ${otherActivity&&!activityType?'activity-blue':''} ${activityType?'activity-yellow':''} ${items.length?'has-archive':''} ${hasARShift?'ar-shift':''} ${payday?'calendar-payday':''} ${selectedArchiveDate===key?'selected':''}" data-cal-date="${key}" aria-label="${day}${payday?' payday':''} ${dayCode?dayCode+' ':''}${items.length} archived shift(s)">${day}${payday?'<span class="calendar-payday-icon" aria-hidden="true">💷</span>':''}${hasRDW&&!items.some(r=>r.shift?.rdw)?'<span class="calendar-payday-icon" aria-hidden="true">💰</span>':''}${(items.length||dayCode)?`<small>${dayCodes.length?`<span class="calendar-code">${dayCodes.map(c=>esc(c)).join(' · ')}</span>${leaveScheduledTimes[key]?`<span class="calendar-shift-times">${esc(leaveScheduledTimes[key].bookOn||'—')}–${esc(leaveScheduledTimes[key].bookOff||'—')}</span>`:''}`:''}${jobs}</small>`:''}</button>`;
 }
 host.innerHTML=html;
}
$('archiveCalPrev').addEventListener('click',()=>{archiveCalendarMonth=new Date(archiveCalendarMonth.getFullYear(),archiveCalendarMonth.getMonth()-1,1);renderArchiveCalendar()});
$('archiveCalNext').addEventListener('click',()=>{archiveCalendarMonth=new Date(archiveCalendarMonth.getFullYear(),archiveCalendarMonth.getMonth()+1,1);renderArchiveCalendar()});

function calendarExportData(){
 const y=archiveCalendarMonth.getFullYear(),m=archiveCalendarMonth.getMonth();
 const monthEnd=new Date(y,m+1,0);
 const keyFor=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const byDate=new Map();
 state.archivedShifts.forEach(r=>{const d=String(r.shift?.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;if(!byDate.has(d))byDate.set(d,[]);byDate.get(d).push(r)});
 const days=[];
 for(let day=1;day<=monthEnd.getDate();day++){const key=keyFor(new Date(y,m,day)),records=(byDate.get(key)||[]).slice().sort((a,b)=>String(a.shift?.bookOn||'').localeCompare(String(b.shift?.bookOn||''))),raw=calendarCodes[key]||[],codes=Array.isArray(raw)?raw:(raw?[raw]:[]);days.push({key,day,codes,records})}
 return {year:y,month:m,title:archiveCalendarMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'}),days};
}
function calendarExportHtml(data){
 const escHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const offset=new Date(data.year,data.month,1).getDay(),cells=Array(offset).fill('<div class="empty"></div>');
 data.days.forEach(d=>{
  const items=d.records.map(r=>`<div class="job"><b>${escHtml(r.shift?.jobNumber||'—')}</b><span>${escHtml(r.shift?.bookOn||'—')}–${escHtml(r.shift?.bookOff||'—')}</span></div>`).join('');
  cells.push(`<div class="day"><div class="day-number">${d.day}</div>${d.codes.length?`<div class="codes">${d.codes.map(escHtml).join(' · ')}</div>`:''}<div class="jobs">${items}</div></div>`);
 });
 while(cells.length%7)cells.push('<div class="empty"></div>');
 const shiftRows=data.days.flatMap(d=>d.records.map(r=>({date:d.key,job:r.shift?.jobNumber||'—',on:r.shift?.bookOn||'—',off:r.shift?.bookOff||'—'})));
 const rowsHtml=shiftRows.length?shiftRows.map(r=>`<tr><td>${escHtml(new Date(r.date+'T12:00:00').toLocaleDateString('en-GB'))}</td><td>${escHtml(r.job)}</td><td>${escHtml(r.on)}</td><td>${escHtml(r.off)}</td></tr>`).join(''):'<tr><td colspan="4">No shifts recorded for this month.</td></tr>';
 const rowCount=cells.length/7;
 return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shift calendar – ${escHtml(data.title)}</title><style>
 *{box-sizing:border-box}
 html,body{margin:0;width:100%;height:100%;font-family:Arial,sans-serif;color:#241821;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body{padding:0}
 .toolbar{display:flex;justify-content:flex-end;gap:8px;padding:8px 12px}
 .toolbar button{border:0;border-radius:6px;padding:9px 14px;background:#a50034;color:#fff;font-weight:bold}
 .page{width:100%;height:calc(100vh - 48px);padding:8px 12px;display:flex;flex-direction:column}
 header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #a50034;padding:0 0 6px;margin-bottom:5px;flex:0 0 auto}
 h1{font-size:19px;margin:0;color:#a50034}header p{font-size:9px;margin:2px 0 0;color:#655b62}
 .calendar-area{height:49%;min-height:0;display:flex;flex-direction:column}
 .grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:7mm repeat(${rowCount},minmax(0,1fr));gap:2px;flex:1;min-height:0}
 .weekday{background:#a50034;color:#fff;text-align:center;padding:3px;font-weight:bold;font-size:10px}
 .day{border:1px solid #cfc7cc;min-height:0;padding:2px 3px;overflow:hidden;display:flex;flex-direction:column}
 .day-number{font-weight:bold;font-size:10px;line-height:1.1}
 .codes{font-weight:bold;color:#8b1740;font-size:7px;margin:1px 0}
 .jobs{min-height:0;overflow:hidden}
 .job{border-top:1px solid #e7dfe3;margin-top:1px;padding-top:1px;font-size:7px;line-height:1.05;overflow-wrap:anywhere}
 .job b{display:block;color:#a50034;font-size:7.5px}.job span{display:block;font-size:7px;color:#4e454a}
 .empty{border:1px solid transparent}
 .shift-list{height:48%;min-height:0;margin-top:5px;display:flex;flex-direction:column}
 h2{font-size:12px;color:#a50034;margin:0 0 4px;border-bottom:1px solid #d8cbd1;padding-bottom:3px}
 table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8.5px}
 th{background:#f4e8ed;color:#4a172b;text-align:left;font-size:8px}
 th,td{padding:3px 6px;border:1px solid #d9d1d5}
 tbody tr:nth-child(even){background:#faf7f8}
 .shift-table-wrap{overflow:hidden;min-height:0;flex:1}
 @page{size:A4 landscape;margin:5mm}
 @media print{
  .toolbar{display:none}
  .page{height:190mm;padding:0}
  header{margin-bottom:3mm}
  .calendar-area{height:49%;flex:0 0 49%}
  .shift-list{height:48%;flex:0 0 48%;margin-top:3mm}
  .day{padding:1.5px 2px}
  .job{font-size:6.5px}.job b{font-size:7px}.job span{font-size:6.5px}
  table{font-size:8px}th{font-size:7.5px}th,td{padding:2px 5px}
 }
 </style></head><body><nav class="toolbar"><button onclick="window.print()">Print / Save PDF</button><button onclick="window.close()">Close</button></nav>
 <main class="page"><header><div><h1>STAFF SHIFT APP</h1><p>Monthly shift calendar</p></div><h1>${escHtml(data.title)}</h1></header>
 <section class="calendar-area"><div class="grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<div class="weekday">${x}</div>`).join('')}${cells.join('')}</div></section>
 <section class="shift-list"><h2>Shifts worked</h2><div class="shift-table-wrap"><table><thead><tr><th style="width:18%">Date</th><th style="width:42%">Job / turn</th><th style="width:20%">Book on</th><th style="width:20%">Book off</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></section></main></body></html>`;
}
const calendarMenuButton=$('calendarExportMenuButton'),calendarMenu=$('calendarExportMenu');
if(calendarMenuButton&&calendarMenu){
 calendarMenuButton.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation();
  const willOpen=calendarMenu.hasAttribute('hidden');
  if(willOpen){calendarMenu.removeAttribute('hidden');calendarMenu.style.display='block';}
  else{calendarMenu.setAttribute('hidden','');calendarMenu.style.display='none';}
  calendarMenuButton.setAttribute('aria-expanded',String(willOpen));
 });
 calendarMenu.addEventListener('click',e=>e.stopPropagation());
 document.addEventListener('click',e=>{
  if(!calendarMenu.contains(e.target)&&!calendarMenuButton.contains(e.target)){
   calendarMenu.setAttribute('hidden','');calendarMenu.style.display='none';
   calendarMenuButton.setAttribute('aria-expanded','false');
  }
 });
}
$('exportCalendarPdf')?.addEventListener('click',()=>{
 const menu=$('calendarExportMenu');if(menu){menu.setAttribute('hidden','');menu.style.display='none';}$('calendarExportMenuButton')?.setAttribute('aria-expanded','false');
 const data=calendarExportData(),w=window.open('','_blank');
 if(!w){status('Allow pop-ups to open the calendar export, then choose Print / Save PDF.');return}
 w.document.open();w.document.write(calendarExportHtml(data));w.document.close();
 status(`Calendar PDF preview opened for ${data.title}. Choose Print / Save PDF.`);
});
$('exportCalendarImage')?.addEventListener('click',()=>{
 const menu=$('calendarExportMenu');if(menu){menu.setAttribute('hidden','');menu.style.display='none';}$('calendarExportMenuButton')?.setAttribute('aria-expanded','false');
 const data=calendarExportData(),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx){status('Image export is not available in this browser.');return}
 const W=1800,cellW=W/7,headH=120,cellH=190,rows=Math.ceil((new Date(data.year,data.month,1).getDay()+data.days.length)/7),H=headH+rows*cellH+100;
 canvas.width=W;canvas.height=H;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#a50034';ctx.font='bold 42px Arial';ctx.fillText('STAFF SHIFT APP',40,55);ctx.font='bold 38px Arial';ctx.fillText(data.title,40,105);
 ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((d,i)=>{ctx.fillStyle='#a50034';ctx.fillRect(i*cellW,headH,cellW-3,42);ctx.fillStyle='#fff';ctx.font='bold 24px Arial';ctx.fillText(d,i*cellW+14,headH+29)});
 const offset=new Date(data.year,data.month,1).getDay();
 for(let i=0;i<rows*7;i++){const x=(i%7)*cellW,y=headH+42+Math.floor(i/7)*cellH,day=i-offset+1;ctx.strokeStyle='#cfc7cc';ctx.lineWidth=2;ctx.strokeRect(x+1,y,cellW-4,cellH-3);if(day<1||day>data.days.length)continue;const d=data.days[day-1];ctx.fillStyle='#241821';ctx.font='bold 27px Arial';ctx.fillText(String(day),x+12,y+34);let yy=y+62;if(d.codes.length){ctx.fillStyle='#8b1740';ctx.font='bold 18px Arial';ctx.fillText(d.codes.join(' · '),x+12,yy);yy+=27}d.records.forEach(r=>{ctx.fillStyle='#a50034';ctx.font='bold 18px Arial';ctx.fillText(String(r.shift?.jobNumber||'—').slice(0,18),x+12,yy);yy+=22;ctx.fillStyle='#4e454a';ctx.font='16px Arial';ctx.fillText(`${r.shift?.bookOn||'—'}–${r.shift?.bookOff||'—'}`,x+12,yy);yy+=27})}
 const link=document.createElement('a');link.download=`Shift-Calendar-${data.year}-${String(data.month+1).padStart(2,'0')}.png`;link.href=canvas.toDataURL('image/png');link.click();status(`Calendar image exported for ${data.title}.`);
});

$('archiveCalendarDays').addEventListener('click',e=>{const b=e.target.closest('[data-cal-date]');if(!b)return;selectedArchiveDate=b.dataset.calDate;const codes=calendarCodesForDate(selectedArchiveDate);if(codes.includes('AL')||codes.includes('ALR')){const saved=leaveScheduledTimes[selectedArchiveDate]||{};$('leaveShiftDateLabel').textContent=new Date(selectedArchiveDate+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+codes.filter(c=>c==='AL'||c==='ALR').join(' / ');$('leaveOriginalBookOn').value=saved.bookOn||'';$('leaveOriginalBookOff').value=saved.bookOff||'';$('leaveShiftTimeDialog').showModal();return}renderArchivedShifts();const panel=$('archiveDayList');if(panel)panel.open=true;});

$('leaveShiftTimeSave')?.addEventListener('click',()=>{const date=selectedArchiveDate,on=$('leaveOriginalBookOn').value,off=$('leaveOriginalBookOff').value;if(!date||!on||!off||on===off){status('Enter valid original Book On and Book Off times.');return}const [oh,om]=on.split(':').map(Number),[fh,fm]=off.split(':').map(Number);let minutes=fh*60+fm-(oh*60+om);if(minutes<0)minutes+=1440;if(minutes<=0||minutes>1440){status('The original shift length must be between 1 minute and 24 hours.');return}leaveScheduledTimes[date]={bookOn:on,bookOff:off};localStorage.setItem(LEAVE_TIMES_KEY,JSON.stringify(leaveScheduledTimes));persist(true);$('leaveShiftTimeDialog').close();renderArchiveCalendar();renderPayPeriodGrossPay(commissionPayPeriods());status(`Original shift ${on}–${off} (${(minutes/60).toFixed(2)} hours) saved against ${dateDMY(date)} for gross pay.`)});
$('leaveShiftTimeCancel')?.addEventListener('click',()=>$('leaveShiftTimeDialog')?.close());$('leaveShiftTimeClose')?.addEventListener('click',()=>$('leaveShiftTimeDialog')?.close());
$('addCalendarCode')?.addEventListener('click',()=>{const promptDate=selectedArchiveDate||nowLocal();const raw=calendarCodes[promptDate]||[];const existing=Array.isArray(raw)?raw:(raw?[raw]:[]);document.querySelectorAll('input[name="calendarCodeType"]').forEach(x=>x.checked=existing.includes(x.value));$('calendarDateMode').value='range';$('calendarCodeStart').value=promptDate;$('calendarCodeEnd').value=promptDate;$('calendarIndividualDates').innerHTML=`<label>Date 1<input type="date" class="calendar-individual-date" value="${promptDate}"></label>`;$('calendarRangeFields').hidden=false;$('calendarMultipleFields').hidden=true;$('calendarCodeDialog').showModal()});
$('calendarDateMode')?.addEventListener('change',e=>{const multi=e.target.value==='multiple';$('calendarRangeFields').hidden=multi;$('calendarMultipleFields').hidden=!multi});
$('calendarAddDate')?.addEventListener('click',()=>{const wrap=$('calendarIndividualDates'),n=wrap.querySelectorAll('.calendar-individual-date').length+1,label=document.createElement('label');label.textContent=`Date ${n}`;const input=document.createElement('input');input.type='date';input.className='calendar-individual-date';label.appendChild(input);wrap.appendChild(label)});
$('calendarCodeRemove')?.addEventListener('click',()=>{const codes=[...document.querySelectorAll('input[name="calendarCodeType"]:checked')].map(x=>x.value);if(!codes.length){status('Tick the leave or unavailability types you want to remove.');return}let dates=[];if($('calendarDateMode').value==='range'){const start=$('calendarCodeStart').value,end=$('calendarCodeEnd').value;if(!start||!end){status('Select both a start and end date.');return}if(end<start){status('The end date must be on or after the start date.');return}const cur=new Date(start+'T12:00:00'),last=new Date(end+'T12:00:00');while(cur<=last){dates.push([cur.getFullYear(),String(cur.getMonth()+1).padStart(2,'0'),String(cur.getDate()).padStart(2,'0')].join('-'));cur.setDate(cur.getDate()+1)}}else{dates=[...new Set([...document.querySelectorAll('.calendar-individual-date')].map(x=>x.value).filter(Boolean))];if(!dates.length){status('Add at least one valid date.');return}}let removed=0;dates.forEach(key=>{const old=calendarCodes[key]||[],list=Array.isArray(old)?old:(old?[old]:[]),next=list.filter(c=>!codes.includes(c));if(next.length!==list.length)removed++;if(next.length)calendarCodes[key]=next;else delete calendarCodes[key];if((list.includes('AL')||list.includes('ALR'))&&(!next.includes('AL')&&!next.includes('ALR')))delete leaveScheduledTimes[key]});localStorage.setItem(CALENDAR_CODES_KEY,JSON.stringify(calendarCodes));localStorage.setItem(LEAVE_TIMES_KEY,JSON.stringify(leaveScheduledTimes));$('calendarCodeDialog').close();renderArchiveCalendar();status(`${codes.join(', ')} removed from ${removed} ${removed===1?'date':'dates'}.`)});
let pendingSafetyBriefEntry=null;
function applyCalendarCodeEntries(dates,codes){dates.forEach(key=>{const old=calendarCodes[key]||[],list=Array.isArray(old)?old:(old?[old]:[]);calendarCodes[key]=[...new Set([...list,...codes])]});localStorage.setItem(CALENDAR_CODES_KEY,JSON.stringify(calendarCodes));$('calendarCodeDialog').close();renderArchiveCalendar();status(`${codes.join(', ')} added to ${dates.length} ${dates.length===1?'date':'dates'}.`)}
function safetyBriefDefaultFinish(start){const [sh,sm]=String(start||'08:00').split(':').map(Number),[dh,dm]=getSpareTermLength().split(':').map(Number),mins=(sh*60+sm)+(dh*60+dm);return String(Math.floor((mins%1440)/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')}
function startSafetyBriefTimeEntry(dates,codes){pendingSafetyBriefEntry={dates:[...dates],codes:[...codes],index:0,hours:{}};showSafetyBriefTimeEntry()}
function showSafetyBriefTimeEntry(){if(!pendingSafetyBriefEntry)return;const key=pendingSafetyBriefEntry.dates[pendingSafetyBriefEntry.index];$('safetyBriefTimeDate').textContent=`${dateDMY(key)} · Date ${pendingSafetyBriefEntry.index+1} of ${pendingSafetyBriefEntry.dates.length}. Enter the Safety Brief start and finish times.`;$('safetyBriefStartTime').value='08:00';$('safetyBriefFinishTime').value=safetyBriefDefaultFinish('08:00');$('safetyBriefTimeDialog').showModal()}
function cancelSafetyBriefTimeEntry(){pendingSafetyBriefEntry=null;$('safetyBriefTimeDialog').close()}
$('safetyBriefTimeSave')?.addEventListener('click',()=>{if(!pendingSafetyBriefEntry)return;const start=$('safetyBriefStartTime').value,finish=$('safetyBriefFinishTime').value,validTime=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v||''));if(!validTime(start)||!validTime(finish)||start===finish){status('Enter valid, different Safety Brief start and finish times.');return}const [sh,sm]=start.split(':').map(Number),[fh,fm]=finish.split(':').map(Number);let minutes=fh*60+fm-(sh*60+sm);if(minutes<0)minutes+=1440;if(minutes<=0||minutes>1440){status('The Safety Brief finish time must be later than the start time.');return}const key=pendingSafetyBriefEntry.dates[pendingSafetyBriefEntry.index];pendingSafetyBriefEntry.hours[key]=Number((minutes/60).toFixed(4));pendingSafetyBriefEntry.index++;if(pendingSafetyBriefEntry.index<pendingSafetyBriefEntry.dates.length){showSafetyBriefTimeEntry();return}Object.assign(safetyBriefHours,pendingSafetyBriefEntry.hours);localStorage.setItem(SB_HOURS_KEY,JSON.stringify(safetyBriefHours));const {dates,codes}=pendingSafetyBriefEntry;pendingSafetyBriefEntry=null;$('safetyBriefTimeDialog').close();applyCalendarCodeEntries(dates,codes)});
$('safetyBriefStartTime')?.addEventListener('change',()=>{$('safetyBriefFinishTime').value=safetyBriefDefaultFinish($('safetyBriefStartTime').value)});$('safetyBriefTimeCancel')?.addEventListener('click',cancelSafetyBriefTimeEntry);$('safetyBriefTimeClose')?.addEventListener('click',cancelSafetyBriefTimeEntry);$('safetyBriefTimeDialog')?.addEventListener('cancel',()=>{pendingSafetyBriefEntry=null});
$('calendarCodeSave')?.addEventListener('click',()=>{const codes=[...document.querySelectorAll('input[name="calendarCodeType"]:checked')].map(x=>x.value);if(!codes.length){status('Tick at least one leave or unavailability type.');return}let dates=[];if($('calendarDateMode').value==='range'){const start=$('calendarCodeStart').value,end=$('calendarCodeEnd').value;if(!start||!end){status('Select both a start and end date.');return}if(end<start){status('The end date must be on or after the start date.');return}const cur=new Date(start+'T12:00:00'),last=new Date(end+'T12:00:00');while(cur<=last){dates.push([cur.getFullYear(),String(cur.getMonth()+1).padStart(2,'0'),String(cur.getDate()).padStart(2,'0')].join('-'));cur.setDate(cur.getDate()+1)}}else{dates=[...new Set([...document.querySelectorAll('.calendar-individual-date')].map(x=>x.value).filter(Boolean))];if(!dates.length){status('Add at least one valid date.');return}}if(codes.includes('SB')){startSafetyBriefTimeEntry(dates,codes);return}applyCalendarCodeEntries(dates,codes)});
$('calendarCodeCancel')?.addEventListener('click',()=>$('calendarCodeDialog')?.close());$('calendarCodeCancelBottom')?.addEventListener('click',()=>$('calendarCodeDialog')?.close());
function renderArchivedShifts(){
 const list=$('archivedShifts');if(!list)return;const all=state.archivedShifts.slice().sort((a,b)=>String(b.archivedAt||b.updatedAt||'').localeCompare(String(a.archivedAt||a.updatedAt||'')));$('archiveCount').textContent=`${all.length} ${all.length===1?'archived shift':'archived shifts'}`;renderArchiveCalendar();const records=selectedArchiveDate?all.filter(r=>String(r.shift?.date||'').slice(0,10)===selectedArchiveDate):[];const dayTitle=$('archiveDayTitle');if(dayTitle)dayTitle.textContent=selectedArchiveDate?`Shifts on ${dateDMY(selectedArchiveDate)} (${records.length})`:'Select a highlighted day';list.className='archived-shifts '+(records.length?'':'empty');list.innerHTML=records.length?records.map(r=>{const date=dateDMY(r.shift?.date||'');const job=r.shift?.jobNumber||'No turn number';const count=(r.entries?.length||0);const when=r.archivedAt?fmt(r.archivedAt):'Archive date unavailable';const id=esc(r.archiveId||'');return `<article class="archive-record"><div class="archive-record-info"><strong>${esc(date)} · ${esc(job)}</strong><span>${count} ${count===1?'entry':'entries'} · ${esc(when)}</span></div><div class="archive-record-menu-wrap"><button type="button" class="entry-action entry-menu-trigger archive-shift-menu-trigger" data-archive-menu-toggle="${id}" aria-label="More options for archived shift" title="More options">⋯</button></div></article>`}).join(''):(selectedArchiveDate?'No archived shifts on this day.':'Select a highlighted calendar day to view its archived shifts.');

}
function archiveSearchFields(value,path='',out=[]){
 if(value===null||value===undefined)return out;
 if(typeof value==='string'||typeof value==='number'||typeof value==='boolean'){
  const text=String(value).trim();if(text&&!/^data:image\//i.test(text)&&text.length<12000)out.push({path:path||'Record',text});return out;
 }
 if(Array.isArray(value)){value.forEach((item,i)=>archiveSearchFields(item,`${path} ${i+1}`,out));return out}
 if(typeof value==='object'){Object.entries(value).forEach(([key,item])=>{if(/^(photo|image|thumbnail|blob|base64)$/i.test(key))return;archiveSearchFields(item,path?`${path} · ${key}`:key,out)})}
 return out;
}
function populateArchiveSearchTypes(){
 const select=$('archiveSearchType');if(!select)return;const current=select.value||'all';
 // Keep the search filter aligned with the actual Add issue / log entry picker.
 // Special capture flows save their archived entry under the shorter stored type.
 const options=[...document.querySelectorAll('#entryType option')].filter(o=>o.value&&!o.disabled&&!o.hidden).map(o=>({value:o.value==='Attach Photo to log'?'Photo':o.value,label:o.textContent.trim()}));
 const unique=options.filter((o,i)=>options.findIndex(x=>x.value===o.value)===i);
 select.innerHTML='<option value="all">All entry types</option>'+unique.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
 select.value=unique.some(o=>o.value===current)?current:'all';
}
function searchArchivedRecords(query,typeFilter='all'){
 const terms=String(query||'').toLocaleLowerCase('en-GB').trim().split(/\s+/).filter(Boolean);
 if(!terms.length)return [];
 return state.archivedShifts.map(record=>{
  const shift=record.shift||{}, date=dateDMY(shift.date||'');
  let fields;
  if(typeFilter==='all'){fields=archiveSearchFields(record);fields.push({path:'Shift date',text:date});}
  else {const selected=(record.entries||[]).filter(e=>String(e.type||'General Note').trim()===typeFilter);if(!selected.length)return null;fields=[];selected.forEach((entry,i)=>{fields.push({path:`Entry ${i+1} · Type`,text:String(entry.type||'General Note')});archiveSearchFields(entry,`Entry ${i+1}`,fields);if(entry.timestamp)fields.push({path:`Entry ${i+1} · Date`,text:fmt(entry.timestamp)});});fields.push({path:'Shift date',text:date});}
  const haystack=fields.map(x=>`${x.path} ${x.text}`).join(' ').toLocaleLowerCase('en-GB');
  if(!terms.every(term=>haystack.includes(term)))return null;
  const matches=[];for(const field of fields){if(terms.some(term=>(field.path+' '+field.text).toLocaleLowerCase('en-GB').includes(term))){const clean=field.text.replace(/\s+/g,' ').trim();if(clean&&!matches.some(x=>x.text===clean))matches.push({path:field.path,text:clean.slice(0,190)});if(matches.length>=3)break}}
  return {record,matches};
 }).filter(Boolean).sort((a,b)=>String(b.record.shift?.date||'').localeCompare(String(a.record.shift?.date||''))||String(b.record.archivedAt||'').localeCompare(String(a.record.archivedAt||'')));
}
function renderArchiveSearchResults(){
 const input=$('archiveSearchInput'),filter=$('archiveSearchType'),results=$('archiveSearchResults'),count=$('archiveSearchCount');if(!input||!results||!count)return;
 const query=input.value.trim(),typeFilter=filter?.value||'all';if(!query){count.textContent='Enter a search term to find archived records.';results.innerHTML=`<p class="muted archive-search-empty">${typeFilter==='all'?'Search covers every saved archived shift, including its train and log details.':`Search will be limited to ${esc(typeFilter)} entries.`}</p>`;return}
 const found=searchArchivedRecords(query,typeFilter);count.textContent=`${found.length} matching ${found.length===1?'archived shift':'archived shifts'}${typeFilter==='all'?'':` · ${typeFilter}`}`;
 results.innerHTML=found.length?found.map(({record,matches})=>`<button type="button" class="archive-search-result" data-archive-search-result="${esc(record.archiveId||'')}"><strong>${esc(dateDMY(record.shift?.date||''))} · ${esc(record.shift?.jobNumber||'No turn number')}</strong><span>${(record.entries||[]).length} log entries · ${(record.trains||[]).length} trains</span>${matches.map(m=>`<small><b>${esc(m.path)}:</b> ${esc(m.text)}</small>`).join('')}</button>`).join(''):'<p class="muted archive-search-empty">No archived shifts match that search and entry type. Try another type or choose All entry types.</p>';
}
$('archiveSearchOpen').addEventListener('click',()=>{$('archiveSearchInput').value='';populateArchiveSearchTypes();$('archiveSearchType').value='all';archiveSearchLastType='all';renderArchiveSearchResults();$('archiveSearchDialog').showModal();$('archiveSearchInput').focus()});
$('archiveSearchInput').addEventListener('input',renderArchiveSearchResults);let archiveSearchLastType='all';$('archiveSearchType').addEventListener('change',e=>{archiveSearchLastType=e.currentTarget.value||'all';renderArchiveSearchResults()});$('archiveSearchDialog').querySelector('form').addEventListener('submit',e=>e.preventDefault());
function closeArchiveSearch(){$('archiveSearchDialog').close()}
$('archiveSearchClose').addEventListener('click',closeArchiveSearch);$('archiveSearchDone').addEventListener('click',closeArchiveSearch);
$('archiveSearchResults').addEventListener('click',e=>{const button=e.target.closest('[data-archive-search-result]');if(!button)return;const record=state.archivedShifts.find(x=>x.archiveId===button.dataset.archiveSearchResult);if(!record)return;closeArchiveSearch();openArchivedShiftReadOnly(record)});
function downloadJson(filename,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
async function saveArchiveBackupFileAfterArchive(){await writeArchiveFiles()}
function incidentFallbackNumber(entry){const incidents=state.entries.filter(e=>e.type==='Incident');const index=incidents.findIndex(e=>e.id===entry.id);return entry.incidentNumber||(incidents.reduce((m,e)=>Math.max(m,Number(e.incidentNumber)||0),0)+(index>=0&&!entry.incidentNumber?1:1))}
function incidentTitle(entry){return String(entry.incidentName||'').trim()||`Incident ${incidentFallbackNumber(entry)}`}
function nextIncidentReference(){const job=String($('shiftJobNumber').value||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');const rawDate=String($('shiftDate').value||nowLocal());const match=rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);const date=match?`${match[3]}${match[2]}${match[1].slice(-2)}`:nowLocal().split('-').reverse().join('').slice(0,6);const prefix=job?`${job}-${date}-`:`${date}-`;const max=state.entries.filter(e=>e.type==='Incident'&&String(e.incidentRef||'').startsWith(prefix)).reduce((n,e)=>Math.max(n,Number(String(e.incidentRef).slice(prefix.length))||0),0);return `${prefix}${String(max+1).padStart(2,'0')}`;}
function reportLines(value){return String(value??'').split('\n').filter(line=>{const t=line.trim();if(!t)return false;return !/^[^:]+:\s*$/.test(t)&&!/^\s*(?:—|-|Not recorded|None recorded|Not specified|No headcode)\s*$/i.test(t)})}
function trainSummaryHeadcode(t,includeLocation=true,index=-1){
 const activity=String(t?.from||'');
 if(/TAXI|No Train/i.test(activity)||!t?.headcode||['N/A',''].includes(String(t.headcode)))return '';
 const progress=t?.trainiac?.progress||{};
 const cancelled=isCancelledTrain(t)||progress.type==='cancelled';
 const notStarted=progress.type==='not_started',finished=progress.type==='finished';
 const report=progress.last_report||{},raw=report.delay_minutes;
 const delay=raw===null||raw===undefined||raw===''?null:Number(raw);
 let tone='unknown',delayLabel='';
 if(cancelled)tone='late';
 else if(Number.isFinite(delay)){
  tone=delay<=10?'ontime':delay<=19?'warning':'late';
  if(delay>0)delayLabel=` +${Math.round(delay)} L`;
  else if(delay<0)delayLabel=` ${Math.round(Math.abs(delay))} E`;
 }
 const lifecycle=cancelled?'🚫':notStarted?'⏳':finished?'🏁':'';
 const location=report.location?.name||report.location?.crs||'';
 const title=cancelled?'Cancelled':notStarted?'Not started':finished?'Journey finished':tone==='ontime'?'On time / up to 10 min late':tone==='warning'?'11–19 min late':tone==='late'?'20+ min late':'Live status not available';
 const showLocation=!!location;
 return `<button type="button" class="train-summary-chip train-summary-${tone} worked-train-bubble" data-worked-train-bubble="${index}" title="Tap to open full train information · ${esc(title+(showLocation?' · Last reported location: '+location:''))}"><span class="train-summary-main"><i class="train-time-dot train-time-dot-${tone}" aria-hidden="true"></i>${esc(t.headcode)}${esc(delayLabel)}${lifecycle?` ${lifecycle}`:''}${showLocation&&!includeLocation?` ${esc(location)}`:''}</span>${showLocation&&includeLocation?`<small class="train-summary-location">${esc(location)}</small>`:''}</button>`;
}
function renderTrainSummary(){
 const trackingTitle=trackedServices.length?'📌 Tracked Services':'📌 Track Train(s)';
 const trackingHeading=document.querySelector('#trackServicePage .collapse-summary h2');
 if(trackingHeading)trackingHeading.textContent=trackingTitle;
 const trackingMenuButton=document.querySelector('.app-nav-menu [data-app-nav="trackServicePage"]');
 if(trackingMenuButton)trackingMenuButton.textContent=trackingTitle;
 const summary=$('trainsSummaryHeadcodes');if(!summary)return;
 summary.innerHTML=state.trains.map((t,i)=>trainSummaryHeadcode(t,true,i)).filter(Boolean).join('');
 summary.hidden=!summary.innerHTML;
 const menuCodes=$('appNavTrainCodes');
 if(menuCodes){
  menuCodes.innerHTML=state.trains.map((t,i)=>trainSummaryHeadcode(t,false,i)).filter(Boolean).join('');
  menuCodes.hidden=!menuCodes.innerHTML;
 }
 const mainMenuCodes=$('trackServicesSummaryCodes');
 if(mainMenuCodes){
  mainMenuCodes.innerHTML=trackedServices.map(item=>{
   const d=trackedStatusData(item);
   const location=d.notStarted?d.origin:(d.location||d.label);
   return `<span class="train-summary-chip train-summary-${d.dot}" title="${esc(location)}"><span class="train-summary-main"><i class="train-time-dot train-time-dot-${d.dot}" aria-hidden="true"></i>${esc(d.boardText)}</span><small class="train-summary-location">${esc(location)}</small></span>`;
  }).join('');
  mainMenuCodes.hidden=!mainMenuCodes.innerHTML;
 }
}
function renderShiftDetailsSummary(){
 const summary=$('shiftDetailsSummary');if(!summary)return;
 const job=String($('shiftJobNumber')?.value||'').trim();
 const on=String($('bookOn')?.value||'').trim();
 const off=String($('bookOff')?.value||'').trim();
 const parts=[];
 if(job)parts.push(`Job ${job}`);
 if(on)parts.push(`On ${on}`);
 if(off)parts.push(`Off ${off}`);
 summary.textContent=parts.join(' · ');
 summary.hidden=!parts.length;
 const menuSummary=$('appNavShiftSummary');if(menuSummary)menuSummary.textContent=parts.length?parts.join(' · '):'Shift details not entered';
}
function renderOperationalLogDayCount(){
 const node=$('appNavLogCount');if(!node)return;
 const target=String($('shiftDate')?.value||nowLocal()).slice(0,10);
 const count=state.entries.filter(entry=>{const d=new Date(entry.timestamp);if(Number.isNaN(d.getTime()))return false;const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return key===target}).length;
 node.textContent=`${count} ${count===1?'entry':'entries'} this day`;
}

function render(){
 renderShiftDetailsSummary();
 renderTrainSummary();
 renderTrackedServices();
 renderOperationalLogDayCount();
 $('trains').className=state.trains.length?'':'empty';
 $('trains').innerHTML=state.trains.length?state.trains.map((t,i)=>`<div class="trainrow${isCancelledTrain(t)?' cancelled-trainrow':''}"><div class="trainrow-main"><button type="button" class="trainrow-info-trigger" data-worked-train-detail="${i}" aria-label="Open full train information for ${esc(t.headcode)}" title="Tap for full train information"><strong>${esc(t.headcode)}${t.trainiac?.progress?.type==='finished'?' 🏁':''}</strong></button><div class="muted">${esc(t.from||'Working')}${trainCrsRoute(t)?` · ${esc(trainCrsRoute(t))}`:/(PASS|TAXI)/i.test(t.from||'')?` · ${esc(t.routeFrom||'—')} → ${esc(t.routeTo||'—')}`:''}${needsUnit(t.from)?' · '+unitText(t):''}${cancellationReasonText(t)?`<div class="muted cancellation-reason-inline">Cancellation reason: ${esc(cancellationReasonText(t))}</div>`:''}</div>${t.trainiac?`<div class="trainiac-status">${esc(trainiacStatusText(t.trainiac))}${t.trainiac.delayReason?`<div class="trainiac-reason">Delay reason: ${esc(t.trainiac.delayReason)}</div>`:''}${t.trainiac.progress?.type==='cancelled'&&t.trainiac.reason?`<div class="trainiac-reason">Cancellation reason: ${esc(t.trainiac.reason)}</div>`:''}<small>Traini · updated ${esc(t.trainiac.fetchedAt?new Date(t.trainiac.fetchedAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—')}</small></div>`:needsTrainiacLookup(t)?'<div class="trainiac-status trainiac-pending">Traini status: TBC</div>':''}</div><div class="entry-actions">${needsTrainiacLookup(t)?`<button type="button" class="entry-action" data-refresh-trainiac="${i}" aria-label="Refresh live train status" title="Refresh live status">↻</button>`:'' }<button type="button" class="entry-action" data-track-worked-train="${i}" aria-label="Track this train" title="Track this train">📌</button><button type="button" class="entry-action" data-edit-train="${i}" aria-label="Edit train" title="Edit train">✏️</button><button type="button" class="remove" data-train="${i}" aria-label="Remove train">Remove</button></div></div>`).join(''):'No trains added yet.';
 $('entries').className='entries '+(state.entries.length?'':'empty');
 $('entries').innerHTML=state.entries.length?groupedEntries(state.entries).map(item=>{if(item.kind==='defectGroup')return defectGroupHtml(item);if(item.kind==='passengerGroup')return passengerGroupHtml(item);const e=item.entry,i=item.index;const icons={'General Note':'📝','Update':'📋','Defect':'🔧','Passenger Counts':'🔢','Ticket acceptance':'🎟️','Control Message':'📟','Delay':'⏱️','Train Diversion':'🚧','Full and standing':'🛑','Assist':'🦮♿️','Reminder':'ℹ️','Incident':'🚨','Lost Property':'🧳','Late book off':'⌚️','Incident Report':'📄','Incident Report':'📄','Ticket commission':'💷','Shift equipment':'⚙️','Add shift pay':'💷','Crew / Staffing Issue':'🪪','Photo':'📸','Voice note':'🎤','Paperwork Complete (payment)':'📄'};const safety=e.type==='Defect'&&/Safety Critical/i.test(e.text);const cls=[e.pinned===true?'pinned-log-entry':'',e.type==='Reminder'?'reminder':'',e.type==='Incident'?'incident-entry':'',e.type==='Assist'?'assist-entry':'',e.type==='Control Message'?'control-entry':'',e.type==='Ticket acceptance'?'ticket-acceptance-entry':'',safety?'safety-critical':''].filter(Boolean).join(' ');const headcode=linkedHeadcode(e);const fsTime=fmt(e.timestamp).replace(/,\s*/,' ').replace(/:\d{2}$/,'');const fsStation=String(e.fullStandingStation||((String(e.text||'').match(/Last \/ current station:\s*([^\n]+)/i)||[])[1])||'');const fsCrs=e.fullStandingCrs||((fsStation.match(/\[([A-Z]{3})\]/i)||fsStation.match(/^([A-Z]{3})$/i)||[])[1]||'').toUpperCase();const assistStatusIcons={boarded:'🟢',alighted:'🔴','not-seen':'🫥',unknown:'❓',cancelled:'🚫'};const heading=e.type==='Full and standing'?`🔴 FULL & STANDING - ${fsTime}${fsCrs?' @ '+fsCrs:''}${headcode?' '+headcode:''}`:e.type==='Assist'?`🦮♿️ ASSIST${assistStatusIcons[e.assistStatus]?' '+assistStatusIcons[e.assistStatus]:''}`:(safety?'⚠️ ':'')+(icons[e.type]||'')+' '+(e.type==='Incident'?`INCIDENT — ${incidentTitle(e)}`:e.type==='Add shift pay'?'SHIFT PAYMENT TOTALS':String(e.type||'NOTE').toUpperCase());return `<article class="entry ${cls}"><div class="entrytop"><span>${e.pinned===true?'📌 ':''}${esc(heading)}${e.bookOnFlag?' 🚩':''}${e.type==='Lost Property'&&e.propertyReference?` <strong class="lost-property-reference">${esc(e.propertyReference)}</strong>`:''}${headcode&&e.type!=='Full and standing'?` <strong class="entry-headcode headcode-highlight">[${esc(headcode)}]</strong>`:''}${e.type==='Incident'&&e.incidentRef?` <span class="incident-ref-marker">${esc(e.incidentRef)}</span>`:''}</span><div class="entry-meta-actions"><time>${e.type==='Full and standing'?'':esc(fmt(e.timestamp))}${e.editedAt?`<span class="edited-stamp"> · Edited</span>`:''}</time><div class="entry-actions"><button type="button" class="entry-action entry-menu-trigger" data-entry-menu="${i}" aria-label="More options for ${esc(e.type||'log')} entry" title="More options">⋯</button></div></div></div><p>${e.type==='Ticket commission'?entryDetailsHtml({...e,text:String(e.text||'').replace(/^TOTAL COMMISSION:.*\n?/m,'')},false):entryDetailsHtml(e.type==='Incident'?{...e,updates:[]}:e,false)}</p>${incidentUpdatesHtml(e,i,false)}${e.type==='Ticket commission'&&/TOTAL COMMISSION:\s*£([0-9]+(?:\.[0-9]{2})?)/.test(e.text||'')?`<div class="commission-total-highlight">💷 Total shift commission: <strong>£${Number((String(e.text).match(/TOTAL COMMISSION:\s*£([0-9]+(?:\.[0-9]{2})?)/)||[])[1]).toFixed(2)}</strong></div>`:''}${e.audioData?`<div class="voice-note-attachment"><audio controls preload="none" src="${e.audioData}"></audio><a class="secondary voice-note-download" href="${e.audioData}" download="${esc(e.audioFileName||'voice-note.webm')}">⬇️ Save audio to device</a></div>`:''}${e.photo?`<img class="entry-photo" src="${e.photo}" alt="Photo attached to operational log entry">`:``}${renderLogAttachmentLinks(e.attachments)}</article>`}).join(''):'No log entries yet.';
 // Shift pay is shown in the Daily Log only when the user explicitly adds an 'Add shift pay' entry.
 $('entryCount').textContent=`${state.entries.length} ${state.entries.length===1?'entry':'entries'}`;
 renderArchivedShifts();
}
function shiftLengthText(on,off){if(!on||!off)return '';const [oh,om]=on.split(':').map(Number),[fh,fm]=off.split(':').map(Number);let n=fh*60+fm-(oh*60+om);if(n<0)n+=1440;return `${Math.floor(n/60)}h ${String(n%60).padStart(2,'0')}m`}
function isARShift(job){const value=String(job||'').trim();return /^A\/?R(?:\s|$)/i.test(value)||/^SPARE$/i.test(value)}
function isSpareOrSafetyBrief(job){return /^SB$/i.test(String(job||'').trim())}
function updateOriginalShiftHoursLine(){const line=$('originalShiftHoursLine');if(!line)return;line.hidden=!isARShift($('shiftJobNumber')?.value)||!originalShiftHours;line.textContent=originalShiftHours?`Original A/R shift length: ${originalShiftHours.toFixed(2)} hours`:'A/R original shift length not entered';}
function updateShiftJobNumberStyle(){const input=$('shiftJobNumber');if(!input)return;const safety=String(input.value||'').trim().toUpperCase()==='SB';input.classList.toggle('shift-safety-brief',safety);input.setAttribute('aria-label',safety?'Job Number — Safety Brief':'Job Number');}
function parseHoursInput(value){const raw=String(value||'').trim();if(/^\d{1,2}:\d{2}$/.test(raw)){const [h,m]=raw.split(':').map(Number);if(m<60&&h<=24&&(h<24||m===0))return h+m/60;return null}const n=Number(raw.replace(',','.'));return Number.isFinite(n)&&n>0&&n<=24?n:null}
function requestOriginalARHours(){if(!isARShift($('shiftJobNumber').value)||originalShiftHours)return;const entered=prompt('A/R (spare) shift entered. Enter the length of the original rostered shift (for example 8:40 or 8.67 hours). The average spare length from App Settings is pre-filled; change it if this shift was a different length.',getSpareTermLength());if(entered===null)return;const hours=parseHoursInput(entered);if(hours===null){alert('Please enter a valid shift length, for example 8:40 or 8.67 hours.');return}originalShiftHours=hours;updateOriginalShiftHoursLine();updateShiftLength();persist(true)}
function shiftPayEstimate(){const on=$('bookOn')?.value,off=$('bookOff')?.value,date=$('shiftDate')?.value,job=$('shiftJobNumber')?.value||'';let mins=null;if(isARShift(job)&&originalShiftHours)mins=Math.round(originalShiftHours*60);else if(isSpareOrSafetyBrief(job))mins=Math.round(spareTermHours()*60);else if(on&&off){const [oh,om]=on.split(':').map(Number),[fh,fm]=off.split(':').map(Number);mins=fh*60+fm-(oh*60+om);if(mins<0)mins+=1440}if(mins===null||!date)return null;const paperworkMinutes=state.entries.reduce((n,e)=>n+Number(e.paperworkPaidMinutes||0),0);const sunday=new Date(date+'T12:00:00').getDay()===0,rates=getPayRates(),rate=Number(sunday?rates.sunday:rates.weekday),paperworkPayment=paperworkMinutes/60*rate;return {mins,sunday,rate,pay:mins/60*rate,paperworkMinutes,paperworkPayment,defaulted:!on||!off}}
function updateShiftLength(){const on=$('bookOn')?.value,off=$('bookOff')?.value,out=$('shiftLength'),job=$('shiftJobNumber')?.value||'';if(!out)return;const estimate=shiftPayEstimate();out.textContent=on&&off?shiftLengthText(on,off):isARShift(job)&&originalShiftHours?`${Math.floor(originalShiftHours)}h ${String(Math.round((originalShiftHours%1)*60)).padStart(2,'0')}m (original shift)`:isSpareOrSafetyBrief(job)?`${shiftLengthText('00:00',getSpareTermLength())} (default)`: 'Not entered';const line=$('shiftPayEstimate');if(line){const e=estimate;line.textContent=e?`Basic shift pay: £${e.pay.toFixed(2)} (${e.sunday?'Sunday':'Monday–Saturday'} rate £${e.rate.toFixed(2)}/hour${e.defaulted?' · default / entered duration':''})${e.paperworkMinutes?` · Separate form payment: £${e.paperworkPayment.toFixed(2)}`:''}`:'Estimated shift pay: Enter date and shift times, or select A/R or SB duration'}}
$('shiftJobNumber').addEventListener('input',()=>{updateShiftJobNumberStyle();updateShiftLength();updateOriginalShiftHoursLine();renderShiftDetailsSummary();persist(true)});
$('shiftJobNumber').addEventListener('change',()=>{let job=String($('shiftJobNumber').value||'').trim().toUpperCase();if(job==='SPARE'){$('shiftJobNumber').value='A/R';job='A/R'}if(!isARShift(job))originalShiftHours=null;updateShiftJobNumberStyle();updateOriginalShiftHoursLine();if(isARShift(job))requestOriginalARHours();if(job==='REFRESH')persist(true);updateShiftLength();persist(true)});
$('shiftIsRDW').addEventListener('change',()=>{persist(true);renderPayPeriodGrossPay(commissionPayPeriods())});
['shiftDate','shiftNotes','bookOn','bookOff'].forEach(id=>$(id).addEventListener('input',()=>{if(['shiftDate','bookOn','bookOff'].includes(id)){updateShiftLength();render()}persist(true)}));
function updateUnitFields(){const job=String($('shiftJobNumber').value||'').trim().toUpperCase(),specialActivity=['REFRESH','ROUTES','OTHER'].includes(job),noHeadcode=specialActivity,activity=$('trainFrom').value,noTrain=/No Train/i.test(activity),trackingOnly=/Tracking only/i.test(activity),show=needsUnit(activity)&&!specialActivity&&!noTrain&&!trackingOnly,route=/(PASS|TAXI)/i.test(activity);$('trainCodeLabel').firstChild.textContent=route?'Headcode or Reference':'Headcode';$('trainCode').required=!noHeadcode&&!noTrain;$('trainCode').maxLength=route?40:4;$('trainCode').placeholder=(noHeadcode||noTrain)?'N/A':route?'Enter headcode or reference':'1V50';$('unitFields').classList.toggle('hidden',!show);$('unitNumber').required=show;$('trainFrom').disabled=false;['unitNumber','unitNumber2'].forEach((id)=>{const input=$(id);input.type='text';input.readOnly=false;input.inputMode='numeric';input.maxLength=6;input.placeholder=id==='unitNumber'?'Enter unit number':'Enter second unit number';attachFleetAutocomplete(input,'unit',{allowSpecial:true})});$('unitNumber2').closest('label').classList.toggle('hidden',false);if(!show){$('unitNumber').value='';$('unitNumber2').value=''}$('routeFields').classList.toggle('hidden',!route);$('trainRouteFrom').required=route;$('trainRouteTo').required=route;if(!route){$('trainRouteFrom').value='';$('trainRouteTo').value=''}}
$('trainFrom').addEventListener('change',updateUnitFields);
['trainWorkedFromCrs','trainWorkedToCrs'].forEach(id=>$(id)?.addEventListener('input',e=>{e.target.value=e.target.value.replace(/[^a-z]/gi,'').toUpperCase().slice(0,3)}));

function fleetRegisterUnits(){return window.XCFleetRegister?.getUnits?.()||[];}
function isRegisteredUnitNumber(value){const v=String(value||'').trim();return fleetRegisterUnits().some(u=>String(u.id)===v);}
function isRegisteredPvn(value,unitNumber=''){const v=String(value||'').trim();if(!v)return false;const units=fleetRegisterUnits();return units.some(u=>(!unitNumber||String(u.id)===String(unitNumber))&&(u.vehicles||[]).some(vehicle=>String(vehicle.number)===v));}
function fleetUnitValidationMessage(value){return `Unit ${value} is not in the Fleet & Vehicle Register. Add or correct the unit in App Settings → Fleet & Vehicle Register before using it.`;}
function attachFleetAutocomplete(input,kind,opts={}){
 if(!input||input.dataset.fleetAutocomplete==='1')return;
 input.dataset.fleetAutocomplete='1';
 if(!document.getElementById('fleetAutocompleteStyle')){const style=document.createElement('style');style.id='fleetAutocompleteStyle';style.textContent='.fleet-autocomplete-results{position:relative;z-index:20;display:grid;max-height:220px;overflow:auto;background:#fff;border:1px solid #c9bfc4;border-radius:0 0 9px 9px;box-shadow:0 5px 14px #0002;margin-top:-4px}.fleet-autocomplete-results[hidden]{display:none}.fleet-autocomplete-option{display:block;width:100%;text-align:left;padding:9px 11px;border:0;border-bottom:1px solid #eee;background:#fff;color:#241c20;font:inherit}.fleet-autocomplete-option:active,.fleet-autocomplete-option:focus{background:#f4e5eb;color:#85002b}.fleet-autocomplete-special{color:#b00020;font-weight:800;background:#fff7f8}.fleet-autocomplete-special:active,.fleet-autocomplete-special:focus{background:#f8e1e6;color:#8d0019}';document.head.appendChild(style)}
 input.type='text';input.inputMode='numeric';input.readOnly=false;input.maxLength=opts.allowSpecial?20:6;input.autocomplete='off';
 const panel=document.createElement('div');panel.className='fleet-autocomplete-results';panel.hidden=true;input.insertAdjacentElement('afterend',panel);
 const candidates=()=>{const units=fleetRegisterUnits();if(kind==='unit')return units.map(u=>({value:String(u.id),label:String(u.id),unit:String(u.id)}));const unit=String(opts.unitInput?.value||'').trim();return units.filter(u=>!unit||String(u.id)===unit).flatMap(u=>(u.vehicles||[]).map(v=>({value:String(v.number),label:`${v.number} · Unit ${u.id} · Coach ${v.coach||'—'}`,unit:String(u.id),coach:v.coach||''})))};
 const render=()=>{const q=input.value.trim();if(!/^\d*$/.test(q)&&!(opts.allowSpecial&&['N/A','CANCELLED','NOT YET KNOWN'].includes(q.toUpperCase()))){input.value=input.value.replace(/\D/g,'').slice(0,6)}panel.innerHTML='';if(opts.allowSpecial){[['N/A','Unit number not applicable.'],['Cancelled','Train or unit cancelled.'],['Not yet known','Unit allocation has not been confirmed.']].forEach(([value,description])=>{const button=document.createElement('button');button.type='button';button.className='fleet-autocomplete-option fleet-autocomplete-special';button.textContent=value+' – '+description;button.addEventListener('click',()=>{input.value=value;panel.hidden=true;input.dispatchEvent(new Event('change',{bubbles:true}));});panel.appendChild(button)});}const list=candidates().filter(x=>x.value.startsWith(input.value)).slice(0,30);if(list.length)list.forEach(item=>{const button=document.createElement('button');button.type='button';button.className='fleet-autocomplete-option';button.textContent=item.label;button.addEventListener('click',()=>{input.value=item.value;panel.hidden=true;input.dispatchEvent(new Event('change',{bubbles:true}));if(kind==='pvn'&&opts.coachTarget)opts.coachTarget.value=String(item.coach||'');});panel.appendChild(button)});panel.hidden=!panel.children.length||(!input.value&&!opts.allowSpecial)};
 input.addEventListener('input',render);input.addEventListener('focus',render);input.addEventListener('change',()=>{panel.hidden=true});
 input.addEventListener('blur',()=>setTimeout(()=>{panel.hidden=true},180));
 if(opts.unitInput)opts.unitInput.addEventListener('input',()=>{if(kind==='pvn'){input.value='';panel.hidden=true}});
}

let activeUnitInputId='unitNumber',unitKeypadValue='';
function renderUnitKeypad(){ $('unitKeypadDisplay').textContent=unitKeypadValue||'—'; }
function openUnitKeypad(inputId){activeUnitInputId=inputId;unitKeypadValue=String($(inputId).value||'');$('unitKeypadDialog').showModal();renderUnitKeypad();}

$('unitKeypadDialog').addEventListener('click',e=>{const key=e.target.closest('[data-unit-key]'),special=e.target.closest('[data-unit-special]'),action=e.target.closest('[data-unit-action]');if(key){if(!/^\d*$/.test(unitKeypadValue))unitKeypadValue='';if(unitKeypadValue.length<6)unitKeypadValue+=key.dataset.unitKey;renderUnitKeypad();return}if(special){unitKeypadValue=special.dataset.unitSpecial;renderUnitKeypad();return}if(action?.dataset.unitAction==='clear'){unitKeypadValue='';renderUnitKeypad();return}if(action?.dataset.unitAction==='backspace'){unitKeypadValue=unitKeypadValue.slice(0,-1);renderUnitKeypad();return}});
function closeUnitKeypad(save){if(save){const candidate=String(unitKeypadValue||'').trim();if(candidate&&!['N/A','CANCELLED','SET SWAP'].includes(candidate.toUpperCase())&&!isRegisteredUnitNumber(candidate)){status(fleetUnitValidationMessage(candidate));return}$(activeUnitInputId).value=unitKeypadValue;$(activeUnitInputId).dispatchEvent(new Event('change',{bubbles:true}));} $('unitKeypadDialog').close();}
$('unitKeypadUse').addEventListener('click',()=>closeUnitKeypad(true));$('unitKeypadCancel').addEventListener('click',()=>closeUnitKeypad(false));$('unitKeypadClose').addEventListener('click',()=>closeUnitKeypad(false));
// Add train click is handled by the early capture-phase listener above.
$('trainCancel').addEventListener('click',()=>$('trainDialog').close());$('trainClose').addEventListener('click',()=>$('trainDialog').close());$('shiftJobNumber').addEventListener('change',()=>{if(String($('shiftJobNumber').value||'').trim().toUpperCase()==='REFRESH')persist(true)});

const TRAINIAC_API='https://api.traini.ac/v1';
function needsTrainiacLookup(t){
 const activity=String(t?.from||'');
 return !!(t&&t.headcode&&/^[0-9][A-Z][0-9]{2}$/.test(t.headcode)&&!['N/A',''].includes(t.headcode)
   &&!/(PASS|TAXI)/i.test(activity)&&!/No Train/i.test(activity));
}
function trainiacPlaceName(p){return p?.name||p?.crs||'Unknown location'}
function trainiacDateTime(v){if(!v)return '';const d=new Date(v);return Number.isNaN(d.getTime())?'':d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
function trainiacStatusText(t){
 const p=t?.progress||{},r=p.last_report||{},loc=trainiacPlaceName(r.location),rawDelay=r.delay_minutes,delay=rawDelay===null||rawDelay===undefined||rawDelay===''?null:(Number.isFinite(Number(rawDelay))?Number(rawDelay):null);
 if(p.type==='cancelled')return 'Cancelled';
 if(p.type==='not_started')return 'TBC'+(p.departs?' · due '+trainiacDateTime(p.departs):'');
 if(p.type==='running')return (delay===null?'Running · delay information unavailable':delay>0?'Delayed · '+delay+' min late':delay<0?'Early · '+Math.abs(delay)+' min':'On time')+' · Current location: '+(r.location?loc:'Unavailable');
 if(p.type==='finished')return 'Finished'+(r.location?' · Last location: '+loc:'');
 if(p.type==='unknown')return 'Status unknown'+(r.location?' · Last location: '+loc:'');
 return 'Live status unavailable';
}
function trainiacChoiceLabel(run){
 const origin=trainiacPlaceName(run.origin),dest=trainiacPlaceName(run.destination),date=run.run_date||'Date unknown';
 const progress=run.progress||{},time=progress.departs||progress.last_report?.at||'';
 return `${origin} → ${dest} · ${date}${time?' · '+trainiacDateTime(time):''}`;
}
function trainiacQueryUrl(train){
 const q=new URLSearchParams();
 if(train?.train_id)q.set('train_id',train.train_id);
 else {
  q.set('headcode',train.headcode);
  if(train.origin)q.set('origin',train.origin);
  if(train.destination)q.set('destination',train.destination);
  if(train.run_date)q.set('date',train.run_date);
 }
 return `${TRAINIAC_API}/train?${q.toString()}`;
}
async function trainiacLookup(headcode,serviceDate){
 const q=new URLSearchParams({headcode:String(headcode||'').trim().toUpperCase()});
 if(serviceDate)q.set('date',serviceDate);
 const response=await fetch(`${TRAINIAC_API}/train?${q.toString()}`,{method:'GET',mode:'cors',credentials:'omit'});
 const payload=await response.json();
 if(!response.ok||payload?.type==='error')throw new Error(payload?.error?.message||payload?.error?.type||`Traini returned ${response.status}`);
 return (Array.isArray(payload.data)?payload.data:[]).filter(x=>String(x?.train?.headcode||'').toUpperCase()===String(headcode||'').trim().toUpperCase());
}
// The full-train-information dialog is managed by a separate controller scope.
// Expose the lookup explicitly so worked-train taps can reach the shared Traini API helper.
window.trainiacLookup=trainiacLookup;
async function trainiacDelayReason(run){
 const origin=run?.origin;
 const crs=origin?.type==='station'?origin?.crs:'';
 if(!crs)return '';
 try{
  const q=new URLSearchParams({limit:'100'});
  const response=await fetch(`${TRAINIAC_API}/departures/${encodeURIComponent(crs)}?${q.toString()}`,{method:'GET',mode:'cors',credentials:'omit'});
  if(!response.ok)return '';
  const payload=await response.json();
  const rows=Array.isArray(payload.data)?payload.data:[];
  const match=rows.find(x=>x?.train?.id&&x.train.id===run?.train?.id)
    ||rows.find(x=>String(x?.train?.headcode||'').toUpperCase()===String(run?.train?.headcode||'').toUpperCase());
  return String(match?.delay_reason||'').trim();
 }catch(err){console.warn('Traini delay reason lookup failed',err);return ''}
}
async function trainiacSelection(run){
 const progress=run?.progress||{},report=progress.last_report||{},delay=Number(report.delay_minutes);
 let delayReason='';
 if(progress.type==='running'&&Number.isFinite(delay)&&delay>0)delayReason=await trainiacDelayReason(run);
 return {
  train_id:run?.train?.id||null,
  headcode:run?.train?.headcode||'',
  operator:run?.train?.operator?.code||'',
  origin:run?.origin?.name||'',
  originCrs:run?.origin?.crs||'',
  destination:run?.destination?.name||'',
  destinationCrs:run?.destination?.crs||'',
  run_date:run?.run_date||'',
  progress,
  calling_points:run?.calling_points||run?.callingPoints||run?.calls||run?.stops||run?.route?.calling_points||run?.timetable?.calling_points||run?.train?.calling_points||run?.schedule?.calling_points||[],
  reason:progress.type==='cancelled'?(progress.reason||''):'',
  delayReason,
  fetchedAt:new Date().toISOString()
 };
}
function chooseTrainiacRun(runs,headcode){
 return new Promise(resolve=>{
  const dialog=$('trainiacMatchDialog'),list=$('trainiacMatchList');
  list.innerHTML=runs.map((run,i)=>`<button type="button" class="trainiac-match-option" data-trainiac-choice="${i}"><strong>${esc(trainiacChoiceLabel(run))}</strong><span>${esc(run.train?.operator?.name||run.train?.operator?.code||'CrossCountry')} · ${esc(run.progress?.type||'Status unknown')}${run.train?.id?' · ID '+esc(run.train.id):' · No train ID yet'}</span></button>`).join('');
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;dialog.close();dialog.removeEventListener('click',onClick);dialog.removeEventListener('cancel',onCancel);resolve(value)};
  const onClick=e=>{const b=e.target.closest('[data-trainiac-choice]');if(b){const i=Number(b.dataset.trainiacChoice);finish(Number.isInteger(i)&&runs[i]?runs[i]:null);return}if(e.target.closest('[data-trainiac-skip]'))finish(null)};
  const onCancel=()=>finish(null);
  dialog.addEventListener('click',onClick);dialog.addEventListener('cancel',onCancel);
  $('trainiacMatchSkip').onclick=()=>finish(null);$('trainiacMatchClose').onclick=()=>finish(null);
  dialog.showModal();
 });
}
async function getTrainiacSelection(headcode,serviceDate){
 try{
  const exact=await trainiacLookup(headcode,serviceDate);
  if(!exact.length)return null;
  if(exact.length>1){const chosen=await chooseTrainiacRun(exact,headcode);return chosen?await trainiacSelection(chosen):null;}
  return await trainiacSelection(exact[0]);
 }catch(err){console.warn('Traini lookup failed',err);return {headcode,lookupError:true,reason:'Traini lookup unavailable',fetchedAt:new Date().toISOString()}}
}

function trackedStatusData(item){
 const progress=item?.trainiac?.progress||{},report=progress.last_report||{};
 const raw=report.delay_minutes,delay=raw===null||raw===undefined||raw===''?null:Number(raw);
 const cancelled=progress.type==='cancelled';
 const notStarted=progress.type==='not_started';
 const location=report.location?.name||report.location?.crs||'';
 const origin=item?.trainiac?.origin||'Unknown origin';
 const destination=item?.trainiac?.destination||'Unknown destination';
 const operator=item?.trainiac?.operator||'Operator unavailable';
 let dot='unknown',label='Status unavailable',boardText=item.headcode;
 if(cancelled){dot='cancelled';label='Cancelled';boardText+='  🚫'}
 else if(notStarted){dot='unknown';label='Not started';boardText+='  ⏳'}
 else if(progress.type==='running'){
  if(Number.isFinite(delay)){dot=delay<=10?'ontime':delay<=19?'warning':'late';if(delay>0)boardText+=` +${Math.round(delay)}L`;else if(delay<0)boardText+=` ${Math.round(Math.abs(delay))}E`}
  label=location||'Running · location unavailable';
 }else if(progress.type==='finished'){dot=Number.isFinite(delay)?(delay<=10?'ontime':delay<=19?'warning':'late'):'unknown';label='Finished';boardText+='  🏁'}
 return {progress,report,delay,location,origin,destination,operator,dot,label,boardText,cancelled,notStarted};
}

function trackedServiceCard(item,index,compact=false){
 const d=trackedStatusData(item),run=item.trainiac||{};
 const delayText=d.delay===null?'—':d.delay>0?`+${Math.round(d.delay)}L`:d.delay<0?`${Math.round(Math.abs(d.delay))}E`:'On time';
 const locationText=d.notStarted?d.origin:(d.location||d.label);
 const operatorCode=d.operator||'—';
 return `<details class="tracked-service-card ${compact?'tracked-service-compact':''}">
 <summary class="tracked-service-summary">
  <span class="tracked-dot tracked-dot-${d.dot}"></span>
  <span class="tracked-summary-headcode">${esc(item.headcode)}${d.symbol?' '+d.symbol:''}</span>
  <span class="tracked-summary-delay">${esc(delayText)}</span>
  <span class="tracked-summary-location">${esc(locationText)}</span>
  <span class="tracked-summary-operator">${esc(operatorCode)}</span>
  <span class="tracked-summary-chevron">⌄</span>
 </summary>
 <div class="tracked-service-expanded">
  <div class="tracked-board"><span class="tracked-dot tracked-dot-${d.dot}"></span><strong>${esc(d.boardText)}</strong><span class="tracked-pin">📌</span></div>
  <div class="tracked-service-details">
   <div><b>Current location:</b> ${esc(locationText)}</div>
   <div><b>Delay:</b> ${d.delay===null?'—':d.delay>0?`${Math.round(d.delay)} min late`:d.delay<0?`${Math.round(Math.abs(d.delay))} min early`:'On time'}</div>
   <div><b>Origin → Destination:</b> ${esc(d.origin)} → ${esc(d.destination)}</div>
   <div><b>Operator:</b> ${esc(operatorCode)}</div>
   <div><b>Service status:</b> ${esc(d.progress.type||'Status unavailable')}${d.symbol?' '+d.symbol:''}</div>
  </div>
  ${d.location&&d.progress.type==='running'?`<div class="tracked-map-note">📍 Last reported position: ${esc(d.location)}</div>`:''}
  <div class="tracked-card-actions"><small>Updated ${esc(run.fetchedAt?new Date(run.fetchedAt).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'Not yet updated')}</small><button type="button" class="danger" data-clear-tracked="${index}">Clear train</button></div>
 </div>
 </details>`;
}

function renderTrackedServices(){
 const pageList=$('trackedServicesPageList');
 const visible=trackedServices.length>0;
 if(pageList)pageList.innerHTML=visible?trackedServices.map((t,i)=>trackedServiceCard(t,i,false)).join(''):'<p class="muted">No services pinned yet. Enter a headcode above to start tracking.</p>';
 renderTrainSummary();
 const mapWrap=$('trackedServicesMapWrap');
 if(mapWrap)mapWrap.hidden=!(trackedServices.length||state.trains.some(t=>t?.headcode&&!/TAXI|No Train|Tracking only/i.test(String(t.from||''))));
 if($('trackedServicesMapDialog')?.open)renderTrackedServicesMap();
}




let trackedMap=null,trackedMapLayer=null,trackedStationRows=null,trackedRoutesVisible=true,trackedBaseLayers=null,trackedMapType='standard';
function mapServiceStatus(item){
 const progress=item?.trainiac?.progress||{};
 const report=progress.last_report||{};
 const raw=report.delay_minutes;
 const delay=raw===null||raw===undefined||raw===''?null:Number(raw);
 const cancelled=progress.type==='cancelled'||isCancelledTrain(item);
 const notStarted=progress.type==='not_started';
 let tone='unknown',suffix='',symbol='';
 if(cancelled){tone='late';symbol='🚫'}
 else if(notStarted){tone='unknown';symbol='⏳'}
 else if(progress.type==='finished'){symbol='🏁'}
 if(!cancelled&&!notStarted&&Number.isFinite(delay)){
  tone=delay<=10?'ontime':delay<=19?'warning':'late';
  if(delay>0)suffix=` +${Math.round(delay)}L`;
  else if(delay<0)suffix=` ${Math.round(Math.abs(delay))}E`;
 }
 const loc=report.location||{};
 const locationName=loc.name||loc.crs||'';
 return {tone,delay,suffix,symbol,locationName,origin:item?.trainiac?.origin||'',originCrs:item?.trainiac?.originCrs||'',destination:item?.trainiac?.destination||'',operator:item?.trainiac?.operator||'',cancelled,notStarted,progress,report};
}
async function renderTrackedServicesMap(){
 const dialog=$('trackedServicesMapDialog'),canvas=$('trackedServicesFullMap');
 if(!dialog||!canvas||!dialog.open)return;
 const all=[
  ...trackedServices.map(item=>({...item,_mapSource:'Pinned'})),
  ...state.trains.filter(t=>t?.headcode&&!/TAXI|No Train|Tracking only/i.test(String(t.from||''))).map(item=>({...item,_mapSource:'Worked'}))
 ];
 const candidates=all.map(item=>({item,status:mapServiceStatus(item)}));
 const trainSelect=$('trackedTrainSelect');
 if(trainSelect){const current=trainSelect.value||'all';trainSelect.innerHTML='<option value="all">All trains</option>'+candidates.map((x,i)=>`<option value="${i}">${esc(x.item.headcode||'Train '+(i+1))} · ${esc(x.item._mapSource)}</option>`).join('');trainSelect.value=[...trainSelect.options].some(o=>o.value===current)?current:'all';}
 const selectedTracked=trainSelect?.value||'all';
 const visibleCandidates=selectedTracked==='all'?candidates:candidates.filter((x,i)=>String(i)===selectedTracked);
 if(!window.L){canvas.innerHTML='<p class="muted">The map library is unavailable.</p>';return}
 if(!trackedStationRows){
  try{const response=await fetch('./stations.json',{cache:'no-store'});trackedStationRows=response.ok?await response.json():[]}
  catch{trackedStationRows=[]}
 }
 const locate=status=>{
  const loc=status.report?.location||{};
  const code=String(loc.crs||'').toUpperCase();
  const name=String(loc.name||'').trim().toLowerCase();
  let station=trackedStationRows.find(s=>code&&String(s.code||'').toUpperCase()===code);
  if(!station&&name)station=trackedStationRows.find(s=>String(s.name||'').trim().toLowerCase()===name);
  if(!station&&(status.notStarted||status.cancelled)&&status.originCrs)station=trackedStationRows.find(s=>String(s.code||'').toUpperCase()===String(status.originCrs).toUpperCase());
  if(!station&&(status.notStarted||status.cancelled)&&status.origin)station=trackedStationRows.find(s=>String(s.name||'').trim().toLowerCase()===String(status.origin).trim().toLowerCase());
  return station;
 };
 const located=visibleCandidates.map(({item,status})=>{
  const station=locate(status);
  if(!station)return null;
  const lat=Number(station.lat),lon=Number(station.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;
  return {item,status,station,lat,lon};
 }).filter(Boolean);
 if(!located.length){
  canvas.innerHTML='<div class="tracked-map-empty">No train positions can currently be matched to the station directory. Live reported positions will appear here when available.</div>';
  if(trackedMap){trackedMap.remove();trackedMap=null;trackedMapLayer=null}
  return;
 }
 // The map is created only after the dialog is visible, avoiding Leaflet's zero-size hidden-container bug.
 if(!trackedMap){
  canvas.innerHTML='';
  trackedMap=L.map(canvas,{zoomControl:false,scrollWheelZoom:true}).setView([located[0].lat,located[0].lon],7);
  L.control.zoom({position:'topright'}).addTo(trackedMap);
  const settingsControl=L.control({position:'topleft'});settingsControl.onAdd=()=>{const box=L.DomUtil.create('div','leaflet-control map-options-control');box.innerHTML='<details><summary>⚙ Map options</summary><div class=\"map-options-menu\"></div></details>';L.DomEvent.disableClickPropagation(box);L.DomEvent.disableScrollPropagation(box);const menu=box.querySelector('.map-options-menu');['trackedTrainSelect','trackedMapType','trackedRoutesToggle'].forEach(id=>{const field=$(id)?.closest('label');if(field)menu.appendChild(field)});return box};settingsControl.addTo(trackedMap);
  trackedBaseLayers={
   standard:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}),
   railway:L.tileLayer('https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',{maxZoom:19,opacity:.82,attribution:'© OpenRailwayMap'}),
   satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'})
  };
  trackedMapType=$('trackedMapType')?.value||'standard';trackedBaseLayers[trackedMapType==='satellite'?'satellite':'standard'].addTo(trackedMap);if(trackedMapType==='railway')trackedBaseLayers.railway.addTo(trackedMap);
  trackedMapLayer=L.layerGroup().addTo(trackedMap);
 }
 const requestedType=$('trackedMapType')?.value||trackedMapType||'standard';
 if(trackedBaseLayers&&requestedType!==trackedMapType){Object.values(trackedBaseLayers).forEach(layer=>{if(trackedMap.hasLayer(layer))trackedMap.removeLayer(layer)});trackedBaseLayers[requestedType==='satellite'?'satellite':'standard'].addTo(trackedMap);if(requestedType==='railway')trackedBaseLayers.railway.addTo(trackedMap);trackedMapType=requestedType;}
 trackedMapLayer.clearLayers();
 const bounds=[];
 const merged=new Map();
 located.forEach(point=>{
  const id=point.item.trainiac?.train_id||`${point.item.headcode}|${point.item.trainiac?.run_date||''}`;
  const key=`${point.item.headcode}|${id}|${point.lat.toFixed(4)}|${point.lon.toFixed(4)}`;
  const existing=merged.get(key);
  if(existing)existing.sources.add(point.item._mapSource);
  else merged.set(key,{...point,sources:new Set([point.item._mapSource])});
 });
 const routeColours=['#d71920','#1565c0','#008a45','#8e44ad','#e67e22','#008c95','#c2185b','#5d6d7e'];
 if(trackedRoutesVisible){
  visibleCandidates.forEach(({item,status},index)=>{
   const raw=status.calling_points?.length?status.calling_points:(item.trainiac?.calling_points||[]);
   if(!Array.isArray(raw)||!raw.length)return;
   const sequence=[{name:status.origin,crs:status.originCrs},...raw.map(x=>x.station||x.location||x),{name:status.destination}];
   const route=[],seen=new Set();
   sequence.forEach(place=>{
    const value=typeof place==='string'?{name:place}:place||{};
    const code=String(value.crs||value.code||'').toUpperCase(),name=String(value.name||'').trim().toLowerCase();
    let st=trackedStationRows.find(x=>code&&String(x.code||'').toUpperCase()===code);
    if(!st&&name)st=trackedStationRows.find(x=>String(x.name||'').trim().toLowerCase()===name);
    if(!st)return;
    const a=Number(st.lat),b=Number(st.lon);if(!Number.isFinite(a)||!Number.isFinite(b))return;
    const key=String(st.code||`${a},${b}`);if(seen.has(key))return;seen.add(key);route.push([a,b]);
   });
   if(route.length>1)L.polyline(route,{color:routeColours[index%routeColours.length],weight:4,opacity:.78,dashArray:'8 6'}).addTo(trackedMapLayer).bindPopup(`<strong>${esc(item.headcode||'Train')} route</strong><br>${route.length} mapped calling points`);
  });
 }
 merged.forEach(point=>{
  const {item,status,station,lat,lon,sources}=point;
  const dot=status.tone==='ontime'?'#19b85a':status.tone==='warning'?'#f0bd22':status.tone==='late'?'#d51f35':'#89909a';
  const isWorked=sources.has('Worked');
  const text=`${item.headcode}${status.suffix}${status.symbol?' '+status.symbol:''}`;
  const icon=L.divIcon({className:'tracked-map-marker-wrap',html:`<div class="tracked-map-marker"><span class="tracked-map-dot" style="background:${dot}"></span><span class="tracked-map-led">${isWorked?'⭐️ ':''}${esc(text)}</span></div>`,iconSize:null,iconAnchor:[8,16]});
  const details=[`<strong>${isWorked?'⭐️ ':''}${esc(item.headcode)}</strong> ${status.symbol||''}`,`<span>${esc([...sources].join(' · '))}${isWorked?' · ⭐️ Entered as a train worked':''}</span>`,`<span>${esc(station.name||station.code)}</span>`,status.origin||status.destination?`<span>${esc(status.origin)} → ${esc(status.destination)}</span>`:'',status.operator?`<span>Operator: ${esc(status.operator)}</span>`:'',status.delay!==null&&Number.isFinite(status.delay)?`<span>${status.delay>0?`${Math.round(status.delay)} min late`:status.delay<0?`${Math.round(Math.abs(status.delay))} min early`:'On time'}</span>`:'',status.notStarted?'<span>Not started</span>':status.cancelled?'<span>Cancelled</span>':''].filter(Boolean).join('<br>');
  L.marker([lat,lon],{icon}).bindPopup(details).addTo(trackedMapLayer);
  bounds.push([lat,lon]);
 });
 // Default overview: show the whole UK, including Northern Ireland and Shetland.
 // Service markers remain plotted; zoom in manually for local detail.
 const ukOverview=L.latLngBounds([[49.8,-8.7],[60.9,2.1]]);
 trackedMap.fitBounds(ukOverview,{padding:[18,18],animate:false});
 requestAnimationFrame(()=>trackedMap?.invalidateSize({pan:false}));
}

async function addTrackedService(headcode,serviceDate){
 status(`Looking up ${headcode}…`);
 const selection=await getTrainiacSelection(headcode,serviceDate);
 if(!selection){status(`No service found for ${headcode}. Check the headcode and try again.`);return}
 if(selection.train_id&&trackedServices.some(x=>x.headcode===headcode&&x.trainiac?.train_id===selection.train_id)){status(`${headcode} — this exact service is already pinned.`);return}
 trackedServices.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2),headcode,addedAt:stamp(),trainiac:selection});
 saveTrackedServices();renderTrackedServices();status(`${headcode} pinned for tracking.`);
}
async function refreshTrackedService(index){
 const item=trackedServices[index];if(!item)return;
 try{
  const runs=await trainiacLookup(item.headcode,$('shiftDate').value||nowLocal());
  let run=item.trainiac?.train_id?runs.find(x=>x?.train?.id===item.trainiac.train_id):null;
  if(!run&&item.trainiac?.run_date)run=runs.find(x=>String(x.run_date)===String(item.trainiac.run_date));
  if(!run&&runs.length===1)run=runs[0];
  if(run)item.trainiac=await trainiacSelection(run);
  else item.trainiac={...item.trainiac,lookupError:true,reason:'No current train update',fetchedAt:stamp()};
 }catch(error){item.trainiac={...item.trainiac,lookupError:true,reason:'Live status temporarily unavailable',fetchedAt:stamp()}}
 saveTrackedServices();renderTrackedServices();if($('trackedServicesMapDialog')?.open)renderTrackedServicesMap();
}
async function refreshAllTrackedServices(){
 if(document.visibilityState!=='visible'||!trackedServices.length)return;
 for(let i=0;i<trackedServices.length;i++)await refreshTrackedService(i);
}
$('trackedRoutesToggle')?.addEventListener('change',e=>{trackedRoutesVisible=!!e.target.checked;renderTrackedServicesMap()});
$('trackedTrainSelect')?.addEventListener('change',()=>renderTrackedServicesMap());$('trackedMapType')?.addEventListener('change',()=>renderTrackedServicesMap());
$('openTrackedServicesMap')?.addEventListener('click',()=>{
 const dialog=$('trackedServicesMapDialog');if(!dialog)return;
 dialog.showModal();
 requestAnimationFrame(()=>renderTrackedServicesMap());
});
$('closeTrackedServicesMap')?.addEventListener('click',()=>{$('trackedServicesMapDialog')?.close()});
$('refreshTrackedServicesMap')?.addEventListener('click',async()=>{await refreshAllTrackedServices();await renderTrackedServicesMap();});
$('trackedServicesMapDialog')?.addEventListener('close',()=>{if(trackedMap){setTimeout(()=>trackedMap?.invalidateSize({pan:false}),80)}});
$('trackServiceForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const input=$('trackServiceHeadcode'),code=cleanHead(input.value);
 if(!/^[0-9][A-Z][0-9]{2}$/.test(code)){input.focus();status('Enter a valid four-character headcode, for example 1V50.');return}
 await addTrackedService(code,$('shiftDate').value||nowLocal());input.value='';
});
document.addEventListener('click',async e=>{
 const clear=e.target.closest('[data-clear-tracked]');
 if(clear){const index=Number(clear.dataset.clearTracked);trackedServices.splice(index,1);saveTrackedServices();renderTrackedServices();return}
 const track=e.target.closest('[data-track-worked-train]');
 if(track){const t=state.trains[Number(track.dataset.trackWorkedTrain)];if(t?.headcode)await addTrackedService(t.headcode,$('shiftDate').value||nowLocal());return}
});
$('clearAllTrackedServices')?.addEventListener('click',async()=>{
 if(!trackedServices.length)return;
 const confirmed=await customConfirm({title:'Clear tracked services?',message:`Remove all ${trackedServices.length} pinned services from the tracker?`,accept:'Clear all',danger:true});
 if(!confirmed)return;trackedServices=[];saveTrackedServices();renderTrackedServices();status('All tracked services cleared.');
});

$('openCustomerServiceDiaryMenu')?.addEventListener('click',()=>{window.location.href='./customer-service-issues.html'});
$('noWorkedTrainClose')?.addEventListener('click',()=>$('noWorkedTrainDialog').close());
$('noWorkedTrainAdd')?.addEventListener('click',()=>{$('noWorkedTrainDialog').close();$('addTrain').click()});
document.querySelector('[data-app-nav="trainsSection"]')?.addEventListener('click',()=>{if(!state.trains.length)$('noWorkedTrainDialog')?.showModal()});
let trackedMinute=-1;
setInterval(()=>{if(document.visibilityState!=='visible')return;const minute=new Date().getMinutes();if(minute!==trackedMinute){trackedMinute=minute;refreshAllTrackedServices()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshAllTrackedServices()});

let trainiacRefreshBusy=false;
async function refreshAllTrainiac(){if(trainiacRefreshBusy)return;trainiacRefreshBusy=true;try{for(let i=0;i<state.trains.length;i++){if(state.trains[i]?.trainiac)await refreshTrainiacFor(i)}}finally{trainiacRefreshBusy=false}}
async function refreshTrainiacFor(index){
 const t=state.trains[index];if(!needsTrainiacLookup(t))return;
 const old=t.trainiac||{};
 if(!old.train_id&&!old.run_date){
  const selected=await getTrainiacSelection(t.headcode,$('shiftDate').value||'');
  t.trainiac=selected||null;render();persist(true);return;
 }
 try{
  const response=await fetch(trainiacQueryUrl({...old,headcode:t.headcode}),{method:'GET',mode:'cors',credentials:'omit'});
  const payload=await response.json();
  if(!response.ok||payload?.type==='error')throw new Error(payload?.error?.message||payload?.error?.type||'Traini lookup failed');
  const runs=(Array.isArray(payload.data)?payload.data:[]).filter(x=>String(x?.train?.headcode||'').toUpperCase()===t.headcode);
  let run=old.train_id?runs.find(x=>x?.train?.id===old.train_id):runs.find(x=>String(x?.run_date||'')===String(old.run_date||''));
  if(!run&&runs.length===1)run=runs[0];
  if(!run){t.trainiac={...old,lookupError:true,reason:'No current train update',fetchedAt:new Date().toISOString()}}
  else t.trainiac=await trainiacSelection(run);
  render();persist(true);
 }catch(err){console.warn('Traini refresh failed',err);t.trainiac={...old,lookupError:true,reason:'Live status temporarily unavailable',fetchedAt:new Date().toISOString()};render();persist(true)}
}

$('trainForm').addEventListener('submit',async e=>{e.preventDefault();
if(/Tracking only/i.test($('trainFrom').value)){
 const code=cleanHead($('trainCode').value);
 if(!/^[0-9][A-Z][0-9]{2}$/.test(code)){status('Enter a valid four-character headcode, for example 1V50.');$('trainCode').focus();return}
 await addTrackedService(code,$('shiftDate').value||'');
 $('trainDialog').close();$('trainFrom').value='🚆 Working';$('trainForm').reset();updateUnitFields();return;
}
const job=String($('shiftJobNumber').value||'').trim().toUpperCase(),refresh=job==='REFRESH',specialActivity=['REFRESH','ROUTES','OTHER'].includes(job),noHeadcode=specialActivity;const noTrain=/No Train/i.test($('trainFrom').value),route=/(PASS|TAXI)/i.test($('trainFrom').value),rawCode=$('trainCode').value.trim(),code=(noHeadcode||noTrain)?'N/A':route?rawCode:cleanHead(rawCode),rawUnit=$('unitNumber').value.trim().toUpperCase(),rawUnit2=$('unitNumber2').value.trim().toUpperCase(),normaliseUnit=v=>['NA','N/A'].includes(v)?'N/A':['CANCELLED','NOT YET KNOWN','SET SWAP'].includes(v)?(v==='CANCELLED'?'Cancelled':v==='NOT YET KNOWN'?'Not yet known':'Set Swap'):v.replace(/\D/g,''),unit=specialActivity?'':normaliseUnit(rawUnit),unit2=specialActivity?'':normaliseUnit(rawUnit2),specialUnit=v=>['N/A','Cancelled','Not yet known','Set Swap'].includes(v);if(!noHeadcode&&!noTrain&&(!code||(!route&&!/^[0-9][A-Z][0-9]{2}$/.test(code)))){status(route?'Enter a headcode or reference.':'Enter a valid four-character headcode, for example 1V50.');$('trainCode').focus();return}if(needsUnit($('trainFrom').value)&&!specialActivity&&!noTrain&&!specialUnit(unit)&&unit.length!==6){status('Enter a six-digit unit number.');$('unitNumber').focus();return}if(needsUnit($('trainFrom').value)&&!specialActivity&&!noTrain&&unit2&&!specialUnit(unit2)&&unit2.length!==6){status('Second unit number must be six digits, or left blank.');$('unitNumber2').focus();return}if(needsUnit($('trainFrom').value)&&!specialActivity&&!noTrain){if(unit&&!specialUnit(unit)&&!isRegisteredUnitNumber(unit)){status(fleetUnitValidationMessage(unit));$('unitNumber').focus();return}if(unit2&&!specialUnit(unit2)&&!isRegisteredUnitNumber(unit2)){status(fleetUnitValidationMessage(unit2));$('unitNumber2').focus();return}}const routeFrom=$('trainRouteFrom').value.trim(),routeTo=$('trainRouteTo').value.trim();const workFromCrs=$('trainWorkedFromCrs').value.trim().toUpperCase(),workToCrs=$('trainWorkedToCrs').value.trim().toUpperCase();await stationDirectoryReady;if((workFromCrs&&(!/^[A-Z]{3}$/.test(workFromCrs)||!stationNameByCrs[workFromCrs]))||(workToCrs&&(!/^[A-Z]{3}$/.test(workToCrs)||!stationNameByCrs[workToCrs]))||Boolean(workFromCrs)!==Boolean(workToCrs)){status('Choose valid FROM and TO station CRS codes from the station lookup, or leave both blank.');(!/^[A-Z]{3}$/.test(workFromCrs)?$('trainWorkedFromCrs'):$('trainWorkedToCrs')).focus();return}if(route&&(!routeFrom||!routeTo)){status('Enter both the FROM and TO locations.');(!routeFrom?$('trainRouteFrom'):$('trainRouteTo')).focus();return}let cancellationReason='';if([unit,unit2].includes('Cancelled')){cancellationReason=await chooseCancellationReason(editingTrainIndex!==null?cancellationReasonText(state.trains[editingTrainIndex]):'');if(cancellationReason===null)return;}const previousTrain=editingTrainIndex===null?null:state.trains[editingTrainIndex],trainRecord={from:$('trainFrom').value,headcode:code,unit:needsUnit($('trainFrom').value)&&!specialActivity&&!noTrain?unit:'',unit2:needsUnit($('trainFrom').value)&&!specialActivity&&!noTrain?unit2:'',routeFrom:route?routeFrom:'',routeTo:route?routeTo:'',workFromCrs,workToCrs,workFromName:stationNameByCrs[workFromCrs]||'',workToName:stationNameByCrs[workToCrs]||'',cancellationReason,addedAt:editingTrainIndex===null?stamp():(previousTrain?.addedAt||stamp())};if(needsTrainiacLookup(trainRecord)){if(previousTrain?.headcode===code&&previousTrain?.trainiac)trainRecord.trainiac=previousTrain.trainiac;else trainRecord.trainiac=await getTrainiacSelection(code,$('shiftDate').value||'');}if(editingTrainIndex===null)state.trains.push(trainRecord);else state.trains[editingTrainIndex]={...previousTrain,...trainRecord};editingTrainIndex=null;$('trainDialog').close();$('trainDialog').querySelector('.dialoghead h2').textContent='Add train';$('trainSubmit').textContent='Add train';render();persist()});
// Voice note recorder: stored as a data URL in the shift diary so it survives reloads and archives.
let voiceRecorder=null,voiceStream=null,voiceChunks=[],voiceBlob=null,voicePreviewUrl='',voiceRecordStartedAt=0,voiceTimerInterval=null,voiceStopTimeout=null,voiceRecordingToken=0,voiceSaving=false,voiceSaveToken=0;
function voiceElapsedSeconds(){return voiceRecordStartedAt?Math.min(120,Math.floor((Date.now()-voiceRecordStartedAt)/1000)):0}
function formatVoiceTime(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function updateVoiceTimer(){const seconds=voiceRecorder?.state==='recording'?voiceElapsedSeconds():Number($('voiceNoteTimer').dataset.seconds||0);const timer=$('voiceNoteTimer');timer.textContent=formatVoiceTime(seconds);timer.classList.remove('timer-green','timer-orange','timer-red','timer-idle');timer.classList.add(seconds<=60?'timer-green':seconds<=90?'timer-orange':'timer-red');timer.dataset.seconds=String(seconds)}
function stopVoiceTimer(){if(voiceTimerInterval){clearInterval(voiceTimerInterval);voiceTimerInterval=null}if(voiceStopTimeout){clearTimeout(voiceStopTimeout);voiceStopTimeout=null}}
function stopVoiceCapture(){stopVoiceTimer();if(voiceRecorder&&voiceRecorder.state==='recording'){try{voiceRecorder.stop()}catch{}}if(voiceStream){voiceStream.getTracks().forEach(t=>t.stop());voiceStream=null}$('voiceNoteStart').disabled=false;$('voiceNoteStop').disabled=true}
function clearVoiceRecording(){
  // Invalidate both a live recording and any pending microphone permission request.
  voiceRecordingToken++;voiceSaveToken++;stopVoiceTimer();
  const recorder=voiceRecorder;voiceRecorder=null;
  if(recorder){try{recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null;if(recorder.state!=='inactive')recorder.stop()}catch{}}
  if(voiceStream){voiceStream.getTracks().forEach(track=>{try{track.stop()}catch{}});voiceStream=null}
  voiceChunks.length=0;voiceBlob=null;voiceRecordStartedAt=0;
  if(voicePreviewUrl){try{URL.revokeObjectURL(voicePreviewUrl)}catch{}voicePreviewUrl=''}
  const preview=$('voiceNotePreview');try{preview.pause()}catch{};try{preview.srcObject=null}catch{};preview.removeAttribute('src');preview.removeAttribute('srcset');try{preview.currentTime=0}catch{};preview.hidden=true;try{preview.load()}catch{};
  const timer=$('voiceNoteTimer');timer.dataset.seconds='0';timer.textContent='00:00';timer.classList.remove('timer-orange','timer-red','timer-idle');timer.classList.add('timer-green');
  $('voiceNoteStart').disabled=false;$('voiceNoteStop').disabled=true;$('voiceNoteSave').disabled=true;$('voiceNoteClear').disabled=true;$('voiceNoteRecordStatus').textContent='Recording cleared — start a new recording when ready';
}
function resetVoiceNoteRecorder(){clearVoiceRecording();$('voiceNoteRecordStatus').textContent='Not recording'}
function openVoiceNoteDialog(){$('voiceNoteForm').reset();resetVoiceNoteRecorder();$('voiceNoteDialog').showModal();$('voiceNoteTitle').focus()}
$('voiceNoteStart').addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){status('Voice recording is not supported by this browser. Use the app over HTTPS on a supported device.');return}const requestToken=++voiceRecordingToken;$('voiceNoteStart').disabled=true;$('voiceNoteClear').disabled=false;$('voiceNoteRecordStatus').textContent='Waiting for microphone permission…';try{const requestedStream=await navigator.mediaDevices.getUserMedia({audio:true});if(requestToken!==voiceRecordingToken){requestedStream.getTracks().forEach(track=>track.stop());return}voiceStream=requestedStream;const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t));const recorder=new MediaRecorder(voiceStream,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:16000});const token=requestToken;voiceRecorder=recorder;voiceChunks=[];voiceBlob=null;voiceRecordStartedAt=Date.now();$('voiceNoteTimer').dataset.seconds='0';updateVoiceTimer();recorder.ondataavailable=e=>{if(token===voiceRecordingToken&&e.data?.size)voiceChunks.push(e.data)};recorder.onerror=()=>{if(token===voiceRecordingToken){$('voiceNoteRecordStatus').textContent='Recording error — please try again';clearVoiceRecording()}};recorder.onstop=()=>{if(token!==voiceRecordingToken)return;stopVoiceTimer();if(!voiceChunks.length){$('voiceNoteRecordStatus').textContent='No audio was captured. Please try again.';voiceRecorder=null;return}const recordedBlob=new Blob(voiceChunks,{type:recorder.mimeType||voiceChunks[0]?.type||'audio/webm'});if(recordedBlob.size>2*1024*1024){voiceBlob=null;$('voiceNoteRecordStatus').textContent='Recording too large. Please record a shorter note.';$('voiceNoteSave').disabled=true;voiceRecorder=null;return}voiceBlob=recordedBlob;if(voicePreviewUrl)URL.revokeObjectURL(voicePreviewUrl);voicePreviewUrl=URL.createObjectURL(voiceBlob);$('voiceNotePreview').src=voicePreviewUrl;$('voiceNotePreview').hidden=false;$('voiceNoteSave').disabled=false;$('voiceNoteClear').disabled=false;$('voiceNoteStart').disabled=false;$('voiceNoteStop').disabled=true;$('voiceNoteRecordStatus').textContent=`Recording ready · ${formatVoiceTime(Number($('voiceNoteTimer').dataset.seconds||0))} · ${(voiceBlob.size/1024).toFixed(0)} KB`;$('voiceNotePreview').load();voiceRecorder=null};recorder.start(250);$('voiceNoteStart').disabled=true;$('voiceNoteStop').disabled=false;$('voiceNoteClear').disabled=false;$('voiceNoteSave').disabled=true;$('voiceNoteRecordStatus').textContent='🔴 Recording…';voiceTimerInterval=setInterval(updateVoiceTimer,200);voiceStopTimeout=setTimeout(()=>{if(token===voiceRecordingToken&&recorder.state==='recording'){$('voiceNoteTimer').dataset.seconds='120';updateVoiceTimer();$('voiceNoteRecordStatus').textContent='⏱️ 2-minute limit reached · recording stopped automatically';stopVoiceCapture()}},120000)}catch(err){if(requestToken!==voiceRecordingToken)return;console.warn('Microphone access failed',err);if(voiceStream){voiceStream.getTracks().forEach(t=>t.stop());voiceStream=null}stopVoiceTimer();$('voiceNoteStart').disabled=false;$('voiceNoteClear').disabled=true;$('voiceNoteRecordStatus').textContent='Microphone unavailable';status('Microphone access was blocked or unavailable. Check your browser microphone permissions.')}});
$('voiceNoteStop').addEventListener('click',()=>{if(voiceRecorder?.state==='recording'){updateVoiceTimer();stopVoiceCapture()}});
$('voiceNoteClear').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();clearVoiceRecording();});
$('voiceNoteForm').addEventListener('submit',async e=>{e.preventDefault();if(voiceSaving)return;const title=$('voiceNoteTitle').value.trim(),description=$('voiceNoteDescription').value.trim();if(!title||!description){status('Enter a title and brief description for the voice note.');return}if(voiceRecorder?.state==='recording'){status('Stop the recording before attaching it to the log.');return}if(!voiceBlob){status('Record and stop a voice note before saving.');return}voiceSaving=true;const saveToken=++voiceSaveToken,recordingToken=voiceRecordingToken;$('voiceNoteSave').disabled=true;$('voiceNoteClear').disabled=true;$('voiceNoteSave').textContent='Saving…';try{const blobToSave=voiceBlob;const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('Audio could not be read'));r.readAsDataURL(blobToSave)});if(saveToken!==voiceSaveToken||recordingToken!==voiceRecordingToken||!voiceBlob)throw new Error('The recording was cleared before it could be attached.');const mime=blobToSave.type||'audio/webm',ext=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm',time=archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp(),fileName=`voice-note-${new Date().toISOString().replace(/[:.]/g,'-')}.${ext}`;const entry={id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2),type:'Voice note',voiceTitle:title,voiceDescription:description,voiceFileName:fileName,audioData:data,text:`${title}\n${description}`,timestamp:time};state.entries.push(entry);if(archiveEditingRecord){finishArchiveEdit('Voice note attached to the archived shift log.');$('voiceNoteDialog').close();resetVoiceNoteRecorder();return}render();if(!persist()){state.entries.pop();render();throw new Error('The voice note could not be saved to device storage. Check available storage and try a shorter recording.')} $('voiceNoteDialog').close();resetVoiceNoteRecorder();type.value='General Note';fields();status('Voice note successfully attached to the shift log and saved on this device. Use “Save audio to device” to download a copy.')}catch(err){console.warn('Voice note save failed',err);$('voiceNoteSave').disabled=!voiceBlob;status(err.message||'The voice note could not be attached. Please try again.')}finally{voiceSaving=false;$('voiceNoteSave').textContent='Save voice note';$('voiceNoteClear').disabled=!voiceBlob}});
$('voiceNoteCancel').addEventListener('click',()=>{$('voiceNoteDialog').close();resetVoiceNoteRecorder();type.value='General Note';fields()});$('voiceNoteClose').addEventListener('click',()=>{$('voiceNoteDialog').close();resetVoiceNoteRecorder();type.value='General Note';fields()});$('voiceNoteDialog').addEventListener('cancel',resetVoiceNoteRecorder);
// Dedicated lost-property capture; stored as a normal timestamped log entry so it appears in every export.

// Lost-property references are globally sequential and retained independently of shift archiving.
const LOST_PROPERTY_SEQUENCE_KEY=APP_ID+'.lostPropertySequence';
function allKnownLostPropertyEntries(){
 const found=[...(state.entries||[])];
 (state.archivedShifts||[]).forEach(shift=>(shift.entries||[]).forEach(entry=>found.push(entry)));
 if(archiveEditingRecord&&Array.isArray(archiveEditingRecord.entries)){
  archiveEditingRecord.entries.forEach(entry=>{if(!found.some(item=>item.id&&item.id===entry.id))found.push(entry)});
 }
 return found.filter(entry=>entry?.type==='Lost Property');
}
function nextLostPropertySequence(){
 const saved=Number(localStorage.getItem(LOST_PROPERTY_SEQUENCE_KEY)||0);
 const recorded=allKnownLostPropertyEntries().reduce((max,entry)=>{
  const match=String(entry.propertyReference||'').match(/-(\d{3,})$/);
  return match?Math.max(max,Number(match[1])||0):max;
 },0);
 const next=Math.max(saved,recorded,allKnownLostPropertyEntries().length)+1;
 localStorage.setItem(LOST_PROPERTY_SEQUENCE_KEY,String(next));
 return String(next).padStart(3,'0');
}
function lostPropertyReference(dateValue,headcode,sequence){
 const raw=String(dateValue||'');
 const dateMatch=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 const datePart=dateMatch?`${dateMatch[3]}${dateMatch[2]}${dateMatch[1].slice(-2)}`:
  (()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getFullYear()).slice(-2)}`})();
 const code=String(headcode||'NOHC').toUpperCase().replace(/[^A-Z0-9]/g,'')||'NOHC';
 return `${datePart}-${code}-${sequence}`;
}

function openLostProperty(){ $('lostPropertyForm').reset();$('propertyRelatedTrain').innerHTML='<option value="">No specific train</option>'+state.trains.map((t,n)=>`<option value="${n}">${esc(t.headcode||'No headcode')} · ${esc(t.from||'Working')}</option>`).join('');$('lostPropertyDialog').showModal();$('propertyItem').focus(); }

$('lostPropertyCancel').addEventListener('click',()=>{$('lostPropertyDialog').close();type.value='General Note'});
$('lostPropertyClose').addEventListener('click',()=>{$('lostPropertyDialog').close();type.value='General Note'});
$('lostPropertyForm').addEventListener('submit',async e=>{e.preventDefault();const item=$('propertyItem').value.trim(),description=$('propertyDescription').value.trim(),location=$('propertyLocation').value.trim(),person=$('propertyPerson').value.trim(),photoFile=$('propertyPhoto').files[0];if(!item||!description||!location){status('Complete the item, description and location fields.');return}if(photoFile&&photoFile.size>5*1024*1024){status('The item photo must be 5 MB or smaller.');return}let photo='';if(photoFile){try{photo=await new Promise((resolve,reject)=>{const url=URL.createObjectURL(photoFile),img=new Image();img.onload=()=>{const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',.78))};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Image load failed'))};img.src=url})}catch(err){status('The item photo could not be processed.');return}}const relatedValue=$('propertyRelatedTrain').value,relatedTrain=relatedValue!==''?state.trains[Number(relatedValue)]:null;const propertySequence=nextLostPropertySequence(),propertyReference=lostPropertyReference($('shiftDate').value,relatedTrain?.headcode,propertySequence);const lines=[`Receipt: ${$('propertyReceipt').value}`,`Item: ${item}`,`Description: ${description}`,`Condition: ${$('propertyCondition').value}`,`Found / handed in at: ${location}`,...(person?[`Person details: ${person}`]:[]),`Handover / storage: ${$('propertyHandover').value.trim()||'Not recorded'}`];state.entries.push({type:'Lost Property',propertyReference,relatedTrainId:relatedTrain?.id||'',relatedTrainLabel:relatedTrain?trainReference(relatedTrain):'',relatedTrainHeadcode:relatedTrain?.headcode||'',text:lines.join('\n'),photo:photo||undefined,photoName:photoFile?.name||'',timestamp:stamp(),id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2))});$('lostPropertyDialog').close();type.value='General Note';$('issueDialog').close();render();persist();status('Lost property record added to the shift log.')});
const type=$('entryType'),dyn=$('dynamicFields');
const typeChoices=$('entryTypeChoices');
function renderEntryTypeChoices(){if(!typeChoices)return;const opts=[...type.options].filter(o=>o.value&&!o.hidden&&!['Estimated shift pay','Total shift earnings'].includes(o.value));const label=o=>o.textContent.replace(/^\s*[^\p{L}\p{N}]+\s*/u,'').trim();opts.sort((a,b)=>a.value==='General Note'?-1:b.value==='General Note'?1:label(a).localeCompare(label(b),'en-GB',{sensitivity:'base'}));typeChoices.innerHTML=opts.map(o=>{const c=o.value==='General Note'?'general-note':o.value==='Assist'?'assist':o.value==='Reminder'?'reminder':o.value==='Incident'?'incident':o.value==='Full and standing'?'full-standing':o.value==='Late book off'?'late-book-off':o.value==='Passenger Counts'?'passenger-count':o.value==='XC Tally Counter'?'passenger-count':['Ticket commission','Add shift pay'].includes(o.value)?'pay':['Delay','Train cancelled','Train Diversion','Special stop order / not to call','Set swap','Formation Change'].includes(o.value)?'operational-orange':'';return `<button type="button" class="entry-type-choice ${c}" role="option" aria-selected="${type.value===o.value}" data-entry-choice="${esc(o.value)}">${esc(o.textContent)}</button>`}).join('');}
renderEntryTypeChoices();
typeChoices?.addEventListener('click',e=>{const b=e.target.closest('[data-entry-choice]');if(!b)return;type.value=b.dataset.entryChoice;$('entryTypePickerWrap')?.classList.add('hidden');typeChoices.classList.add('hidden');renderEntryTypeChoices();type.dispatchEvent(new Event('change',{bubbles:true}));});
function trainReference(t){const activity=t.from||'Working',route=trainCrsRoute(t)?` · ${trainCrsRoute(t)}`:/(PASS|TAXI)/i.test(activity)?` · ${t.routeFrom||'—'} → ${t.routeTo||'—'}`:needsUnit(activity)?` · Unit ${t.unit||'—'}${t.unit2?' + '+t.unit2:''}`:'';return `${activity} · ${t.headcode||'No headcode'}${route}`}
function refreshRelatedTrain(){const wrap=$('relatedTrainWrap'),select=$('relatedTrain');if(!wrap||!select)return;const diversion=type.value==='Train Diversion',passenger=type.value==='Passenger Counts',tally=type.value==='XC Tally Counter',shiftWide=['Ticket commission','Shift equipment','Incident Update','Special stop order / not to call'].includes(type.value);wrap.classList.toggle('hidden',shiftWide||(!state.trains.length&&!passenger&&!tally));const label=wrap.querySelector('label');if(label)label.firstChild.textContent=passenger?'Related train (required)':tally?'Train (from Trains Worked)':diversion?'Train':'Related train (optional)';select.multiple=false;select.size=1;select.required=diversion||passenger||tally;select.innerHTML=(passenger||diversion||tally?'<option value="">Select a train…</option>':'<option value="">No specific train</option>')+state.trains.map((t,i)=>`<option value="${esc(t.id||String(i))}">${esc(trainReference(t))}</option>`).join('');const hint=wrap.querySelector('.multi-train-hint')||document.createElement('small');hint.className='muted multi-train-hint';hint.textContent=passenger?'Select the train this passenger count relates to.':tally?'Select the train from Trains Worked that this tally relates to.':diversion?'Select one train for this diversion.':'Select a related train if applicable.';if(!hint.parentNode)select.insertAdjacentElement('afterend',hint)}
function openIncidentUpdate(entry){if(!entry||entry.type!=='Incident')return;type.value='Incident Update';$('entryTypePickerWrap')?.classList.add('hidden');fields();const target=$('incidentTarget');if(target)target.value=entry.id||'';$('issueDialog').querySelector('.dialoghead h2').textContent='Update existing incident';$('entrySubmit').textContent='Save incident update';$('issueDialog').showModal();$('incidentUpdateText')?.focus();}

dyn.addEventListener('click',e=>{const add=e.target.closest('#paperworkAddRow');if(add){const wrap=$('paperworkReportRows');if(wrap){const index=wrap.querySelectorAll('[data-paperwork-row]').length;wrap.insertAdjacentHTML('beforeend',paperworkReportRowHtml(index));updatePaperworkPreview()}return}const remove=e.target.closest('[data-paperwork-remove]');if(remove){const rows=$('paperworkReportRows')?.querySelectorAll('[data-paperwork-row]')||[];if(rows.length>1)remove.closest('[data-paperwork-row]').remove();[...($('paperworkReportRows')?.querySelectorAll('[data-paperwork-row]')||[])].forEach((row,i)=>{row.dataset.paperworkRow=String(i);const btn=row.querySelector('[data-paperwork-remove]');if(btn)btn.disabled=i===0});updatePaperworkPreview();return}const b=e.target.closest('[data-tally]');if(!b)return;const id=b.dataset.tally==='first'?'tallyFirst':'tallyStandard',out=b.dataset.tally==='first'?'tallyFirstDisplay':'tallyStandardDisplay',input=$(id);if(!input)return;const next=Math.max(0,(Number(input.value)||0)+Number(b.dataset.step||0));input.value=String(next);$(out).textContent=String(next)});
dyn.addEventListener('change',e=>{if(e.target.matches('.paperwork-report-type')){const row=e.target.closest('[data-paperwork-row]'),wrap=row?.querySelector('.paperwork-other-wrap'),input=row?.querySelector('.paperwork-other-text');wrap?.classList.toggle('hidden',e.target.value!=='Other');if(input)input.required=e.target.value==='Other';if(e.target.value!=='Other'&&input)input.value='';updatePaperworkPreview()}if(e.target.matches('.paperwork-report-quantity')||e.target.id==='paperworkPaymentNotClaimed')updatePaperworkPreview()});
dyn.addEventListener('input',e=>{if(e.target.matches('.paperwork-report-quantity'))updatePaperworkPreview()});
function updatePaperworkPreview(){const out=$('paperworkTotalPreview');if(!out)return;let count=0;dyn.querySelectorAll('.paperwork-report-quantity').forEach(x=>{const n=Number(x.value);if(Number.isSafeInteger(n)&&n>0)count+=n});const unclaimed=$('paperworkPaymentNotClaimed')?.checked===true;out.textContent=unclaimed?`Total: ${count} ${count===1?'form':'forms'} · Payment not claimed · No overtime added`:`Total: ${count} ${count===1?'form':'forms'} · ${count*20} minutes paid`;}
function paperworkReportRowHtml(index){return `<div class="paperwork-report-row" data-paperwork-row="${index}"><label>Choose report<select class="paperwork-report-type" required><option value="">Select report type…</option><option>OPS Report</option><option>Accident Report</option><option>Assault Report</option><option>Power Door Irregularity</option><option>Witness Statement (XC)</option><option value="Other">Other (please state)</option></select></label><label>Quantity<input class="paperwork-report-quantity" type="number" min="1" step="1" inputmode="numeric" pattern="[0-9]*" required placeholder="0"></label><label class="paperwork-other-wrap hidden">Please state other report<input class="paperwork-other-text" type="text" maxlength="120" placeholder="Describe the form"></label><button type="button" class="paperwork-remove secondary" data-paperwork-remove aria-label="Remove report row" ${index===0?'disabled':''}>Remove</button></div>`}
const tallyStationUppercaseHandler=()=>{['tallyStation','passengerLocation'].forEach(id=>{const el=$(id);if(!el||el.dataset.uppercaseBound)return;el.dataset.uppercaseBound='1';el.addEventListener('input',()=>{const start=el.selectionStart,end=el.selectionEnd,upper=el.value.toLocaleUpperCase('en-GB');if(el.value!==upper){el.value=upper;try{el.setSelectionRange(start,end)}catch(_){}}});});};document.addEventListener('DOMContentLoaded',tallyStationUppercaseHandler);tallyStationUppercaseHandler();
function fields(){
const common=(id,label,placeholder='')=>`<label>${label}<input id="${id}" placeholder="${placeholder}"></label>`;$('logAttachmentsLabel')?.classList.toggle('hidden',type.value!=='General Note');if(!type.value){dyn.innerHTML='';$('relatedTrainWrap').classList.add('hidden');$('descriptionLabel').classList.add('hidden');return}const noDescription=['Estimated shift pay','Total shift earnings','Add shift pay','Special stop order / not to call'].includes(type.value);const descriptionLabel=$('descriptionLabel'),descriptionInput=$('description');descriptionLabel.classList.toggle('hidden',noDescription);descriptionInput.required=false;if(noDescription)descriptionInput.value='';let html='';switch(type.value){case'Paperwork Complete (payment)':html=`<p class="muted">Each completed form earns a separate payment equivalent to 20 minutes at your applicable hourly rate. This is paid in addition to basic shift pay and does not extend your Book off time. Enter a whole-number quantity for each report type.</p><div id="paperworkReportRows">${paperworkReportRowHtml(0)}</div><button type="button" class="secondary" id="paperworkAddRow">＋ Add another report type</button><p class="paperwork-total-preview muted" id="paperworkTotalPreview">Total: 0 forms · 0 minutes paid</p><label class="checkline paperwork-unclaimed-option"><input type="checkbox" id="paperworkPaymentNotClaimed"> Payment not claimed</label><small class="muted">Tick this to log paperwork completion only. No separate form payment will be claimed.</small>`;break;case'Set swap':html=`<label>New unit number<input id="setSwapUnit" type="text" inputmode="numeric" maxlength="6" required placeholder="Start typing unit number"></label><small class="muted">Enter the replacement unit number for the set swap.</small>`;break;case'Formation Change':html=`<fieldset class="formation-change-options"><legend>🔗 Formation change</legend>
 ${['Single V Double','Short formed','Front set LOOU','Rear set LOOU','Double V Single','No second train manager','Other'].map(x=>`<label class="formation-change-option"><input type="checkbox" name="formationChangeOption" value="${x}"><span>${x}</span></label>`).join('')}
 </fieldset><small class="muted">Tick every item that applies. Select Other to add further details.</small><label id="formationChangeOtherWrap" class="hidden">Other details<input id="formationChangeOther" maxlength="240" placeholder="Describe the formation change"></label>`;break;case'Special stop order / not to call':html=`<label>Affected headcode<select id="specialStopTrain" required><option value="">Select affected headcode…</option>${state.trains.map((tr,i)=>`<option value="${esc(tr.id||String(i))}">${esc(tr.headcode||'No headcode')} · ${esc(tr.from||'Working')}</option>`).join('')}</select></label><fieldset class="assist-options"><legend>Instruction</legend><label class="assist-option"><input type="checkbox" id="specialStopOrder" value="Special stop order"><span>Special stop order</span></label><label class="assist-option"><input type="checkbox" id="notToCall" value="Not to call"><span>Not to call</span></label></fieldset><label>What station?<input id="specialStopStation" maxlength="120" required placeholder="Enter station name"></label><p class="muted">Select the affected train, choose the applicable instruction and enter the station.</p>`;break;case'Incident':html=`<label>Incident name / description (optional)<input id="incidentName" maxlength="100" placeholder="e.g. Passenger disturbance, medical emergency"></label><label>Incident location (optional)<input id="incidentLocation" maxlength="160" placeholder="Station / between stations / on board"></label><p class="muted">Give this incident a clear name and, if known, its location.</p>`;break;case'Defect':html=common('coach','Coach letter','e.g. A')+`<label>PVN (optional)<input id="defectPvn" type="text" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Start typing PVN"><small class="muted">Start typing to see registered vehicles.</small></label><div id="defectUnitWrap"></div><label>Defect category<select id="defectCategory"><option>⚠️ Safety Critical</option><option>🛠️ Non-Safety Critical</option><option>🚆 Service Critical</option><option>🎨 Cosmetic</option><option>🟡 Minor</option><option>📝 Other</option></select></label>`;break;case'XC Tally Counter':html=`<label>Station<input id="tallyStation" maxlength="100" placeholder="Enter station name" required autocapitalize="characters"></label><div class="xc-tally-panel"><div class="xc-tally-class"><strong>First Class</strong><div class="xc-tally-controls"><button type="button" class="secondary" data-tally="first" data-step="-1">−</button><output id="tallyFirstDisplay">0</output><button type="button" class="primary" data-tally="first" data-step="1">+</button></div><input type="hidden" id="tallyFirst" value="0"></div><div class="xc-tally-class"><strong>Standard Class</strong><div class="xc-tally-controls"><button type="button" class="secondary" data-tally="standard" data-step="-1">−</button><output id="tallyStandardDisplay">0</output><button type="button" class="primary" data-tally="standard" data-step="1">+</button></div><input type="hidden" id="tallyStandard" value="0"></div></div><fieldset class="passenger-set-options"><legend>Train portion</legend><label class="checkline"><input type="radio" name="passengerTrainSet" value="Front Set"> Front Set</label><label class="checkline"><input type="radio" name="passengerTrainSet" value="Back Set"> Back Set</label><label class="checkline"><input type="radio" name="passengerTrainSet" value="Whole Train" checked> Whole Train</label></fieldset><p class="muted">Select Front Set, Back Set or Whole Train, then use + and − to record First Class and Standard Class passenger totals. The count will be added to the existing Passenger Counts report.</p>`;break;case'Passenger Counts':html=`<div class="dynamic-grid"><label>First Class<input id="firstCount" type="number" min="0" step="1" value="0"></label><label>Standard Class<input id="standardCount" type="number" min="0" step="1" value="0"></label></div><label>CRS / location<input id="passengerLocation" maxlength="120" placeholder="Enter CRS code first (e.g. NCL, YRK or BHM)" autocomplete="off" autocapitalize="characters" required></label><small class="muted">CRS codes are prioritised in the lookup. Enter a three-letter code first (e.g. NCL, YRK or BHM); station names can still be searched. Select a result to save it as Station Name [CRS]. For a location between stations, enter it manually.</small><label class="checkline"><input id="fullStanding" type="checkbox"> Full and standing</label><fieldset class="passenger-set-options"><legend>Train portion</legend><label class="checkline"><input type="radio" name="passengerTrainSet" value="Front Set"> Front Set</label><label class="checkline"><input type="radio" name="passengerTrainSet" value="Back Set"> Back Set</label><label class="checkline"><input type="radio" name="passengerTrainSet" value="Whole Train" checked> Whole Train</label></fieldset>`;break;case'Full and standing':html=`<label>Full and standing details<button type="button" id="chooseFullStanding" class="secondary full">🛑 Select full and standing details</button><input type="hidden" id="fullStandingData" value=""><small id="fullStandingSelected" class="muted">No details selected yet.</small></label>`;break;case'Delay':html=`<label>Delay (minutes)<input id="delayMinutes" type="number" min="0" step="1" value="0" required></label><label>Reason for delay<select id="delayReason" required><option value="">Select a delay reason…</option>${DELAY_REASONS.map(x=>`<option>${esc(x)}</option>`).join('')}<option value="Other">Other — please state</option></select></label><label class="checkline"><input id="delayControlAware" type="checkbox"> Control Aware?</label><small class="muted">Tick if Control are aware of this delay.</small>`;break;case'Ticket commission':{const rates=getCommissionRates();html=`<div class="dynamic-grid"><label>Ticket scans<input id="commissionScans" type="number" min="0" step="1" value="0" required></label><label>Ticket sales (£)<input id="commissionSales" type="number" min="0" step="0.01" value="0.00" required></label></div><p class="muted">Current rates: £${Number(rates.perScan).toFixed(3)} per scan + ${Number(rates.salesPercent)}% of ticket sales. Change these in App Settings.</p><p id="commissionPreview" class="muted">Estimated commission: £0.00</p>`;break;}case'Shift equipment':html=`<div class="dynamic-grid"><label>BWV Cam number<input id="bwvCamNumber" type="number" min="0" step="1" inputmode="numeric" placeholder="Camera number"></label><label>Ticket machine set number<input id="ticketMachineNumber" type="number" min="0" step="1" inputmode="numeric" placeholder="Machine number"></label></div><p class="muted">Enter the equipment issued for this shift.</p>`;break;case'Late book off':html=`<label>Delay minutes<input id="lateBookOffMinutes" type="number" min="1" step="1" required placeholder="Enter delay in minutes"></label><label>Reason for delay<select id="lateBookOffReason" required><option value="">Select a reason…</option><option>Signal failure</option><option>Points failure</option><option>Track fault / infrastructure fault</option><option>Train fault</option><option>Train crew / staffing issue</option><option>Previous train running late</option><option>Congestion / late running</option><option>Passenger incident</option><option>Emergency services incident</option><option>Trespass / person on the line</option><option>Police incident</option><option>Medical emergency</option><option>Level crossing incident</option><option>Weather conditions</option><option>Speed restrictions</option><option>Engineering works</option><option>Other</option></select></label><label id="lateBookOffOtherReasonWrap" class="hidden">Specify delay reason<input id="lateBookOffOtherReason" maxlength="240" placeholder="Enter delay reason"></label><p class="muted">The new book-off time will be calculated from the Book off time in Shift details.</p>`;break;case'Train cancelled':html=`<label>Location cancelled<input id="cancelLocation" required maxlength="160" placeholder="Station / location"></label><label>Cancellation reason<textarea id="cancelReason" rows="3" required placeholder="Why was the train cancelled?"></textarea></label>`;break;case'Ticket acceptance':html=`<fieldset id="ticketMultipleOperators" class="assist-options"><legend>Ticket acceptance for</legend>${['Scotrail','LNER','TPE','LUMO','NORTHERN','EMR','WMT','AVANTI WC'].map(x=>`<label class="assist-option"><input type="checkbox" name="ticketOperatorChoice" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}<label class="assist-option"><input type="checkbox" id="ticketOperatorOther" value="Other"><span>Other</span></label></fieldset><small id="ticketOperatorCustom" class="muted"></small><div class="dynamic-grid">${common('ticketStation1','Station 1','Enter station name')}${common('ticketStation2','Station 2','Enter station name')}</div><label>Reason<select id="ticketReason"><option value="">Select railway delay / incident reason…</option><optgroup label="Infrastructure / signalling">${['Points failure','Signal failure','Signalling equipment failure','Track defect / obstruction','Overhead line equipment failure','Level crossing fault','Power supply failure'].map(x=>`<option>${esc(x)}</option>`).join('')}</optgroup><optgroup label="Train / operational">${['Train fault','Door fault','Brake fault','On-train equipment failure','Train crew availability','Staff availability','Late start / late running','Congestion / platforming','Connection held','Operational incident','Engineering works / possession','Speed restriction'].map(x=>`<option>${esc(x)}</option>`).join('')}</optgroup><optgroup label="Passenger / external incident">${['Passenger taken ill / medical emergency','Passenger disturbance / disorder','Police incident / emergency services','Trespass incident','Person hit by train','Fatality','Vandalism / malicious damage','Obstruction on the line','Fire / smoke','Security alert','Adverse weather','Flooding'].map(x=>`<option>${esc(x)}</option>`).join('')}</optgroup><option value="Other">Other</option></select><small id="ticketReasonCustom" class="muted"></small></label><label>Notes (optional)<textarea id="ticketNotes" rows="3" placeholder="Additional ticket acceptance notes…"></textarea></label>`;break;case'Assist':html=`<div class="dynamic-grid">${common('coach','Coach letter','e.g. B')}${common('seat','Seat number','e.g. 42')}</div><fieldset class="assist-options"><legend>Assistance required</legend>${[['Wheelchair Asst ♿️','wheelchair'],['Ramp Required ↗️','ramp'],['Assistance Dog 🦮','assistanceDog'],['VIP 🧑‍🦯','vip'],['Other Mobility','otherMobility'],['Luggage Assist','luggage'],['General Assist','general'],['Other / unknown','otherUnknown']].map(([label,id])=>`<label class="assist-option"><input type="checkbox" name="assistType" value="${label}" id="assist-${id}"><span>${label}</span></label>`).join('')}</fieldset>`;break;case'Train Diversion':html=`<label>Diversionary route<select id="diversionRoute" required><option value="">Select a route…</option>${state.diversionRoutes.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('')}<option value="Other">Other</option></select></label><div id="otherDiversionWrap" class="hidden"><label>Enter diversionary route<input id="otherDiversionRoute" maxlength="120" placeholder="Enter route taken"></label><label class="checkline"><input id="saveDiversionRoute" type="checkbox" checked> Add this route to the dropdown for future use</label></div>`;break;case'Incident Update':html=`<input type="hidden" id="incidentTarget"><label>Incident update<textarea id="incidentUpdateText" rows="5" placeholder="Enter the latest incident update…" required></textarea></label>`;break;}
 if(type.value==='Control Message')html+=`<label class="checkline control-book-on-flag"><input id="bookOnFlag" type="checkbox"> 🚩 Book on flag?</label>`;
 refreshRelatedTrain();
 dyn.innerHTML=html;
 if(type.value==='Formation Change'){
  const otherWrap=$('formationChangeOtherWrap');
  dyn.querySelectorAll('input[name="formationChangeOption"]').forEach(box=>box.addEventListener('change',()=>{
   otherWrap?.classList.toggle('hidden',!dyn.querySelector('input[name="formationChangeOption"][value="Other"]').checked);
  }));
 }
 if(type.value==='Set swap')attachFleetAutocomplete($('setSwapUnit'),'unit');
 if(type.value==='Ticket commission'){const update=()=>{const scans=Number($('commissionScans')?.value)||0,sales=Number($('commissionSales')?.value)||0,rates=getCommissionRates(),per=Number(rates.perScan)||0,pct=Number(rates.salesPercent)||0;const total=scans*per+sales*pct/100;if($('commissionPreview'))$('commissionPreview').textContent=`Estimated commission: £${total.toFixed(2)} (£${(scans*per).toFixed(2)} scans + £${(sales*pct/100).toFixed(2)} sales)`};['commissionScans','commissionSales'].forEach(id=>$(id)?.addEventListener('input',update));update();}
 if(type.value==='Late book off')$('lateBookOffReason')?.addEventListener('change',()=>{const other=$('lateBookOffReason').value==='Other';$('lateBookOffOtherReasonWrap').classList.toggle('hidden',!other);$('lateBookOffOtherReason').required=other;if(other)$('lateBookOffOtherReason').focus()});
 if(type.value==='Defect'){updateDefectUnitField();$('relatedTrain')?.addEventListener('change',()=>{updateDefectUnitField();});$('defectPvn')?.addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)});}
 if(type.value==='Assist')$('assist-wheelchair')?.addEventListener('change',e=>{const seat=$('seat');if(!seat)return;if(e.target.checked){seat.value='WC space';seat.placeholder='WC space';}else if(seat.value.trim().toLowerCase()==='wc space'){seat.value='';seat.placeholder='e.g. 42';}});
 if(type.value==='Ticket acceptance'){ticketCustomOperator='';ticketCustomReason='';$('ticketOperatorOther')?.addEventListener('change',e=>{if(e.target.checked)openTicketCustomDialog('operator')});$('ticketReason')?.addEventListener('change',e=>{if(e.target.value==='Other'){openTicketCustomDialog('reason')}else{ticketCustomReason='';$('ticketReasonCustom').textContent=''}})}
 if(type.value==='Train Diversion')$('diversionRoute')?.addEventListener('change',()=>{$('otherDiversionWrap').classList.toggle('hidden',$('diversionRoute').value!=='Other');if($('diversionRoute').value==='Other')$('otherDiversionRoute').focus()});if(type.value==='Full and standing')$('chooseFullStanding')?.addEventListener('click',openFullStandingDialog);
 const labels={'Incident':'Incident details','Control Message':'Control message','Reminder':'Reminder details','General Note':'General note','Incident Update':'Incident update details','Defect':'Defect description','Passenger Counts':'Additional information (optional)','Full and standing':'Additional information (optional)','Delay':'Nature of delay','Assist':'Nature of assistance'};
 $('descriptionLabel').firstChild.textContent=labels[type.value]||'Information / description';$('descriptionLabel').classList.toggle('hidden',['Ticket acceptance','Ticket commission','Shift equipment','Incident Update'].includes(type.value));
}

function updateDefectUnitField(){
 const wrap=$('defectUnitWrap');if(!wrap)return;
 const selected=$('relatedTrain')?.value||'';
 const index=selected?state.trains.findIndex((tr,i)=>(tr.id||String(i))===selected):-1;
 const train=index>=0?state.trains[index]:null;
 const trainUnits=[train?.unit,train?.unit2].filter(Boolean).map(String);
 const fleet=fleetRegisterUnits();
 const registeredTrainUnits=trainUnits.filter(id=>fleet.some(u=>String(u.id)===id));
 const defaultUnit=registeredTrainUnits.length===1?registeredTrainUnits[0]:'';
 wrap.innerHTML=`<label>Unit number<input id="defectUnitNumber" type="text" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Start typing unit number"></label>`;
 const unitInput=$('defectUnitNumber');if(defaultUnit)unitInput.value=defaultUnit;
 attachFleetAutocomplete(unitInput,'unit');
 const pvnInput=$('defectPvn');if(pvnInput){pvnInput.type='text';pvnInput.inputMode='numeric';pvnInput.maxLength=6;pvnInput.placeholder='Start typing PVN';attachFleetAutocomplete(pvnInput,'pvn',{unitInput,coachTarget:$('coach')});}
}

function openTicketCustomDialog(target){ticketCustomTarget=target;const operator=target==='operator';$('ticketCustomTitle').textContent=operator?'Other train operating company (TOC)':'Other reason';$('ticketCustomLabel').textContent=operator?'Enter the TOC name':'Enter delay / incident reason';$('ticketCustomValue').value=operator?ticketCustomOperator:ticketCustomReason;$('ticketCustomDialog').showModal();$('ticketCustomValue').focus()}
$('ticketCustomCancel').addEventListener('click',()=>{$('ticketCustomDialog').close();if(ticketCustomTarget==='operator'){if($('ticketOperatorOther'))$('ticketOperatorOther').checked=false}else{const select=$('ticketReason');if(select)select.value=''}ticketCustomTarget=''});$('ticketCustomClose').addEventListener('click',()=>$('ticketCustomCancel').click());$('ticketCustomForm').addEventListener('submit',e=>{e.preventDefault();const value=$('ticketCustomValue').value.trim();if(!value){$('ticketCustomValue').focus();return}if(ticketCustomTarget==='operator'){ticketCustomOperator=value;$('ticketOperatorCustom').textContent='Other TOC: '+value}else{ticketCustomReason=value;$('ticketReasonCustom').textContent='Custom reason: '+value}$('ticketCustomDialog').close();ticketCustomTarget=''});
dyn.addEventListener('change',e=>{if(e.target?.id==='ticketOperatorOther'&&e.target.checked)openTicketCustomDialog('operator')});
dyn.addEventListener('input',e=>{if(e.target&&e.target.id==='defectPvn'){e.target.value.replace(/\D/g,'').slice(0,6)}});
type.addEventListener('change',()=>{const selected=!!type.value;$('entryTypePickerWrap')?.classList.toggle('hidden',selected);typeChoices?.classList.toggle('hidden',selected);if(type.value==='Add shift pay'){ $('descriptionLabel')?.classList.add('hidden');if($('description')){$('description').value='';$('description').required=false;} }renderEntryTypeChoices();fields();if(type.value==='Add shift pay'){/* Shift pay is a calculated entry: save it immediately without opening the information/description prompt. */$('descriptionLabel')?.classList.add('hidden');$('description').value='';$('description').required=false;$('issueForm').requestSubmit();return}if(type.value==='Lost Property'){$('issueDialog').close();openLostProperty();return}if(type.value==='Crew / Staffing Issue'){$('issueDialog').close();$('crewStaffingForm').reset();crewOtherType='';populateShiftHeadcodeSelect('crewStaffingTrain');$('crewStaffingDialog').showModal();$('crewStaffingTrain').focus();return}if(type.value==='Voice note'){$('issueDialog').close();openVoiceNoteDialog();return}if(type.value==='Attach Photo to log'){$('issueDialog').close();$('logPhotoForm').reset();populateShiftHeadcodeSelect('logPhotoTrain');updateLogPhotoUnits();$('logPhotoSelected').textContent='No photo selected yet.';$('logPhotoDialog').showModal();$('logPhotoTrain').focus();return}if(type.value==='Full and standing')openFullStandingDialog();if(type.value==='Amended Workings'){$('issueDialog').close();$('amendedWorkingsForm').reset();$('amendedWorkingsDialog').showModal();$('amendedWorkingsDetails').focus();}});
function beginArchiveEdit(record){if(!record)return false;if(archiveEditingRecord)return true;archiveActiveState={entries:state.entries,trains:state.trains};archiveRecordBackup={entries:JSON.parse(JSON.stringify(record.entries||[])),trains:JSON.parse(JSON.stringify(record.trains||[]))};archiveEditingRecord=record;state.entries=Array.isArray(record.entries)?record.entries:(record.entries=[]);state.trains=Array.isArray(record.trains)?record.trains:(record.trains=[]);return true}
function finishArchiveEdit(message='Archived shift updated.'){if(!archiveEditingRecord)return;const record=archiveEditingRecord,recordId=record.archiveId;const workingEntries=JSON.parse(JSON.stringify(state.entries||[])),workingTrains=JSON.parse(JSON.stringify(state.trains||[]));const previousEntries=archiveRecordBackup?.entries||[],previousTrains=archiveRecordBackup?.trains||[];record.entries=workingEntries;record.trains=workingTrains;record.updatedAt=stamp();archiveEditingRecord=null;state.entries=archiveActiveState.entries;state.trains=archiveActiveState.trains;archiveActiveState=null;let ok=persist(true);if(ok){try{const saved=JSON.parse(localStorage.getItem(STORE)||'{}'),savedRecord=(saved.archivedShifts||[]).find(x=>x.archiveId===recordId);ok=!!savedRecord&&Array.isArray(savedRecord.entries)&&savedRecord.entries.length===workingEntries.length&&Array.isArray(savedRecord.trains)&&savedRecord.trains.length===workingTrains.length}catch{ok=false}}if(!ok){record.entries=previousEntries;record.trains=previousTrains;record.updatedAt=undefined;try{localStorage.setItem(STORE,JSON.stringify(snapshot()))}catch(err){console.warn('Archive rollback could not be persisted',err)}}archiveRecordBackup=null;renderArchivedShifts();if(ok){openArchivedShiftReadOnly(record);status(message+' Saved to this device.')}else{openArchivedShiftReadOnly(record);status('The archive change could not be verified as saved. The original archived entries have been restored. Please check device storage and try again.')}}
function cancelArchiveEdit(){if(!archiveEditingRecord)return;state.entries=archiveActiveState.entries;state.trains=archiveActiveState.trains;archiveEditingRecord=null;archiveActiveState=null;archiveRecordBackup=null;openArchivedShiftReadOnly(state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId));}
function closeSpecialCapture(dialogId){const d=$(dialogId);if(d?.open)d.close();type.value='General Note';fields();renderEntryTypeChoices();}
let crewOtherType='';
$('crewStaffingCategory').addEventListener('change',()=>{if($('crewStaffingCategory').value==='Other'){$('crewOtherTypeValue').value=crewOtherType;$('crewOtherTypeDialog').showModal();$('crewOtherTypeValue').focus() }else crewOtherType=''});
function closeCrewOtherType(keep=false){$('crewOtherTypeDialog').close();if(!keep){crewOtherType='';$('crewStaffingCategory').value=''}}
$('crewOtherTypeCancel').addEventListener('click',()=>closeCrewOtherType());$('crewOtherTypeClose').addEventListener('click',()=>closeCrewOtherType());
$('crewOtherTypeForm').addEventListener('submit',e=>{e.preventDefault();const v=$('crewOtherTypeValue').value.trim();if(!v){$('crewOtherTypeValue').focus();return}crewOtherType=v;closeCrewOtherType(true)});
$('crewStaffingCancel').addEventListener('click',()=>closeSpecialCapture('crewStaffingDialog'));$('crewStaffingClose').addEventListener('click',()=>closeSpecialCapture('crewStaffingDialog'));
$('crewStaffingForm').addEventListener('submit',e=>{e.preventDefault();const trainId=$('crewStaffingTrain').value,train=state.trains.find((tr,i)=>(tr.id||String(i))===trainId),category=$('crewStaffingCategory').value,details=$('crewStaffingText').value.trim();if(!trainId||!train){$('crewStaffingTrain').focus();return}if(!category){$('crewStaffingCategory').focus();return}if(category==='Other'&&!crewOtherType){$('crewOtherTypeDialog').showModal();$('crewOtherTypeValue').focus();return}if(!details){$('crewStaffingText').focus();return}const staffType=category==='Other'?crewOtherType:category,headcode=String(train.headcode||'').toUpperCase();const entry={type:'Crew / Staffing Issue',relatedTrainId:train.id||'',relatedTrainHeadcode:headcode,crewCategory:category,crewOtherType:category==='Other'?crewOtherType:'',text:`Train: ${headcode||'No headcode'}\nCategory: ${staffType}\n${details}`,timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp(),id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2))};state.entries.push(entry);$('crewStaffingDialog').close();type.value='General Note';fields();if(archiveEditingRecord){finishArchiveEdit('Crew / staffing issue added to archived shift.');return}render();persist();status('Crew / staffing issue added to the shift log.');});
function populateShiftHeadcodeSelect(selectId){const select=$(selectId);if(!select)return;const options=(state.trains||[]).map((train,index)=>({train,index})).filter(({train})=>/^[0-9][A-Z][0-9]{2}$/i.test(String(train.headcode||'').trim()));select.innerHTML='<option value="">Select a train / headcode…</option>'+options.map(({train,index})=>`<option value="${esc(train.id||String(index))}">${esc(String(train.headcode).trim().toUpperCase())} · ${esc(train.from||'Working')}</option>`).join('');select.disabled=options.length===0;if(!options.length)select.innerHTML='<option value="">No headcoded trains recorded for this shift</option>';}
function updateLogPhotoUnits(){const trainId=$('logPhotoTrain').value,train=state.trains.find((tr,i)=>(tr.id||String(i))===trainId),units=[train?.unit,train?.unit2].filter(Boolean).map(String);$('logPhotoUnit').innerHTML='<option value="">No unit selected</option>'+[...new Set(units)].map(u=>`<option value="${esc(u)}">${esc(u)}</option>`).join('');$('logPhotoUnit').disabled=!units.length;}
$('logPhotoTrain').addEventListener('change',updateLogPhotoUnits);
$('logPhotoCancel').addEventListener('click',()=>closeSpecialCapture('logPhotoDialog'));$('logPhotoClose').addEventListener('click',()=>closeSpecialCapture('logPhotoDialog'));
$('choosePhotoRoll').addEventListener('click',()=>$('logPhotoRollFile').click());$('takePhotoNow').addEventListener('click',()=>$('logPhotoCameraFile').click());['logPhotoRollFile','logPhotoCameraFile'].forEach(id=>$(id).addEventListener('change',()=>{const f=$(id).files?.[0];if(f){$('logPhotoRollFile').value=id==='logPhotoRollFile'?$('logPhotoRollFile').value:'';if(id==='logPhotoRollFile')$('logPhotoCameraFile').value='';else $('logPhotoRollFile').value='';$('logPhotoSelected').textContent='Selected: '+f.name}}));
$('logPhotoForm').addEventListener('submit',async e=>{e.preventDefault();const title=$('logPhotoTitle').value.trim(),description=$('logPhotoDescription').value.trim(),trainId=$('logPhotoTrain').value,train=state.trains.find((tr,i)=>(tr.id||String(i))===trainId),unitAffected=$('logPhotoUnit').value,pvn=$('logPhotoPvn').value.trim(),file=$('logPhotoRollFile').files?.[0]||$('logPhotoCameraFile').files?.[0];if(!trainId||!train){$('logPhotoTrain').focus();return}if(!title){$('logPhotoTitle').focus();return}if(pvn&&!/^\d{1,6}$/.test(pvn)){$('logPhotoPvn').focus();status('Enter a numeric PVN of up to six digits.');return}if(!file){$('choosePhotoRoll').focus();return}if(!file.type.startsWith('image/')){status('Choose an image file.');return}if(file.size>12*1024*1024){status('Choose a photo smaller than 12 MB.');return}let photo='';try{photo=await new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const scale=Math.min(1,1500/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',.74))};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Could not read photo'))};img.src=url})}catch(err){status('The selected photo could not be processed.');return}const entry={type:'Photo',relatedTrainId:train.id||'',relatedTrainLabel:trainReference(train),relatedTrainHeadcode:String(train.headcode||'').toUpperCase(),photoTitle:title,photoDescription:description,unitAffected,pvn,text:[description||title,unitAffected?`Unit affected: ${unitAffected}`:'',pvn?`PVN: ${pvn}`:''].filter(Boolean).join('\n'),photo,photoName:file.name,timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp(),id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2))};state.entries.push(entry);$('logPhotoDialog').close();$('logPhotoRollFile').value='';$('logPhotoCameraFile').value='';type.value='General Note';fields();if(archiveEditingRecord){finishArchiveEdit('Photo added to archived shift log.');return}render();persist();status('Photo and description attached to the shift log.');});
$('addIssue').addEventListener('click',()=>{$('issueForm').reset();ticketCustomOperator='';ticketCustomReason='';fields();$('issueDialog').querySelector('.dialoghead h2').textContent=archiveEditingRecord?'Add entry to archived shift':'Add log entry';$('entrySubmit').textContent=archiveEditingRecord?'Add to archived shift':'Add to log';$('issueDialog').showModal();type.value='';$('entryTypePickerWrap')?.classList.remove('hidden');typeChoices?.classList.remove('hidden');fields();$('entryType').focus()});
$('floatingAddEntry').addEventListener('click',()=>$('addIssue').click());
$('issueCancel').addEventListener('click',()=>{$('issueDialog').close();if(archiveEditingRecord)cancelArchiveEdit()});$('issueClose').addEventListener('click',()=>{$('issueDialog').close();if(archiveEditingRecord)cancelArchiveEdit()});
function openDiversionDialog(){const sel=$('diversionRouteSelect');if(!sel)return;sel.innerHTML='<option value="">Select a route…</option>'+state.diversionRoutes.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('')+'<option value="Other">Other</option>';$('diversionTrainSelect').innerHTML='<option value="">No specific train</option>'+state.trains.map((t,i)=>`<option value="${i}">${esc(trainReference(t))}</option>`).join('');$('diversionTrainSelect').value='';$('diversionRouteSelect').value='';$('diversionRoute').value='';$('diversionSelected').textContent='No diversion selected yet.';$('otherDiversionWrap').classList.add('hidden');$('otherDiversionRoute').value='';$('saveDiversionRoute').checked=true;$('diversionDialog').showModal()}
$('diversionRouteSelect').addEventListener('change',()=>{$('otherDiversionWrap').classList.toggle('hidden',$('diversionRouteSelect').value!=='Other');if($('diversionRouteSelect').value==='Other')$('otherDiversionRoute').focus()});
function closeDiversionDialog(){if($('diversionDialog').open)$('diversionDialog').close()}
$('diversionCancel').addEventListener('click',closeDiversionDialog);$('diversionClose').addEventListener('click',closeDiversionDialog);
$('diversionForm').addEventListener('submit',e=>{e.preventDefault();let route=$('diversionRouteSelect').value;if(!route){status('Select the diversionary route taken.');return}if(route==='Other'){route=$('otherDiversionRoute').value.trim();if(!route){$('otherDiversionRoute').focus();status('Enter the diversionary route taken.');return}if($('saveDiversionRoute').checked&&!state.diversionRoutes.some(r=>r.toLowerCase()===route.toLowerCase()))state.diversionRoutes.push(route)}$('diversionRoute').value=route;$('diversionSelected').textContent='Selected: '+route;const trainIndex=$('diversionTrainSelect').value,train=trainIndex!==''?state.trains[Number(trainIndex)]:null;$('relatedTrain').value=train?(train.id||String(Number(trainIndex))):'';closeDiversionDialog();persist(true)});
const FULL_STANDING_OPTIONS=['Reported Full  Train Full and Standing','Standard Full and Standing','Reservation Closure Requested','First Class Declassified','Passengers left behind at station(s)'];
function openFullStandingDialog(){
 const wrap=$('fullStandingOptions');wrap.innerHTML=FULL_STANDING_OPTIONS.map((label,i)=>`<label class="checkline fullstanding-option"><input type="checkbox" value="${esc(label)}" id="fullStandingOpt${i}"> <span>${esc(label)}</span></label>`).join('');
 $('fullStandingStation').value='';$('fullStandingDialog').showModal();$('fullStandingStation').focus();
}
$('fullStandingCancel').addEventListener('click',()=>$('fullStandingDialog').close());$('fullStandingClose').addEventListener('click',()=>$('fullStandingDialog').close());
$('fullStandingForm').addEventListener('submit',e=>{e.preventDefault();const items=[...$('fullStandingOptions').querySelectorAll('input:checked')].map(x=>x.value),station=$('fullStandingStation').value.trim();if(!items.length){status('Select at least one full and standing category.');return}if(!station){$('fullStandingStation').focus();status('Enter the last / current station.');return}$('fullStandingData').value=JSON.stringify({items,station});$('fullStandingSelected').textContent=`Selected: ${items.length} item(s) · Last / current station: ${station}`;$('fullStandingDialog').close();});
async function readLogAttachments(){
 const input=$('logAttachments'),files=[...(input?.files||[])];
 if(!files.length)return [];
 const total=files.reduce((n,f)=>n+f.size,0);
 if(files.some(f=>f.size>2*1024*1024)||total>5*1024*1024){
  status('Attachments must be no larger than 2 MB each and 5 MB combined per log entry.');
  throw new Error('Attachment size limit exceeded.');
 }
 return Promise.all(files.map(file=>new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2),name:file.name,type:file.type||'application/octet-stream',size:file.size,folder:'attachments',data:reader.result});
  reader.onerror=()=>reject(new Error(`Could not read ${file.name}.`));
  reader.readAsDataURL(file);
 })));
}
function renderLogAttachmentLinks(attachments){
 if(!Array.isArray(attachments)||!attachments.length)return '';
 return `<div class="log-attachments"><strong>📎 Attachments (${attachments.length})</strong>${attachments.map(a=>`<a class="log-attachment-link" href="${a.data}" download="${esc(a.name||'attachment')}">📄 ${esc(a.name||'Attachment')} · ${(Number(a.size||0)/1024).toFixed(0)} KB</a>`).join('')}</div>`;
}
$('issueForm').addEventListener('submit',async e=>{e.preventDefault();const t=type.value;if(t==='XC Tally Counter'){saveTallyCounterEntry();return}const desc=(t==='Ticket acceptance'?($('ticketNotes')?.value||''):$('description').value).trim();if(t==='Incident Update'){const target=state.entries.find(x=>x.type==='Incident'&&x.id===$('incidentTarget')?.value);if(!target){status('Select an incident to update.');return}const updateText=$('incidentUpdateText')?.value.trim()||'';if(!updateText){$('incidentUpdateText')?.focus();status('Enter an incident update before saving.');return}target.updates=Array.isArray(target.updates)?target.updates:[];const updateTrainValues=[...($('relatedTrain')?.selectedOptions||[])].map(o=>o.value),updateTrains=updateTrainValues.map(v=>state.trains.find((tr,i)=>(tr.id||String(i))===v)).filter(Boolean),updateTrain=updateTrains[0]||null;const meta={timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date||target.timestamp):stamp(),relatedTrainLabel:updateTrains.map(trainReference).join(' | '),relatedTrainHeadcode:updateTrain?.headcode||'',relatedTrainHeadcodes:updateTrains.map(x=>String(x.headcode||'').toUpperCase()).filter(Boolean)};target.updates.push({...meta,text:updateText,updateType:'update'});$('issueDialog').close();type.value='';fields();renderEntryTypeChoices();$('issueDialog').querySelector('.dialoghead h2').textContent='Add log entry';$('entrySubmit').textContent='Add to log';if(archiveEditingRecord){finishArchiveEdit('Incident update added to archived shift.');return}render();persist();status('New incident update saved. Original incident text was left unchanged.');return}if(!desc&&t!=='Passenger Counts'&&t!=='XC Tally Counter'&&t!=='Train Diversion'&&t!=='Full and standing'&&t!=='Assist'&&t!=='Ticket acceptance'&&t!=='Train cancelled'&&t!=='Late book off'&&t!=='Ticket commission'&&t!=='Shift equipment'&&t!=='Add shift pay'&&t!=='Special stop order / not to call'&&t!=='Set swap'&&t!=='Delay'&&t!=='Paperwork Complete (payment)'&&t!=='Formation Change'){$('description').focus();status('Please enter the entry details.');return}if(t==='XC Tally Counter'&&!val('tallyStation').trim()){$('tallyStation')?.focus();status('Enter the station where the count was taken.');return}if(t==='XC Tally Counter'&&!$('relatedTrain')?.value){$('relatedTrain')?.focus();status('Select the train from Trains Worked for this tally.');return}
if(t==='Passenger Counts'&&!$('relatedTrain')?.value){$('relatedTrain')?.focus();status('Select the related train for these passenger counts.');return}if(t==='Train Diversion'){if(!$('relatedTrain')?.value){$('relatedTrain')?.focus();status('Select the train for this diversion.');return}let route=$('diversionRoute')?.value||'';if(!route){$('diversionRoute')?.focus();status('Select the diversionary route taken.');return}if(route==='Other'){route=$('otherDiversionRoute')?.value.trim()||'';if(!route){$('otherDiversionRoute')?.focus();status('Enter the diversionary route taken.');return}if($('saveDiversionRoute')?.checked&&!state.diversionRoutes.some(r=>r.toLowerCase()===route.toLowerCase()))state.diversionRoutes.push(route)}$('diversionRoute').dataset.selectedRoute=route}if(t==='Full and standing'&&!$('fullStandingData')?.value){openFullStandingDialog();status('Select at least one full and standing category and enter the last / current station.');return}let prefix='';let formationChangeOptions=[];let assistTypes=[];let entryIncidentName='';let entryCommission=null;let entryPaperwork=null;let entryTallyHeadcode='';const val=id=>$(id)?.value??'';switch(t){case'Formation Change':{
 formationChangeOptions=[...dyn.querySelectorAll('input[name="formationChangeOption"]:checked')].map(x=>x.value);
 if(!formationChangeOptions.length){status('Select at least one formation change option.');dyn.querySelector('input[name="formationChangeOption"]')?.focus();return}
 const other=val('formationChangeOther').trim();
 if(formationChangeOptions.includes('Other')&&!other){status('Enter details for Other.');$('formationChangeOther')?.focus();return}
 prefix=`Formation change:\n${formationChangeOptions.map(x=>x==='Other'?`Other: ${other}`:x).join('\n')}\n`;break;
 }case'Paperwork Complete (payment)':{const rows=[...dyn.querySelectorAll('[data-paperwork-row]')],reports=[];let totalForms=0;for(const row of rows){const kind=row.querySelector('.paperwork-report-type')?.value||'',raw=row.querySelector('.paperwork-report-quantity')?.value??'',quantity=Number(raw),other=row.querySelector('.paperwork-other-text')?.value.trim()||'';if(!kind){status('Choose a report type for every row.');row.querySelector('.paperwork-report-type')?.focus();return}if(!/^\d+$/.test(String(raw).trim())||!Number.isSafeInteger(quantity)||quantity<1){status('Enter a whole-number quantity of at least 1 for every selected report type.');row.querySelector('.paperwork-report-quantity')?.focus();return}if(kind==='Other'&&!other){status('Please state the type of other paperwork.');row.querySelector('.paperwork-other-text')?.focus();return}reports.push({type:kind==='Other'?`Other: ${other}`:kind,quantity});totalForms+=quantity}if(!reports.length||totalForms<1){status('Enter at least one paperwork report and quantity.');return}const paymentClaimed=!($('paperworkPaymentNotClaimed')?.checked===true),bookOff=val('bookOff'),date=val('shiftDate');let newBookOff=bookOff,paidMinutes=0;if(paymentClaimed){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(bookOff)){status('Enter the current Book off time in Shift details before recording paid paperwork.');$('issueDialog').close();$('bookOff').focus();return}if(!date){status('Enter the shift date before recording paid paperwork.');$('issueDialog').close();$('shiftDate').focus();return}paidMinutes=totalForms*20}entryPaperwork={reports,totalForms,paidMinutes,paymentClaimed};prefix=`Paperwork completed\n${reports.map(r=>`${r.type}: ${r.quantity}`).join('\n')}\nTotal forms: ${totalForms}\n${paymentClaimed?`Payment claimed: Yes\nSeparate form payment: ${paidMinutes} minutes (${totalForms} × 20 minutes), paid in addition to basic shift pay\n`:'Payment not claimed\nNo separate payment claimed.\n'}`;break;}case'Set swap':{const newUnit=val('setSwapUnit').trim().toUpperCase().replace(/^NA$/,'N/A');if(!newUnit||(!/^\d{6}$/.test(newUnit)&&newUnit!=='N/A')){status('Enter a six-digit unit number or N/A.');$('setSwapUnit')?.focus();return}if(!isRegisteredUnitNumber(newUnit)){status(fleetUnitValidationMessage(newUnit));$('setSwapUnit')?.focus();return}prefix=`New unit number: ${newUnit}\n`;break;}case'Special stop order / not to call':{const hcTrainValue=val('specialStopTrain'),instruction=[$('specialStopOrder')?.checked?'Special stop order':'',$('notToCall')?.checked?'Not to call':''].filter(Boolean),station=val('specialStopStation').trim();if(!hcTrainValue){status('Select the affected headcode.');$('specialStopTrain')?.focus();return}if(!instruction.length){status('Select Special stop order, Not to call, or both.');$('specialStopOrder')?.focus();return}if(!station){status('Enter the station for this instruction.');$('specialStopStation')?.focus();return}const chosen=state.trains.find((tr,i)=>(tr.id||String(i))===hcTrainValue);prefix=`Instruction: ${instruction.join(' / ')}\nStation: ${station}\n`;break;}case'Add shift pay':{const pay=shiftPayEstimate();if(!pay){status('Enter the shift date, Book on and Book off times in Shift details before adding shift pay.');$('issueDialog').close();$('shiftDate').focus();return}const ct=commissionShiftTotals(state.entries),rates=getCommissionRates(),scanCommission=ct.scans*Number(rates.perScan||0),salesCommission=ct.sales*Number(rates.salesPercent||0)/100;const delayMinutes=state.entries.filter(e=>e.type==='Late book off').reduce((n,e)=>n+Number(e.lateBookOffMinutes||((String(e.text||'').match(/Delay:\s*(\d+)/i)||[])[1]||0)),0);const delayPay=delayMinutes/60*pay.rate,total=pay.pay+pay.paperworkPayment+scanCommission+salesCommission+delayPay;const paperworkCount=state.entries.reduce((n,e)=>n+Number(e.paperworkTotalForms||0),0),paperworkMinutes=state.entries.reduce((n,e)=>n+Number(e.paperworkPaidMinutes||0),0);prefix=`Basic pay: £${pay.pay.toFixed(2)}\nSeparate form payment: £${pay.paperworkPayment.toFixed(2)} (${paperworkCount} forms · ${paperworkMinutes} paid minutes)\nScan commission: £${scanCommission.toFixed(2)} (${ct.scans} scans)\nTicket sales commission: £${salesCommission.toFixed(2)}\nOvertime/delay pay: £${delayPay.toFixed(2)}\nTOTAL for shift: £${total.toFixed(2)}\n`;break;}case'Incident':entryIncidentName=val('incidentName').trim();break;case'Defect':{const selectedTrainForRange=$('relatedTrain')?.value||'',selectedTrainForRangeIndex=selectedTrainForRange?state.trains.findIndex((tr,i)=>(tr.id||String(i))===selectedTrainForRange):-1,selectedTrainForRangeRecord=selectedTrainForRangeIndex>=0?state.trains[selectedTrainForRangeIndex]:null;const pvn=val('defectPvn').trim(),unit=val('defectUnitNumber').trim();const pvnValue=/^NA$/i.test(pvn)?'N/A':pvn,unitValue=/^NA$/i.test(unit)?'N/A':unit;if(pvnValue&&pvnValue!=='N/A'&&!/^\d{1,6}$/.test(pvnValue)){status('PVN must be a maximum of six digits or N/A.');$('defectPvn').focus();return}if(unitValue&&unitValue!=='N/A'&&!/^\d{6}$/.test(unitValue)){status('Unit number must be six digits or N/A.');$('defectUnitNumber').focus();return}if(unitValue&&unitValue!=='N/A'&&!isRegisteredUnitNumber(unitValue)){status(fleetUnitValidationMessage(unitValue));$('defectUnitNumber').focus();return}if(pvnValue&&pvnValue!=='N/A'&&!isRegisteredPvn(pvnValue,unitValue&&unitValue!=='N/A'?unitValue:'')){status(`PVN ${pvnValue} is not listed in the Fleet & Vehicle Register${unitValue&&unitValue!=='N/A'?` for unit ${unitValue}`:''}. Select a registered vehicle or update the register first.`);$('defectPvn').focus();return}const selectedTrain=$('relatedTrain')?.value||'',selectedTrainIndex=selectedTrain?state.trains.findIndex((tr,i)=>(tr.id||String(i))===selectedTrain):-1,selectedTrainRecord=selectedTrainIndex>=0?state.trains[selectedTrainIndex]:null;if(selectedTrainRecord?.unit&&selectedTrainRecord?.unit2&&!unit){status('Select which unit in the double set has the defect.');$('defectUnitNumber').focus();return}prefix=`Coach ${val('coach')||'Not specified'}${unitValue?` · Unit ${unitValue}`:''}${pvnValue?` · PVN ${pvnValue}`:''} · ${val('defectCategory')}\n`;break;}case'XC Tally Counter':{const first=Number(val('tallyFirst')),standard=Number(val('tallyStandard')),station=val('tallyStation').trim(),trainValue=val('relatedTrain'),train=state.trains.find((tr,i)=>(tr.id||String(i))===trainValue);if(!station){status('Enter the station where the count was taken.');$('tallyStation')?.focus();return}if(!train){status('Select a valid train from Trains Worked.');$('relatedTrain')?.focus();return}if(!Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(standard)||standard<0){status('Passenger counts must be whole numbers of zero or more.');return}entryTallyHeadcode=String(train.headcode||'').toUpperCase();prefix=`First Class: ${first} · Standard Class: ${standard} · Location: ${station} · Train: ${trainReference(train)} · Train portion: Whole Train`;break;}case'Passenger Counts':{const relatedValue=$('relatedTrain')?.value||'';if(!relatedValue){$('relatedTrain')?.focus();status('Select the related train for these passenger counts.');return}const note=desc.trim(),selectedHeadcodeTrain=state.trains.find((tr,i)=>(tr.id||String(i))===relatedValue),headcode=String(selectedHeadcodeTrain?.headcode||'').toUpperCase();if(!selectedHeadcodeTrain){$('relatedTrain')?.focus();status('Select a valid train from Trains Worked.');return}const selectedPortions=[...dyn.querySelectorAll('input[name="passengerTrainSet"]:checked')].map(x=>x.value);const portions=selectedPortions.length?selectedPortions:['Whole Train'];prefix=`First Class: ${val('firstCount')} · Standard Class: ${val('standardCount')} · Location: ${val('passengerLocation')||'Not specified'} · Train portion: ${portions.join(', ')}\n`;if(note)prefix+=`Notes (${fmt(archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp())}${headcode?' · '+headcode:''}): ${note}\n`;break;}case'Delay':{let reason=val('delayReason');if(reason==='Other')reason=await askDelayOtherReason();if(!reason){status('Select or enter a reason for the delay.');$('delayReason')?.focus();return}prefix=`Delay: ${val('delayMinutes')} minutes\nReason: ${reason}\n${$('delayControlAware')?.checked?'Control are aware of this delay\n':''}`;break;}case'Late book off':{const selectedReason=val('lateBookOffReason'),reason=selectedReason==='Other'?val('lateBookOffOtherReason').trim():selectedReason;if(!reason){status('Select or enter a reason for the delay.');$('lateBookOffReason').focus();return}const base=val('bookOff'),mins=Number(val('lateBookOffMinutes'));if(!base){status('Enter the original Book off time in Shift details first.');$('issueDialog').close();$('bookOff').focus();return}if(!Number.isInteger(mins)||mins<1){status('Enter the delay in whole minutes.');$('lateBookOffMinutes').focus();return}const [hh,mm]=base.split(':').map(Number),total=(hh*60+mm+mins)%1440,newTime=`${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;prefix=`Delay: ${mins} minutes\nReason for delay: ${reason}\nNEW book off time due to delay ${newTime}\n`;break;}case'Train cancelled':{const location=val('cancelLocation').trim(),reason=val('cancelReason').trim();if(!location||!reason){status('Enter both the location cancelled and cancellation reason.');(!location?$('cancelLocation'):$('cancelReason')).focus();return}prefix=`Location cancelled: ${location}\nCancellation reason: ${reason}\n`;break;}case'Ticket commission':{const scans=Number(val('commissionScans')),sales=Number(val('commissionSales'));const rates=getCommissionRates(),per=Number(rates.perScan),pct=Number(rates.salesPercent);if(!Number.isInteger(scans)||scans<0||!Number.isFinite(sales)||sales<0||!Number.isFinite(per)||per<0||!Number.isFinite(pct)||pct<0){status('Enter valid non-negative scan, sales and commission rate values.');return}const scanCommission=scans*per,salesCommission=sales*pct/100,total=scanCommission+salesCommission;entryCommission={scans,sales,scanCommission,salesCommission,total,perScan:per,salesPercent:pct};prefix=`Ticket scans: ${scans}\nTicket sales: £${sales.toFixed(2)}\nCommission per scan: £${per.toFixed(3)}\nTicket sales commission rate: ${pct}%\nScan commission: £${scanCommission.toFixed(2)}\nSales commission: £${salesCommission.toFixed(2)}\nTOTAL COMMISSION: £${total.toFixed(2)}\n`;break;}case'Shift equipment':{const cam=val('bwvCamNumber').trim(),machine=val('ticketMachineNumber').trim();if(!cam&&!machine){status('Enter a BWV camera number or ticket machine set number.');return}prefix=[cam?`BWV Cam number: ${cam}`:'',machine?`Ticket machine set number: ${machine}`:''].filter(Boolean).join('\n')+'\n';break;}case'Ticket acceptance':{const operators=[...dyn.querySelectorAll('input[name="ticketOperatorChoice"]:checked')].map(x=>x.value);if($('ticketOperatorOther')?.checked&&ticketCustomOperator)operators.push(ticketCustomOperator);const station1=val('ticketStation1').trim(),station2=val('ticketStation2').trim();const reason=val('ticketReason')==='Other'?ticketCustomReason:val('ticketReason');const clauses=[];if(operators.length)clauses.push(`Tickets for ${operators.join(', ')}`);if(station1&&station2)clauses.push(`between ${station1} and ${station2}`);else if(station1)clauses.push(`from ${station1}`);else if(station2)clauses.push(`to ${station2}`);if(reason)clauses.push(`due to ${reason}`);if(clauses.length)prefix=`${clauses.join(' ')}\n`;if(desc)prefix+=`Notes: ${desc}\n`;if(!operators.length){status('Select at least one train operating company.');$('ticketMultipleOperators')?.scrollIntoView({behavior:'smooth',block:'center'});return}if(!clauses.length&&!desc){status('Enter at least one ticket acceptance detail or a note.');return}break;}case'Train Diversion':prefix=`Diversion Taken: ${val('diversionRoute')==='Other'?(val('otherDiversionRoute').trim()):($('diversionRoute')?.dataset.selectedRoute||val('diversionRoute'))}\n`;break;case'Full and standing':{const data=JSON.parse(val('fullStandingData')||'{}');prefix=`${(data.items||[]).join('\n')}\nLast / current station: ${data.station}\n`;break;}case'Assist':assistTypes=[...dyn.querySelectorAll('input[name="assistType"]:checked')].map(x=>x.value);if(!assistTypes.length){status('Select at least one assistance type.');dyn.querySelector('input[name="assistType"]')?.focus();return}prefix=`Assistance required: ${assistTypes.join(', ')}\nCoach ${val('coach')||'Not specified'} · Seat ${val('seat')||'Not specified'}\n`;break;}
 if(t==='Delay'){const classification=await chooseDelayClassification();if(!classification)return;if(classification==='NEW')prefix=`New Delay:\n`+prefix;else if(classification==='EXISTING')prefix=`Existing delay\n`+prefix;}
 const id=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2);const shiftWideEntry=['Ticket commission','Shift equipment'].includes(t),relatedValues=shiftWideEntry?[]:t==='Special stop order / not to call'?[val('specialStopTrain')]:[...($('relatedTrain')?.selectedOptions||[])].map(o=>o.value),relatedTrains=relatedValues.map(v=>state.trains.find((tr,i)=>(tr.id||String(i))===v)).filter(Boolean),relatedTrain=relatedTrains[0]||null;if(t==='Train Diversion'&&relatedTrains.length!==1){status('Select exactly one train for this diversion.');return}if(t==='Defect'&&relatedTrains.length>1){status('Select one related train when recording a defect.');return}const passengerTrainSets=(t==='Passenger Counts'||t==='XC Tally Counter')?([...dyn.querySelectorAll('input[name="passengerTrainSet"]:checked')].map(x=>x.value).length?[...dyn.querySelectorAll('input[name="passengerTrainSet"]:checked')].map(x=>x.value):['Whole Train']):[];const incidentRef=t==='Incident'?nextIncidentReference():'';const logAttachments=t==='General Note'?await readLogAttachments():[];const entry={...(logAttachments.length?{attachments:logAttachments}:{}),type:t==='XC Tally Counter'?'Passenger Counts':t,...(t==='Control Message'?{bookOnFlag:$('bookOnFlag')?.checked===true}:{}),...(t==='Formation Change'?{formationChangeOptions,formationChangeOther:val('formationChangeOther').trim()}:{}),...(t==='XC Tally Counter'?{passengerCounts:{first:Number(val('tallyFirst')),standard:Number(val('tallyStandard')),station:val('tallyStation').trim(),trainPortion:'Whole Train'}}:{}),...(t==='Delay'?{delayMinutes:Number(val('delayMinutes')),delayReason:(prefix.match(/^Reason: (.*)$/m)||[])[1]||'',controlAware:$('delayControlAware')?.checked===true}:{}),...(entryCommission?{commission:entryCommission}:{}),...(entryPaperwork?{paperworkReports:entryPaperwork.reports,paperworkTotalForms:entryPaperwork.totalForms,paperworkPaidMinutes:entryPaperwork.paidMinutes,paperworkPaymentClaimed:entryPaperwork.paymentClaimed}:{}),...(t==='Incident'?{incidentName:entryIncidentName,incidentNumber:Number(incidentRef.split('-').pop()),incidentRef,incidentLocation:val('incidentLocation').trim()}:{}),relatedTrainId:relatedTrain?.id||'',relatedTrainLabel:relatedTrains.map(trainReference).join(' | '),relatedTrainHeadcode:entryTallyHeadcode||(relatedTrain?relatedTrain.headcode:''),...(t==='Full and standing'?{fullStandingStation:(prefix.match(/Last \/ current station:\s*([^\n]+)/i)||[])[1]?.trim()||'',fullStandingCrs:(()=>{const station=(prefix.match(/Last \/ current station:\s*([^\n]+)/i)||[])[1]?.trim()||'';return (station.match(/\[([A-Z]{3})\]/i)||station.match(/^([A-Z]{3})$/i)||[])[1]?.toUpperCase()||''})()}:{}),relatedTrainIds:relatedTrains.map(tr=>tr.id).filter(Boolean),relatedTrainHeadcodes:entryTallyHeadcode?[entryTallyHeadcode]:relatedTrains.map(tr=>String(tr.headcode||'').toUpperCase()).filter(Boolean),...(t==='Assist'?{assistTypes}:{}),...(t==='Passenger Counts'?{fullStanding:$('fullStanding')?.checked===true,trainSets:passengerTrainSets}:{}),...(t==='Ticket acceptance'?{ticketAcceptance:{operator:[...dyn.querySelectorAll('input[name="ticketOperatorChoice"]:checked')].map(x=>x.value).concat($('ticketOperatorOther')?.checked&&ticketCustomOperator?[ticketCustomOperator]:[]),operators:[...dyn.querySelectorAll('input[name="ticketOperatorChoice"]:checked')].map(x=>x.value).concat($('ticketOperatorOther')?.checked&&ticketCustomOperator?[ticketCustomOperator]:[]),station1:val('ticketStation1').trim(),station2:val('ticketStation2').trim(),reason:val('ticketReason')==='Other'?ticketCustomReason:val('ticketReason'),notes:desc}}:{}),...(t==='Late book off'?{lateBookOffDescription:desc.trim()}:{}),text:prefix+(t==='Ticket acceptance'?'':desc),timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp(),id};
 if(t==='Late book off'){const chosen=relatedTrains[0]||null;entry.lateBookOffMinutes=Number(val('lateBookOffMinutes'));entry.lateBookOffTime=(prefix.match(/NEW book off time due to delay (\d{2}:\d{2})/)||[])[1]||'';entry.lateBookOffHeadcode=String(chosen?.headcode||'').toUpperCase();entry.lateBookOffReason=val('lateBookOffReason')==='Other'?val('lateBookOffOtherReason').trim():val('lateBookOffReason');}if(t==='Paperwork Complete (payment)'){const originalBookOff=val('bookOff');state.entries.push(entry);if($('bookOff').value!==originalBookOff)$('bookOff').value=originalBookOff;updateShiftLength();}else state.entries.push(entry);$('issueDialog').close();if($('logAttachments'))$('logAttachments').value='';type.value='General Note';fields();$('issueDialog').querySelector('.dialoghead h2').textContent='Add log entry';$('entrySubmit').textContent='Add to log';if(archiveEditingRecord){finishArchiveEdit(`${t} added to archived shift.`);return}render();persist();if(t==='Incident')status(`${incidentTitle(entry)} · ${entry.incidentRef} added to the log.`);else status(`${t} added to the log.`);if(t==='Late book off')status('Late book-off entry saved. Use its ⋯ menu to generate the email when ready.')});
// Dedicated amended-workings capture.
function closeAmendedWorkings(){ $('amendedWorkingsDialog').close(); type.value=''; fields(); renderEntryTypeChoices(); }
$('amendedWorkingsCancel').addEventListener('click',closeAmendedWorkings);
$('amendedWorkingsClose').addEventListener('click',closeAmendedWorkings);
$('amendedWorkingsForm').addEventListener('submit',e=>{
 e.preventDefault();
 const details=$('amendedWorkingsDetails').value.trim();
 if(!details){$('amendedWorkingsDetails').focus();return;}
 const entry={id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2),type:'Amended Workings',text:details,amendedWorkingsDetails:details,timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp()};
 state.entries.push(entry);
 $('amendedWorkingsDialog').close();type.value='General Note';fields();renderEntryTypeChoices();
 if(archiveEditingRecord){finishArchiveEdit('Amended workings added to archived shift.');return;}
 render();persist();status('Amended workings added to the log.');
});

// Save tally entries through the form's submit event, not a competing click handler.
// This works for touch, keyboard submission and programmatic requestSubmit() alike.
function saveTallyCounterEntry(){
 const station=String($('tallyStation')?.value||'').trim();
 const first=Number($('tallyFirst')?.value);
 const standard=Number($('tallyStandard')?.value);
 const trainValue=String($('relatedTrain')?.value||'');
 const train=state.trains.find((tr,i)=>(tr.id||String(i))===trainValue);
 if(!station){status('Enter the station where the count was taken.');$('tallyStation')?.focus();return false}
 if(!train){status('Select the train from Trains Worked for this tally.');$('relatedTrain')?.focus();return false}
 if(!Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(standard)||standard<0){status('Passenger counts must be whole numbers of zero or more.');return false}
 const headcode=String(train.headcode||'').trim().toUpperCase();
 const trainId=String(train.id||'');
 const trainLabel=trainReference(train);
 const selectedPortion=dyn.querySelector('input[name="passengerTrainSet"]:checked')?.value||'Whole Train';
 const trainPortion=['Front Set','Back Set','Whole Train'].includes(selectedPortion)?selectedPortion:'Whole Train';
 const id=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2);
 const entry={
  type:'Passenger Counts',
  source:'Passenger Tally Counter',
  passengerCounts:{first,standard,station,trainPortion},
  trainSets:[trainPortion],fullStanding:false,
  relatedTrainId:trainId,relatedTrainLabel:trainLabel,
  relatedTrainHeadcode:headcode,
  relatedTrainIds:trainId?[trainId]:[],
  relatedTrainHeadcodes:headcode?[headcode]:[],
  text:`First Class: ${first} · Standard Class: ${standard} · Location: ${station} · Train: ${trainLabel} · Train portion: ${trainPortion}`,
  timestamp:archiveEditingRecord?archiveTimestamp(archiveEditingRecord.shift?.date):stamp(),id
 };
 state.entries.push(entry);
 if(archiveEditingRecord){
  $('issueDialog').close();
  type.value='General Note';fields();
  $('issueDialog').querySelector('.dialoghead h2').textContent='Add log entry';
  $('entrySubmit').textContent='Add to log';
  finishArchiveEdit('Passenger tally count added to the archived daily log.');
  return true;
 }
 // Persist and verify before closing the form or showing a success message.
 if(!persist(true)){
  state.entries.pop();
  status('The passenger tally could not be saved to this device. Your counts are still on screen; please try Add to log again.');
  return false;
 }
 $('issueDialog').close();
 type.value='General Note';fields();
 $('issueDialog').querySelector('.dialoghead h2').textContent='Add log entry';
 $('entrySubmit').textContent='Add to log';
 render();
 status(`Passenger tally added to the daily Passenger Counts log for ${headcode||trainLabel} at ${station}: First Class ${first}, Standard Class ${standard}.`);
 return true;
}
let delayOtherResolver=null;
function askDelayOtherReason(){return new Promise(resolve=>{delayOtherResolver=resolve;$('delayOtherReasonInput').value='';$('delayOtherReasonDialog').showModal();$('delayOtherReasonInput').focus()})}
function finishDelayOtherReason(value){$('delayOtherReasonDialog').close();const done=delayOtherResolver;delayOtherResolver=null;if(done)done(value)}
$('delayOtherReasonSave').addEventListener('click',()=>{const v=$('delayOtherReasonInput').value.trim();if(!v){$('delayOtherReasonInput').focus();return}finishDelayOtherReason(v)});$('delayOtherReasonCancel').addEventListener('click',()=>finishDelayOtherReason(''));$('delayOtherReasonClose').addEventListener('click',()=>finishDelayOtherReason(''));
async function emailLostProperty(entry){
 const headcode=String(entry.relatedTrainHeadcode||linkedHeadcode(entry)||'HEADCODE').toUpperCase();
 const rawDate=dateDMY($('shiftDate').value||'');
 const date=rawDate.replace(/\/(\d{4})$/,(_,year)=>`/${year.slice(-2)}`);
 const subject=`lost property - ${headcode} - ${date}`;
 const body=`Hello,\n\nPlease see the lost property report below.\n\n${entryDetails(entry)}\n\nRegards`;
 const mailto=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
 // Copy the complete report text before opening the native email/share target.
 try{
  if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(body);
  else{const box=document.createElement('textarea');box.value=body;box.style.position='fixed';box.style.opacity='0';document.body.appendChild(box);box.select();document.execCommand('copy');box.remove()}
 }catch(err){console.warn('Could not copy lost property report text',err)}
 if(entry.photo){
  try{
   const match=String(entry.photo).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
   if(!match)throw new Error('Photo format unavailable');
   const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));
   const ext=match[1].split('/')[1].replace('jpeg','jpg');
   const file=new File([bytes],entry.photoName||`lost-property-${headcode}.${ext}`,{type:match[1]});
   const shareData={title:subject,text:body,files:[file]};
   if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){await navigator.share(shareData);status('Lost property report text copied. Choose your email app to open a pre-filled email with the report and photo attached.');return}
  }catch(err){if(err?.name==='AbortError')return;console.warn('Photo sharing unavailable',err)}
  window.location.href=mailto;
  status('Lost property report text copied. Opening your email client; attach the photo from the report before sending.');
  return;
 }
 window.location.href=mailto;
 status('Lost property report copied. Opening your default email client with the subject and report populated.');
}
function createCrowdingEmail(entry){
 const headcode=String(entry.relatedTrainHeadcode||linkedHeadcode(entry)||'HEADCODE').toUpperCase();
 const rawDate=$('shiftDate')?.value||entry.timestamp||stamp();
 const date=dateDMY(rawDate);
 const shortDate=date.replace(/(\d{2})\/(\d{2})\/(\d{4})/,'$1/$2/$3').replace(/\/(\d{2})\d{2}$/,'/$1');
 const dataText=String(entry.text||'');
 const selected=FULL_STANDING_OPTIONS.filter(label=>dataText.toLowerCase().includes(label.toLowerCase()));
 const station=(dataText.match(/Last \/ current station:\s*([^\n]+)/i)||[])[1]?.trim()||'LAST/CURRENT STATION NAME';
 const lines=[];
 if(selected.includes('Reported Full  Train Full and Standing'))lines.push('full and standing throughout  (reported full train full and standing checked)');
 if(selected.includes('Standard Full and Standing'))lines.push('Standard class full and  standing  with limited space in first (standard full and standing)');
 if(selected.includes('First Class Declassified'))lines.push('First class has been declassified on this service');
 if(selected.includes('Reservation Closure Requested'))lines.push('Also, can on the day reservations be closed/suspended for this train');
 if(selected.includes('Passengers left behind at station(s)'))lines.push(`Passengers were left behind at ${station}`);
 const body=`Hello.\nCould you please show ${headcode} on ${date.replace(/\//g,' ')}\n\n${lines.join('\n\n')}\n\nThanks`;
 const subject=`${headcode} - ${shortDate} - information`;
 window.location.href=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
 status('Opening your default email client to create the crowding email.');
}
async function generateDelayNotificationEmail(entry){const headcode=String(entry.relatedTrainHeadcode||linkedHeadcode(entry)||'').toUpperCase()||'HEADCODE';const minutes=Number(entry.delayMinutes??((String(entry.text||'').match(/Delay:\s*(\d+)/i)||[])[1]||0));const reason=entry.delayReason||((String(entry.text||'').match(/^Reason:\s*(.*)$/mi)||[])[1]||'Not specified');const date=dateDMY($('shiftDate').value);const notes=String(entry.text||'').split('\n').filter(x=>!/^\s*(?:Delay:|Reason:|Control (?:are|are not) aware|(?:NEW|EXISTING) delay)/i.test(x)).join(' ').replace(/^Notes(?:\s*\([^)]*\))?:\s*/i,'').trim();const aware=entry.controlAware===true||/Control are aware/i.test(entry.text||'');const subject=`Delay notification - ${headcode} ${minutes} mins - ${date}`;const body=`Hello,\nNotification of a delay of ${minutes} mins to ${headcode} on ${date} due to ${reason}\n\n${notes?`Notes / nature of delay: ${notes}\n\n`:''}${aware?'Control are aware of this delay.':''}`;const logText=`DELAY NOTIFICATION\n${fmt(entry.timestamp)}\n${entry.text||''}`;try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(logText);else{const box=document.createElement('textarea');box.value=logText;box.style.position='fixed';box.style.opacity='0';document.body.appendChild(box);box.select();document.execCommand('copy');box.remove()}}catch{}window.location.href=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;status('Delay log text copied. Opening your default email client.')}
const DELAY_REASONS=['Signal failure','Points failure','Track fault / infrastructure fault','Train fault','Train crew / staffing issue','Previous train running late','Congestion / late running','Passenger incident','Emergency services incident','Trespass / person on the line','Police incident','Medical emergency','Level crossing incident','Weather conditions','Speed restrictions','Engineering works','Other operational incident'];
let delayEmailEntry=null;
let lateBookOffEmailEntry=null;
function buildLateBookOffEmail(entry,headcode,reason){
 const minutes=Number(entry.lateBookOffMinutes||((String(entry.text||'').match(/Delay:\s*(\d+)/i)||[])[1]||0));
 const paperworkForms=(state.entries||[]).reduce((total,item)=>total+Math.max(0,Number(item.paperworkTotalForms)||0),0);
 const paperworkMinutes=paperworkForms*20;
 const baseTime=entry.lateBookOffTime||((String(entry.text||'').match(/NEW book off time due to delay\s*(\d{2}:\d{2})/i)||[])[1]||'');
 const addMinutes=(time,amount)=>{
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time||'')))return 'Not recorded';
   const [hours,mins]=time.split(':').map(Number),total=(hours*60+mins+amount)%1440;
   return `${String(Math.floor(total/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
 };
 const newTime=addMinutes(baseTime,paperworkMinutes);
 const rawDate=String($('shiftDate')?.value||'');
 const dateParts=rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 const emailDate=dateParts?`${dateParts[3]} ${dateParts[2]} ${dateParts[1].slice(-2)}`:'[DD MM YY]';
 const subject=`${emailDate} - ${headcode} delayed by ${minutes} minutes [ ${reason||'REASON FOR DELAY'} ]${paperworkForms>0?' - Additional form/paperwork':''}`;
 const paperworkText=paperworkForms>0
   ? `\n\nIn addition, I have ${paperworkForms} form${paperworkForms===1?'':'s'} / report${paperworkForms===1?'':'s'} to compile after this shift, which will require a further ${paperworkMinutes} minutes (20 minutes per form). Taking account of the ${minutes} minute train delay and the subsequent paperwork, my new book-off time will be ${newTime}.`
   : `\n\nPlease book me off duty at ${newTime} due to the above delay.`;
 const description=String(entry.lateBookOffDescription||'').trim()||String(entry.text||'').replace(/^Delay:\s*.*\nReason for delay:\s*.*\nNEW book off time due to delay\s*\d{2}:\d{2}\s*\n?/i,'').trim();
 const descriptionText=description?`\n\n${description}`:'';
 const body=`Hello Train Crew Resources,\n\nDue to the late running of ${headcode},\n\nplease book me off duty late. This train was ${minutes} minutes late${reason?` and the delay was ${reason}`:''}.${paperworkForms>0?`\n\nIn addition to the operational delay of ${minutes} minutes, I have had to complete some paperwork/forms. My new book-off time will now be ${newTime}.`:`\n\nPlease book me off duty at ${newTime} due to the above operational delay.`}${descriptionText}\n\nI can confirm that the “12 hour rule” or any other rostering rules have not been compromised and my next turn of duty is unaffected.`;
 return {subject,body};
}
const LATE_BOOK_OFF_REASONS=['Signal failure','Points failure','Track fault / infrastructure fault','Train fault','Train crew / staffing issue','Previous train running late','Congestion / late running','Passenger incident','Emergency services incident','Trespass / person on the line','Police incident','Medical emergency','Level crossing incident','Weather conditions','Speed restrictions','Engineering works'];
function selectedLateBookOffReason(){const choice=$('lateEmailReason').value;return choice==='Other'? $('lateEmailOtherReason').value.trim():choice}
function updateLateBookOffOtherReason(){const other=$('lateEmailReason').value==='Other';$('lateEmailOtherReasonWrap').classList.toggle('hidden',!other);if(other)$('lateEmailOtherReason').focus();renderLateBookOffEmail()}
function openLateBookOffEmail(entry){lateBookOffEmailEntry=entry;const related=entry.relatedTrainHeadcodes?.[0]||entry.lateBookOffHeadcode||'';const existing=String(entry.lateBookOffReason||'').trim();const trains=(state.trains||[]).filter(t=>/^\d[A-Z]\d{2}$/i.test(String(t.headcode||'')));const choice=$('lateEmailTrainChoice');choice.innerHTML='<option value="">Select a train…</option>'+trains.map(t=>{const hc=String(t.headcode).toUpperCase();return `<option value="${esc(hc)}">${esc(hc)}${t.from?' — '+esc(t.from):''}</option>`}).join('');$('lateEmailTrainChoiceWrap').classList.toggle('hidden',!!related||!trains.length);choice.value='';$('lateEmailHeadcode').value=related;$('lateEmailReason').value=existing&&LATE_BOOK_OFF_REASONS.includes(existing)?existing:(existing?'Other':'');$('lateEmailOtherReason').value=existing&&!LATE_BOOK_OFF_REASONS.includes(existing)?existing:'';$('lateEmailOtherReasonWrap').classList.toggle('hidden',$('lateEmailReason').value!=='Other');$('lateEmailMinutes').textContent=`${entry.lateBookOffMinutes||0} minutes`;$('lateBookOffEmailDialog').showModal();if(!related&&trains.length)choice.focus();else if(!related)$('lateEmailHeadcode').focus();else if(!$('lateEmailReason').value)$('lateEmailReason').focus();else if($('lateEmailReason').value==='Other')$('lateEmailOtherReason').focus();renderLateBookOffEmail()}
$('lateEmailTrainChoice').addEventListener('change',()=>{if($('lateEmailTrainChoice').value)$('lateEmailHeadcode').value=$('lateEmailTrainChoice').value;renderLateBookOffEmail()});
function renderLateBookOffEmail(){if(!lateBookOffEmailEntry)return;const hc=$('lateEmailHeadcode').value.trim().toUpperCase(),reason=selectedLateBookOffReason();$('lateEmailHeadcode').value=hc;const email=buildLateBookOffEmail(lateBookOffEmailEntry,hc||'[HEADCODE]',reason);$('lateEmailSubject').value=email.subject;$('lateEmailBody').value=email.body}
$('lateEmailHeadcode').addEventListener('input',renderLateBookOffEmail);$('lateEmailReason').addEventListener('change',updateLateBookOffOtherReason);$('lateEmailOtherReason').addEventListener('input',renderLateBookOffEmail);
$('lateBookOffEmailCancel').addEventListener('click',()=>$('lateBookOffEmailDialog').close());$('lateBookOffEmailClose').addEventListener('click',()=>$('lateBookOffEmailDialog').close());
$('lateBookOffEmailCopy').addEventListener('click',async()=>{renderLateBookOffEmail();if(!$('lateEmailHeadcode').value.trim()||!selectedLateBookOffReason()){status('Enter the headcode and select or enter a delay reason first.');return}const all=`Subject: ${$('lateEmailSubject').value}\n\n${$('lateEmailBody').value}`;try{await navigator.clipboard.writeText(all);status('Late book-off email copied, including subject and body.')}catch{const box=$('lateEmailBody');box.value=all;box.select();document.execCommand('copy');status('Late book-off email copied.')} });
$('lateBookOffEmailShare').addEventListener('click',()=>{renderLateBookOffEmail();if(!$('lateEmailHeadcode').value.trim()||!selectedLateBookOffReason()){status('Enter the headcode and select or enter a delay reason first.');return}const url=`mailto:?subject=${encodeURIComponent($('lateEmailSubject').value)}&body=${encodeURIComponent($('lateEmailBody').value)}`;window.location.href=url;});
async function saveEntryAsJpeg(entry){
 const width=1200,pad=64,contentWidth=width-pad*2,lineHeight=42;
 const title=entry.type==='Incident'?`INCIDENT — ${incidentTitle(entry)}`:String(entry.type||'LOG ENTRY').toUpperCase();
 const details=entry.type==='Photo'?`${entry.photoTitle||'PHOTO'}\n${entry.photoDescription||entry.text||''}`:entryDetails(entry);
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const photo=entry.photo?await new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=entry.photo}):null;
 ctx.font='30px Arial';
 const wrap=(text,max)=>{const out=[];for(const raw of String(text??'').split('\n')){if(!raw){out.push('');continue}let line='';for(const word of raw.split(/\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){out.push(line);line=word}else line=test}out.push(line)}return out};
 const lines=wrap(details,contentWidth-36),photoHeight=photo?Math.min(620,photo.naturalHeight*(Math.min(1,(contentWidth-36)/photo.naturalWidth))):0;
 const bodyHeight=lines.length*lineHeight+ (photo?photoHeight+34:0);
 const height=270+bodyHeight+pad+58;
 canvas.width=width;canvas.height=height;
 ctx.fillStyle='#f5f2f3';ctx.fillRect(0,0,width,height);
 ctx.fillStyle='#A50034';ctx.fillRect(0,0,width,190);
 ctx.fillStyle='#fff';ctx.font='bold 30px Arial';ctx.fillText('CROSSCOUNTRY',pad,62);
 ctx.font='bold 43px Arial';let head=title;while(ctx.measureText(head).width>contentWidth&&ctx.font!=='bold 34px Arial'){ctx.font='bold 34px Arial'}ctx.fillText(head,pad,126);
 const date=fmt(entry.timestamp);ctx.font='26px Arial';ctx.fillText(date,pad,166);
 ctx.fillStyle='#fff';ctx.fillRect(pad,220,contentWidth,bodyHeight+44);
 ctx.fillStyle='#222';ctx.font='30px Arial';let y=282;
 for(const line of lines){if(line){ctx.fillText(line,pad+28,y)}y+=lineHeight}
 if(photo){const scale=Math.min(1,(contentWidth-56)/photo.naturalWidth,620/photo.naturalHeight),w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;ctx.drawImage(photo,pad+28,y+8,w,h)}
 ctx.fillStyle='#6d6268';ctx.font='22px Arial';ctx.fillText('Staff Shift App · Operational log',pad,height-38);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.92));if(!blob)throw new Error('JPEG export failed');
 const safe=(entry.type||'entry').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const filename=`${safe||'entry'}-${new Date().toISOString().slice(0,10)}.jpg`;
 const file=new File([blob],filename,{type:'image/jpeg'});
 if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){await navigator.share({files:[file],title:filename});status('JPEG image ready to save or share.');return}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status('Entry exported as a JPEG image.');
}
async function copyEntryToClipboard(entry){const heading=(entry.type==='Incident'?`INCIDENT — ${incidentTitle(entry)}`:String(entry.type||'LOG ENTRY').toUpperCase());const text=`${heading}\n${fmt(entry.timestamp)}\n\n${entryDetails(entry)}`;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text)}else{const box=document.createElement('textarea');box.value=text;box.setAttribute('readonly','');box.style.position='fixed';box.style.opacity='0';document.body.appendChild(box);box.select();const ok=document.execCommand('copy');box.remove();if(!ok)throw new Error('Clipboard copy was not available')}status('Entry copied to clipboard.')}catch(err){status('Could not copy this entry. Check clipboard permissions.')}}
function openEditIncidentUpdate(entryIndex,updateIndex){const entry=state.entries[entryIndex],update=entry?.updates?.[updateIndex];if(!entry||entry.type!=='Incident'||!update)return;editingEntryIndex=entryIndex;editingIncidentUpdateParentIndex=entryIndex;editingIncidentUpdateIndex=updateIndex;$('editEntryType').textContent=`${incidentTitle(entry)} · Update ${updateIndex+1} · ${fmt(update.timestamp)}`;$('editEntryText').value=String(update.text||'');$('editEntryTextWrap').classList.remove('hidden');$('editPassengerFields').classList.add('hidden');$('editRelatedTrainWrap')?.classList.add('hidden');$('incidentUpdateEditHint')?.classList.remove('hidden');$('editEntryDialog').showModal();$('editEntryText').focus()}
function openEditEntry(i){const entry=state.entries[i];if(!entry)return;editingIncidentUpdateIndex=null;editingIncidentUpdateParentIndex=null;$('incidentUpdateEditHint')?.classList.add('hidden');$('editRelatedTrainWrap')?.classList.remove('hidden');editingEntryIndex=i;$('editEntryType').textContent=entryLabel(entry)+' · '+fmt(entry.timestamp);$('editEntryText').value=String(entry.text||'');const incidentFields=$('editIncidentFields');if(incidentFields){incidentFields.classList.toggle('hidden',entry.type!=='Incident');$('editIncidentName').value=entry.type==='Incident'?(entry.incidentName||''):'';$('editIncidentLocation').value=entry.type==='Incident'?(entry.incidentLocation||''):'';}const passenger=entry.type==='Passenger Counts';$('editPassengerFields').classList.toggle('hidden',!passenger);$('editEntryTextWrap').classList.toggle('hidden',passenger);if(passenger){const txt=String(entry.text||'');$('editPassengerFirst').value=(txt.match(/First Class:\s*(\d+)/i)||[])[1]||'0';$('editPassengerStandard').value=(txt.match(/Standard Class:\s*(\d+)/i)||[])[1]||'0';$('editPassengerLocation').value=(txt.match(/Location:\s*([^\n]+)/i)||[])[1]?.trim()||'';const oldPortions=entry.trainSets?.length?entry.trainSets:(((txt.match(/(?:Applies to|Train portion):\s*([^\n]+)/i)||[])[1]||'Whole Train').split(',').map(x=>x.trim()));document.querySelectorAll('input[name="editPassengerTrainSet"]').forEach(cb=>cb.checked=oldPortions.includes(cb.value));$('editPassengerStanding').checked=entry.fullStanding===true;const note=txt.match(/^Notes(?:\s*\([^\n]*?\))?:\s*([\s\S]*?)(?=\n[A-Z][^\n]*:|$)/im);$('editPassengerNotes').value=note?.[1]?.trim()||'';}$('editRelatedTrain').multiple=false;$('editRelatedTrain').size=1;$('editRelatedTrain').required=passenger;$('editRelatedTrain').innerHTML='<option value="">Select a train…</option>'+state.trains.map((t,n)=>`<option value="${n}">${esc(t.headcode||'No headcode')}</option>`).join('');const linked=linkedHeadcodes(entry);[...$('editRelatedTrain').options].forEach(o=>{const tr=state.trains[Number(o.value)];o.selected=linked.includes(String(tr?.headcode||'').toUpperCase())});$('editEntryDialog').showModal();(passenger?$('editPassengerFirst'):$('editEntryText')).focus()}
function closeEditEntry(){$('editEntryDialog').close();editingEntryIndex=null;editingIncidentUpdateIndex=null;editingIncidentUpdateParentIndex=null;$('incidentUpdateEditHint')?.classList.add('hidden')}
$('editEntryCancel').addEventListener('click',()=>{closeEditEntry();if(archiveEditingRecord)cancelArchiveEdit()});$('editEntryClose').addEventListener('click',()=>{closeEditEntry();if(archiveEditingRecord)cancelArchiveEdit()});
$('editEntryForm').addEventListener('submit',e=>{e.preventDefault();if(editingEntryIndex===null)return;const entry=state.entries[editingEntryIndex],newText=$('editEntryText').value.trim();if(editingIncidentUpdateIndex!==null){if(!newText){status('Incident update cannot be blank.');$('editEntryText').focus();return}const update=entry?.updates?.[editingIncidentUpdateIndex];if(!update){status('This incident update could not be found.');return}update.text=newText;update.editedAt=stamp();entry.editedAt=stamp();const parentIndex=editingIncidentUpdateParentIndex;if(archiveEditingRecord){closeEditEntry();finishArchiveEdit('Incident update amended successfully.');return}persist(true);closeEditEntry();render();const card=$('entries').querySelectorAll('.entry')[parentIndex];if(card){card.classList.add('entry-just-edited');card.scrollIntoView({behavior:'smooth',block:'center'})}status('Incident update amended. The original incident and other updates remain unchanged.');return}if(!newText){status('Entry details cannot be blank.');return}if(entry.type==='Passenger Counts'){if(!$('editRelatedTrain').value){$('editRelatedTrain').focus();status('Select the related train for these passenger counts.');return}const first=$('editPassengerFirst').value,standard=$('editPassengerStandard').value,location=$('editPassengerLocation').value.trim(),portions=[...document.querySelectorAll('input[name="editPassengerTrainSet"]:checked')].map(x=>x.value),formation=portions.length?portions:['Whole Train'],notes=$('editPassengerNotes').value.trim();if(!/^\d+$/.test(first)||!/^\d+$/.test(standard)||Number(first)<0||Number(standard)<0){status('Enter valid whole-number passenger counts.');return}if(!location){status('Enter the station or location for this count.');$('editPassengerLocation').focus();return}const oldText=String(entry.text||''),oldNote=oldText.match(/Notes(\s*\([^\n]*?\))?:/i),noteLabel=oldNote?`Notes${oldNote[1]}`:`Notes (${fmt(entry.timestamp)}${linkedHeadcode(entry)?' · '+linkedHeadcode(entry):''})`;entry.text=`First Class: ${first} · Standard Class: ${standard} · Location: ${location} · Train portion: ${formation.join(', ')}\n`+(notes?`${noteLabel}: ${notes}\n`:'');entry.trainSets=formation;entry.fullStanding=$('editPassengerStanding').checked;}else{if(!newText){status('Entry details cannot be blank.');return}entry.text=newText;}if(entry.type==='Incident'){entry.incidentName=$('editIncidentName').value.trim();entry.incidentLocation=$('editIncidentLocation').value.trim();}entry.editedAt=stamp();const selected=[...$('editRelatedTrain').selectedOptions].map(o=>state.trains[Number(o.value)]).filter(Boolean),train=selected[0]||null;entry.relatedTrainLabel=selected.map(trainReference).join(' | ');entry.relatedTrainHeadcode=train?.headcode||'';entry.relatedTrainId=train?.id||'';entry.relatedTrainIds=selected.map(x=>x.id).filter(Boolean);entry.relatedTrainHeadcodes=selected.map(x=>String(x.headcode||'').toUpperCase()).filter(Boolean);const editedIndex=editingEntryIndex;if(archiveEditingRecord){closeEditEntry();finishArchiveEdit('Archived entry updated successfully.');return}persist(true);closeEditEntry();render();const occurrenceSection=$('entries').closest('details');if(occurrenceSection)occurrenceSection.open=true;const updatedCard=$('entries').querySelectorAll('.entry')[editedIndex];if(updatedCard){updatedCard.classList.add('entry-just-edited');updatedCard.scrollIntoView({behavior:'smooth',block:'center'})}status('Changes saved and displayed in Operational Log / Occurrences.')});
let entryMenuIndex=null;
let incidentReportEntryIndex=null, generatedIncidentReportEntryId='';
const incidentReportFieldDefs=[
 {key:'date',label:'Incident date',hint:'DD/MM/YYYY',section:'Incident and service details'},
 {key:'time',label:'Approximate time',hint:'HH:MM'},
 {key:'incidentLogNumber',label:'Incident log / reference number',hint:'Log / incident / crime reference number',section:'Service and duty'},
 {key:'activity',label:'Activity being carried out',hint:'Select activity: Assist, Passing or Working',section:'Service and duty'},
 {key:'originDestination',label:'Service origin and destination',hint:'XX:XX origin to destination',section:'Service and duty'},
 {key:'startEndLocation',label:'Where you worked the train from and to',hint:'Start location to end location'},
 {key:'workingAlongside',label:'Colleagues working alongside you',hint:'Name(s), depot and grade'},
 {key:'otherInvolved',label:'Other people involved',hint:'Rail staff / passengers / other persons and relevant details, or N/A'},
 {key:'carriages',label:'Number of carriages',hint:'e.g. 4 / 5 / 8 / 9 / 10'},
 {key:'setFormation',label:'Train formation',hint:'Single set / Double set'},
 {key:'unitNumbers',label:'Unit number(s)',hint:'Automatically taken from Trains Worked'},
 {key:'tmLocation',label:'Your location at the time',hint:'Where you were located on the train / at the scene'},
 {key:'incidentTrainLocation',label:'Train location at the time of incident',hint:'Station / between stations / in service'},
 {key:'platform',label:'Platform number',hint:'Platform number or N/A'},
 {key:'journeyDirection',label:'Train travelling from and to',hint:'From / to locations'},
 {key:'whatHappened',label:'What happened? – account of events',hint:'Give a clear chronological account'},
 {key:'personsDescription',label:'People involved – descriptions (if applicable)',hint:'Number of people, name, age, sex, colour, height, build, hair colour, complexion, clothing. Enter N/A if not applicable',section:'People and evidence'},
 {key:'witnesses',label:'Witnesses',hint:'Names and details, or N/A'},
 {key:'bwv',label:'Was Body Worn Video used / activated?',hint:'Yes / No and relevant details',section:'Evidence and service impact'},
 {key:'bwvCamera',label:'BWV camera serial number',hint:'Camera number / serial, or N/A'},
 {key:'serviceImpact',label:'Service impact',hint:'Any delay, customer rescue pack, termination, diversion, stopping / not-to-stop order'},
 {key:'closingRemarks',label:'Closing remarks and what happened afterwards',hint:'Actions taken and outcome'},
 {key:'policeAttendance',label:'BTP / local police attendance',hint:'Name, rank, station, force and incident / crime number, or N/A',section:'Attendance and follow-up'},
 {key:'otherServices',label:'Other emergency services / Network Rail attendance',hint:'Who attended and what they did, or N/A'}
];
function dailyLogBwvCameraNumber(){const equipment=[...(state.entries||[])].reverse().find(e=>e&&e.type==='Shift equipment'&&/BWV\s*Cam\s*number\s*:/i.test(String(e.text||'')));if(!equipment)return '';const match=String(equipment.text||'').match(/BWV\s*Cam\s*number\s*:\s*([^\r\n]+)/i);return match?match[1].trim():'';}
function incidentActivityLabel(value){const v=String(value||'').replace(/^\W+/, '').trim().toUpperCase();if(/^(PASS|PASSING)\b/.test(v))return 'Passing';if(/^(ASST|ACC|ASSIST)\b/.test(v))return 'Assist';if(/^WORK(ING)?\b/.test(v))return 'Working';return '';}
function incidentReportAuto(entry){const train=state.trains.find(t=>(entry.relatedTrainId&&t.id===entry.relatedTrainId)||(linkedHeadcode(entry)&&String(t.headcode||'').toUpperCase()===linkedHeadcode(entry)))||null;const ts=new Date(entry.timestamp);const time=Number.isNaN(ts.getTime())?'':ts.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});const incidentDate=Number.isNaN(ts.getTime())?dateDMY($('shiftDate').value):ts.toLocaleDateString('en-GB');const updates=(entry.updates||[]).map(u=>`Update (${fmt(u.timestamp)}): ${u.text}`).join('\n\n');const saved=entry.reportDetails||{};const units=train?[train.unit,train.unit2].filter(Boolean):[];const setFormation=units.length>1?'Double set':units.length===1?'Single set':'';return {...{date:incidentDate,time,incidentLogNumber:entry.logNumber||'',activity:incidentActivityLabel(train?.from),originDestination:train?.workFromCrs&&train?.workToCrs?`${stationLabelFromCrs(train.workFromCrs)} to ${stationLabelFromCrs(train.workToCrs)}`:'',startEndLocation:train?.workFromCrs&&train?.workToCrs?`${stationLabelFromCrs(train.workFromCrs)} to ${stationLabelFromCrs(train.workToCrs)}`:'',headcode:linkedHeadcode(entry),turnNumber:$('shiftJobNumber').value.trim(),workingAlongside:'',otherInvolved:'',carriages:'',setFormation,unitNumbers:units.join(' + '),tmLocation:'',incidentTrainLocation:entry.incidentLocation||'',platform:'',journeyDirection:'',whatHappened:[String(entry.text||'').trim(),updates].filter(Boolean).join('\n\n'),personsDescription:'',witnesses:'',bwv:'',bwvCamera:dailyLogBwvCameraNumber(),serviceImpact:'',closingRemarks:'',policeAttendance:'',otherServices:''},...saved,incidentLogNumber:String(saved.incidentLogNumber||entry.logNumber||''),activity:incidentActivityLabel(saved.activity||train?.from),setFormation:String(saved.setFormation||saved.trainType||setFormation),unitNumbers:String(saved.unitNumbers||saved.formation||units.join(' + ')),bwvCamera:String(saved.bwvCamera||'').trim()||dailyLogBwvCameraNumber()};}
function openIncidentReport(entryIndex){const entry=state.entries[entryIndex];if(!entry||entry.type!=='Incident')return;incidentReportEntryIndex=entryIndex;const values=incidentReportAuto(entry);let html='',section='';incidentReportFieldDefs.forEach(f=>{if(f.section&&f.section!==section){section=f.section;html+=`<h3 class="incident-report-section">${esc(section)}</h3>`}const value=values[f.key]||'';const missing=!value;const label=`<span class="${missing?'missing-report-label':''}">${esc(f.label)}</span>`;const multiline=['whatHappened','personsDescription','witnesses','serviceImpact','closingRemarks','policeAttendance','otherServices','workingAlongside','otherInvolved'].includes(f.key);const control=f.key==='activity'?`<select name="activity"><option value="">Select activity…</option>${[['Assist','Assist (ACC or ASST)'],['Passing','Passing (PASS)'],['Working','Working']].map(([v,labelText])=>`<option value="${v}" ${value===v?'selected':''}>${labelText}</option>`).join('')}</select>`:multiline?`<textarea name="${f.key}" rows="${f.key==='whatHappened'?5:3}" placeholder="${esc(f.hint)}">${esc(value)}</textarea>`:`<input name="${f.key}" value="${esc(value)}" placeholder="${esc(f.hint)}">`;html+=`<label class="incident-report-field">${label}${control}</label>`});$('incidentReportFields').innerHTML=html;$('incidentReportDetailsDialog').showModal();}
function buildIncidentReport(entry,values){const get=k=>String(values[k]||'').trim();const lines=[];if(entry.incidentRef)lines.push(`Incident reference: ${entry.incidentRef}`);const intro=[get('date')&&`On ${get('date')}`,get('time')&&`at approximately ${get('time')}`,get('activity')&&`I was ${get('activity')==='Assist'?'assisting':get('activity')==='Passing'?'passing': 'working'}`,get('incidentLogNumber')&&`incident log / reference number ${get('incidentLogNumber')}`,get('originDestination')&&`the ${get('originDestination')}`,get('headcode')&&`with Headcode ${get('headcode')}`,get('turnNumber')&&`as part of Train Manager Turn ${get('turnNumber')}`].filter(Boolean).join(' ');if(intro)lines.push(intro+'.');const add=(heading,parts)=>{const vals=parts.filter(Boolean);if(vals.length)lines.push('',heading,...vals)};add('SERVICE AND DUTY',[get('startEndLocation')&&`I worked this train from ${get('startEndLocation')}.`,get('workingAlongside')&&`I was working alongside ${get('workingAlongside')}.`,get('otherInvolved')&&`Also involved was ${get('otherInvolved')}.`,get('carriages')&&`The train was formed of ${get('carriages')} carriages.`,get('setFormation')&&`This was a ${get('setFormation')}.`,get('unitNumbers')&&`Unit number(s): ${get('unitNumbers')}.`,get('tmLocation')&&`I was located at ${get('tmLocation')}.`,get('incidentTrainLocation')&&`At the time of the incident the train was at ${get('incidentTrainLocation')}.`,get('platform')&&`Platform ${get('platform')}.`,get('journeyDirection')&&`Travelling from ${get('journeyDirection')}.`]);add('WHAT HAPPENED?',[get('whatHappened')]);add('WHO WAS INVOLVED?',[get('personsDescription')]);add('WITNESSES',[get('witnesses')]);add('BODY WORN VIDEO',[get('bwv'),get('bwvCamera')&&`BWV camera serial number: ${get('bwvCamera')}`]);add('SERVICE IMPACT',[get('serviceImpact')]);add('CLOSING REMARKS / WHAT HAPPENED AFTER THE INCIDENT?',[get('closingRemarks')]);add('BTP / LOCAL POLICE ATTENDANCE',[get('policeAttendance')]);add('OTHER EMERGENCY SERVICES / NETWORK RAIL',[get('otherServices')]);return lines.join('\n');}
$('incidentReportDetailsForm').addEventListener('submit',e=>{e.preventDefault();if(incidentReportEntryIndex===null)return;const entry=state.entries[incidentReportEntryIndex],form=e.currentTarget,values={};incidentReportFieldDefs.forEach(f=>{values[f.key]=form.elements.namedItem(f.key)?.value?.trim()||''});entry.reportDetails=values;entry.editedAt=entry.editedAt||stamp();persist(true);const report=buildIncidentReport(entry,values);generatedIncidentReportEntryId=entry.id||entry.incidentRef||'';$('incidentReportDetailsDialog').close();$('incidentReportPreview').value=report;$('incidentReportPreviewDialog').showModal();});
$('incidentReportDetailsClose').addEventListener('click',()=>$('incidentReportDetailsDialog').close());$('incidentReportDetailsCancel').addEventListener('click',()=>$('incidentReportDetailsDialog').close());$('incidentReportPreviewClose').addEventListener('click',()=>$('incidentReportPreviewDialog').close());$('incidentReportPreviewCancel').addEventListener('click',()=>$('incidentReportPreviewDialog').close());
$('incidentReportSaveDaily').addEventListener('click',()=>{if(incidentReportEntryIndex===null)return;const source=state.entries[incidentReportEntryIndex];if(!source||source.type!=='Incident')return;const report=$('incidentReportPreview').value.trim();if(!report){status('There is no incident report to save.');return}let saved=state.entries.find(e=>e.type==='Incident Report'&&e.sourceIncidentId===(source.id||source.incidentRef||''));if(saved){saved.text=report;saved.editedAt=stamp();saved.relatedTrainId=source.relatedTrainId||'';saved.relatedTrainHeadcode=linkedHeadcode(source)||'';}else{saved={id:'incident-report-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),type:'Incident Report',timestamp:stamp(),text:report,sourceIncidentId:source.id||source.incidentRef||'',relatedTrainId:source.relatedTrainId||'',relatedTrainHeadcode:linkedHeadcode(source)||'',incidentRef:source.incidentRef||''};state.entries.push(saved)}persist(true);render();$('incidentReportPreviewDialog').close();const log=$('entries').closest('details');if(log)log.open=true;status(saved.editedAt?'Incident report updated in the daily log.':'Incident report saved to the daily log.');});
$('incidentReportCopy').addEventListener('click',async()=>{const text=$('incidentReportPreview').value;try{await navigator.clipboard.writeText(text);status('Incident report copied.')}catch{const box=$('incidentReportPreview');box.select();document.execCommand('copy');status('Incident report copied.')}});
$('incidentReportPrint').addEventListener('click',()=>{const w=window.open('','_blank');if(!w){status('Allow pop-ups to print the incident report.');return}const raw=$('incidentReportPreview').value;const headings=/^(SERVICE AND DUTY|WHAT HAPPENED\?|WHO WAS INVOLVED\?|WITNESSES|BODY WORN VIDEO|SERVICE IMPACT|CLOSING REMARKS \/ WHAT HAPPENED AFTER THE INCIDENT\?|BTP \/ LOCAL POLICE ATTENDANCE|OTHER EMERGENCY SERVICES \/ NETWORK RAIL)$/;const html=raw.split('\n').map(line=>{const clean=line.trim();if(!clean)return '<div class="spacer"></div>';if(headings.test(clean))return `<h2>${esc(clean)}</h2>`;const m=clean.match(/^([^:]{1,64}):\s*(.*)$/);return m?`<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>`:`<p>${esc(clean)}</p>`}).join('');w.document.write(`<!doctype html><html><head><title>Incident report</title><meta charset="utf-8"><style>body{font:12pt Arial,sans-serif;line-height:1.45;color:#111;margin:22mm}h1{font-size:17pt;color:#061B50}h2{font-size:12pt;margin:16px 0 5px;font-weight:700}p{margin:3px 0;white-space:pre-wrap}.spacer{height:5px}@page{size:A4;margin:18mm}</style></head><body><h1>Staff Shift App – Incident Report</h1>${html}</body></html>`);w.document.close();w.focus();w.print();});
function shareIncidentToCustomerService(entry){
 if(!entry||entry.type!=='Incident')return;
 const key='feedbackIncidentLog.v1';
 try{
  let diary=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(diary))diary=[];
  const sourceId=String(entry.id||entry.incidentRef||'');
  const existing=diary.find(x=>x.sourceOperationalLogId===sourceId);
  if(existing){status('This incident has already been shared to the Customer Service Issues / Diary.');return;}
  const d=new Date(entry.timestamp||Date.now());
  const incidentDate=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const refDay=`${String(d.getDate()).padStart(2,'0')}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getFullYear()).slice(-2)}`;
  const used=diary.filter(x=>String(x.incidentDate||'')===incidentDate&&new RegExp('^'+refDay+'-([0-9]{3})-XCCS$').test(String(x.reference||''))).map(x=>Number(String(x.reference).split('-')[1]));
  let seq=1;while(used.includes(seq))seq++;
  const headcode=linkedHeadcode(entry)||'';
  const updates=Array.isArray(entry.updates)?entry.updates.map(u=>`${fmt(u.timestamp)}\n${u.text||''}`).join('\n\n'):'';
  const report=entry.reportDetails?buildIncidentReport(entry,entry.reportDetails):'';
  const imported={
   id:'operational-incident-'+sourceId,sourceOperationalLogId:sourceId,sourceIncidentRef:entry.incidentRef||'',
   reference:`${refDay}-${String(seq).padStart(3,'0')}-XCCS`,incidentDate,headcode,
   nature:'Other',natureOther:'Operational incident shared from the main daily log',
   shortTitle:incidentTitle(entry),context:entry.incidentLocation||'',when:'',who:'',what:String(entry.text||''),where:entry.incidentLocation||'',why:'',
   summary:report,followup:updates,raised:'no',replied:'no',reviewed:false,
   createdAt:new Date().toISOString(),sharedFromOperationalLog:true
  };
  diary.push(imported);localStorage.setItem(key,JSON.stringify(diary));
  // Mark the source entry so it cannot be accidentally shared twice.
  entry.customerServiceDiaryId=imported.id;entry.customerServiceReference=imported.reference;
  if(!persist(true)){diary=diary.filter(x=>x.id!==imported.id);localStorage.setItem(key,JSON.stringify(diary));delete entry.customerServiceDiaryId;delete entry.customerServiceReference;status('Could not save the sharing link to the main log. The Customer Service copy was rolled back.');return;}
  status(`Incident shared to Customer Service Issues / Diary · ${imported.reference}`);
 }catch(err){console.warn('Customer Service incident share failed',err);status('Could not share this incident. Check that the Customer Service diary is available on this device.');}
}

$('entries').addEventListener('click',async e=>{const updateEdit=e.target.closest('[data-edit-incident-update]');if(updateEdit){e.preventDefault();e.stopPropagation();openEditIncidentUpdate(Number(updateEdit.dataset.editIncidentUpdate),Number(updateEdit.dataset.updateIndex));return}const editPassengerGroup=e.target.closest('[data-passenger-edit-group]');if(editPassengerGroup){e.preventDefault();e.stopPropagation();passengerGroupEditingHeadcode=editPassengerGroup.dataset.passengerEditGroup;render();return}const cancelPassengerGroup=e.target.closest('[data-passenger-cancel-group]');if(cancelPassengerGroup){e.preventDefault();e.stopPropagation();passengerGroupEditingHeadcode=null;render();return}const savePassengerGroup=e.target.closest('[data-passenger-save-group]');if(savePassengerGroup){e.preventDefault();e.stopPropagation();const hc=savePassengerGroup.dataset.passengerSaveGroup,group=groupedEntries(state.entries).find(g=>g.kind==='passengerGroup'&&g.headcode===hc);if(!group)return;for(const row of passengerGroupRows(group)){const stationField=$('entries').querySelector(`[data-passenger-row="${row.index}"]`),firstField=$('entries').querySelector(`[data-passenger-first="${row.index}"]`),standardField=$('entries').querySelector(`[data-passenger-standard="${row.index}"]`);const first=Number(firstField?.value),standard=Number(standardField?.value),station=String(stationField?.value||'').trim();if(!station||!Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(standard)||standard<0){status('Enter a station and valid whole-number passenger counts for every row.');return}}for(const row of passengerGroupRows(group)){const entry=row.entry,station=String($('entries').querySelector(`[data-passenger-row="${row.index}"]`).value).trim(),first=Number($('entries').querySelector(`[data-passenger-first="${row.index}"]`).value),standard=Number($('entries').querySelector(`[data-passenger-standard="${row.index}"]`).value);entry.passengerCounts={...(entry.passengerCounts||{}),station,first,standard,trainPortion:row.formation};entry.text=String(entry.text||'').replace(/^First Class:[^\n]*(?:\n|$)/,`First Class: ${first} · Standard Class: ${standard} · Location: ${station} · Train portion: ${row.formation}\n`);entry.editedAt=stamp()}passengerGroupEditingHeadcode=null;if(!persist()){status('Could not save the passenger table changes.');return}render();status('Passenger count table updated. Notes and full-and-standing notifications have been retained.');return}const stationToggle=e.target.closest('[data-passenger-station-toggle]');if(stationToggle){e.preventDefault();e.stopPropagation();const i=Number(stationToggle.dataset.passengerStationToggle),entry=state.entries[i];if(!entry||entry.type!=='Passenger Counts')return;entry.stationChecked=entry.stationChecked!==true;entry.editedAt=stamp();persist();render();return}const copyPassenger=e.target.closest('[data-copy-passenger-table]');if(copyPassenger){e.preventDefault();e.stopPropagation();const hc=copyPassenger.dataset.copyPassengerTable,group=groupedEntries(state.entries).find(g=>g.kind==='passengerGroup'&&g.headcode===hc);if(group)await copyPassengerGroupTable(group);return}const savePassenger=e.target.closest('[data-save-passenger-table]');if(savePassenger){e.preventDefault();e.stopPropagation();const hc=savePassenger.dataset.savePassengerTable,group=groupedEntries(state.entries).find(g=>g.kind==='passengerGroup'&&g.headcode===hc);if(group){try{await savePassengerGroupAsJpeg(group)}catch(err){console.warn('Passenger JPEG export failed',err);status('Could not export passenger counts as a JPEG.')}}return}const emailPassengerDay=e.target.closest('[data-email-passenger-day]');if(emailPassengerDay){e.preventDefault();e.stopPropagation();emailAllPassengerCountsForDay();return}const deleteOne=e.target.closest('[data-delete-passenger]');if(deleteOne){e.preventDefault();e.stopPropagation();const i=Number(deleteOne.dataset.deletePassenger),entry=state.entries[i];if(!entry||entry.type!=='Passenger Counts')return;if(!await customConfirm({title:'Delete passenger count?',message:'Delete this passenger count entry? This cannot be undone.',accept:'Delete'}))return;state.entries.splice(i,1);persist();render();status('Passenger count entry deleted.');return}const deleteTrain=e.target.closest('[data-delete-passenger-train]');if(deleteTrain){e.preventDefault();e.stopPropagation();const hc=deleteTrain.dataset.deletePassengerTrain,items=groupedEntries(state.entries).find(g=>g.kind==='passengerGroup'&&g.headcode===hc)?.items||[];if(!items.length)return;if(!await customConfirm({title:'Delete all passenger counts for this train?',message:`Delete all ${items.length} passenger count entries for ${hc==='NO-HEADC0DE'?'the unassigned train':hc}? This cannot be undone.`,accept:'Delete all'}))return;const ids=new Set(items.map(x=>x.entry.id));state.entries=state.entries.filter((entry,index)=>!items.some(x=>x.index===index));persist();render();status(`Deleted ${items.length} passenger count entries for ${hc}.`);return}const editPassenger=e.target.closest('[data-edit-passenger]');if(editPassenger){e.preventDefault();e.stopPropagation();openEditEntry(Number(editPassenger.dataset.editPassenger));return}const defectUnitMenu=e.target.closest('[data-defect-unit-menu]');if(defectUnitMenu){e.preventDefault();e.stopPropagation();defectGroupMenuUnit=defectUnitMenu.dataset.defectUnitMenu;entryMenuIndex=null;$('entryActionsDialog').querySelectorAll('[data-entry-action]').forEach(button=>button.classList.toggle('hidden',button.dataset.entryAction!=='email-unit-defects'));$('emailAllUnitDefectsAction').classList.remove('hidden');$('entryActionsDialog').showModal();return}const menu=e.target.closest('[data-entry-menu]');if(menu){defectGroupMenuUnit=null;$('entryActionsDialog').querySelectorAll('[data-entry-action]').forEach(button=>button.classList.remove('hidden'));$('emailAllUnitDefectsAction').classList.add('hidden');entryMenuIndex=Number(menu.dataset.entryMenu);$('updateIncidentAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Incident');$('addIncidentLogNumberAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Incident');$('generateIncidentReportAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Incident');$('generateLateBookOffEmailAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Late book off');$('generateDelayNotificationEmailAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Delay');$('createCrowdingEmailAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Full and standing');$('emailLostPropertyAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Lost Property');$('shareIncidentCustomerServiceAction').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Incident');$('assistStatusMenuGroup').classList.toggle('hidden',state.entries[entryMenuIndex]?.type!=='Assist');$('pinDailyLogEntryAction').textContent=state.entries[entryMenuIndex]?.pinned===true?'📌 Unpin from top of daily log':'📌 Pin to top of daily log';$('entryActionsDialog').showModal();return}});
let incidentLogNumberIndex=null;function openIncidentLogNumber(index){incidentLogNumberIndex=index;$('incidentLogNumberValue').value=state.entries[index]?.logNumber||'';$('incidentLogNumberDialog').showModal();$('incidentLogNumberValue').focus()}function closeIncidentLogNumber(){if($('incidentLogNumberDialog').open)$('incidentLogNumberDialog').close();incidentLogNumberIndex=null}$('incidentLogNumberCancel').addEventListener('click',closeIncidentLogNumber);$('incidentLogNumberClose').addEventListener('click',closeIncidentLogNumber);$('incidentLogNumberForm').addEventListener('submit',e=>{e.preventDefault();if(incidentLogNumberIndex===null)return;const value=$('incidentLogNumberValue').value.trim();if(!value){$('incidentLogNumberValue').focus();return}const entry=state.entries[incidentLogNumberIndex];if(!entry||entry.type!=='Incident')return;entry.logNumber=value;entry.editedAt=stamp();persist();render();closeIncidentLogNumber();status('Reference number added to the incident log.');});
$('entryActionsDialog').addEventListener('click',async e=>{const action=e.target.closest('[data-entry-action]');if(!action)return;const i=entryMenuIndex,entry=state.entries[i];$('entryActionsDialog').close();const choice=action.dataset.entryAction;if(choice==='email-unit-defects'){const unit=defectGroupMenuUnit;defectGroupMenuUnit=null;$('emailAllUnitDefectsAction').classList.add('hidden');if(unit)emailAllDefectsForUnit(unit);return}if(!entry)return;if(choice==='assist-status'){const statusValue=action.dataset.assistStatus;if(entry?.type==='Assist'&&['boarded','alighted','not-seen','unknown','cancelled'].includes(statusValue)){entry.assistStatus=statusValue;entry.editedAt=stamp();persist();render();status(`Assistance status updated: ${action.textContent.trim()}`);}entryMenuIndex=null;return}entryMenuIndex=null;if(choice==='update-incident'){openIncidentUpdate(entry);return}if(choice==='incident-log-number'){openIncidentLogNumber(i);return}if(choice==='incident-report'){openIncidentReport(i);return}if(choice==='late-bookoff-email'){openLateBookOffEmail(entry);return}if(choice==='delay-notification-email'){generateDelayNotificationEmail(entry);return}if(choice==='crowding-email'){createCrowdingEmail(entry);return}if(choice==='email-lost-property'){emailLostProperty(entry);return}if(choice==='share-customer-service'){shareIncidentToCustomerService(entry);return}if(choice==='save-image'){try{await saveEntryAsJpeg(entry)}catch(err){console.warn('JPEG export failed',err);status('Could not export this entry as a JPEG.')}return}if(choice==='pin'){if(!entry)return;entry.pinned=entry.pinned!==true;entry.editedAt=stamp();persist();render();status(entry.pinned?'Entry pinned to the top of the daily log.':'Entry unpinned.');return}if(choice==='edit'){openEditEntry(i);return}if(choice==='copy'){await copyEntryToClipboard(entry);return}if(choice==='delete'){const label=entry.type==='Incident'?'this incident':`this ${entry.type||'log'} entry`;if(!await customConfirm({title:'Delete log entry?',message:`Delete ${label} from the operational log?\n\nThis action cannot be undone.`,accept:'Delete'}))return;state.entries.splice(i,1);render();persist();status('Log entry deleted.')}});
$('entryActionsClose').addEventListener('click',()=>{$('entryActionsDialog').close();entryMenuIndex=null;defectGroupMenuUnit=null;$('emailAllUnitDefectsAction').classList.add('hidden')});
document.addEventListener('click',async e=>{const bubble=e.target.closest('[data-worked-train-bubble]'),heading=e.target.closest('[data-worked-train-detail]');if(!bubble&&!heading)return;const index=Number(bubble?bubble.dataset.workedTrainBubble:heading.dataset.workedTrainDetail),train=state.trains[index];if(!train)return;const section=$('trainsSection');if(section)section.open=true;const trigger=bubble||heading;trigger.disabled=true;trigger.classList.add('worked-train-loading');try{if(typeof window.openWorkedTrainDetails==='function')await window.openWorkedTrainDetails(train.headcode,$('shiftDate')?.value||'',train);else status(`Full train information is unavailable for ${train.headcode}.`)}catch(err){console.warn('Worked train detail lookup failed',err);status(`Unable to load full information for ${train.headcode}. Check your connection and try again.`)}finally{trigger.disabled=false;trigger.classList.remove('worked-train-loading')}});

$('trains').addEventListener('click',async e=>{const refreshLive=e.target.closest('[data-refresh-trainiac]');if(refreshLive){refreshTrainiacFor(Number(refreshLive.dataset.refreshTrainiac));return}const edit=e.target.closest('[data-edit-train]');if(edit){const i=Number(edit.dataset.editTrain),t=state.trains[i];if(!t)return;editingTrainIndex=i;$('trainForm').reset();$('trainFrom').value=t.from||'🚆 Working';updateUnitFields();$('trainCode').value=['REFRESH','ROUTES','OTHER'].includes(String($('shiftJobNumber').value||'').trim().toUpperCase())?'N/A':(t.headcode||'');$('unitNumber').value=['REFRESH','ROUTES','OTHER'].includes(String($('shiftJobNumber').value||'').trim().toUpperCase())?'':(t.unit||'');$('unitNumber2').value=t.unit2||'';$('trainRouteFrom').value=t.routeFrom||'';$('trainRouteTo').value=t.routeTo||'';$('trainWorkedFromCrs').value=t.workFromCrs||'';$('trainWorkedToCrs').value=t.workToCrs||'';$('trainDialog').querySelector('.dialoghead h2').textContent='✏️ Edit train';$('trainSubmit').textContent='Save changes';$('trainDialog').showModal();return}const del=e.target.closest('[data-train]');if(del){const i=Number(del.dataset.train),train=state.trains[i];if(!train)return;if(!await customConfirm({title:'Remove train?',message:`Remove ${train.headcode||'this train'} from the shift?`,accept:'Remove'}))return;state.trains.splice(i,1);render();persist();status('Train removed.')}});
function delayMinutesValue(e){if(e?.type!=='Delay')return null;const stored=e.delayMinutes;const match=String(e.text||'').match(/(?:^|\n)\s*Delay:\s*(\d+(?:\.\d+)?)\s*minutes?/i);const value=stored!==undefined&&stored!==null&&stored!==''?Number(stored):(match?Number(match[1]):NaN);return Number.isFinite(value)?value:null}
function isDelayOverTen(e){return delayMinutesValue(e)>10}
function entryLabel(e){return e.type==='Incident'?`🚨 ${incidentTitle(e)}${e.incidentRef?' · '+e.incidentRef:''}`:e.type==='Add shift pay'?'💷 Shift payment totals':({'Lost Property':'🧳 Lost Property','Defect':'🔧 Defect','Passenger Counts':'🔢 Passenger Counts','Ticket acceptance':'🎟️ Ticket acceptance','Control Message':'📟 Control Message','Delay':'⏱️ Delay','Train Diversion':'🚧 Train Diversion','Full and standing':'🛑 Full and standing','Assist':'🦮♿ Assist','Reminder':'ℹ️ Reminder','General Note':'📝 General Note','Late book off':'⌚️ Late book off','Special stop order / not to call':'🚦 Special stop order / not to call','Crew / Staffing Issue':'🪪 Crew / Staffing Issue','Customer service issue':'📣 Customer service issue','Photo':`📸 ${e.photoTitle||'Photo attachment'}`,'Voice note':`🎤 ${e.voiceTitle||'Voice note'}`,'Paperwork Complete (payment)':'📄 Paperwork Complete (payment)'}[e.type]||e.type)}
function commissionShiftTotals(entries){
 const rows=(entries||[]).filter(e=>e.type==='Ticket commission');let scans=0,sales=0,commission=0;
 rows.forEach(e=>{
  const t=String(e.text||'');const data=e.commission&&typeof e.commission==='object'?e.commission:{};
  const match=(patterns)=>{for(const pattern of patterns){const m=t.match(pattern);if(m)return Number(String(m[1]).replace(/,/g,''));}return null};
  const parsedScans=match([/(?:Ticket\s+)?scans?\s*:?\s*([\d,]+)/i,/(?:Shift\s+)?scans?\s*:?\s*([\d,]+)/i]);
  const parsedSales=match([/Ticket\s+sales\s*:?\s*£?\s*([\d,]+(?:\.\d{1,2})?)/i,/Sales\s*:?\s*£?\s*([\d,]+(?:\.\d{1,2})?)/i]);
  const parsedTotal=match([/(?:TOTAL\s+COMMISSION|Commission\s+for\s+shift)\s*:?\s*£?\s*([\d,]+(?:\.\d{1,2})?)/i]);
  const nScans=Number(data.scans??data.shiftScans??data.ticketScans??e.scans??parsedScans??0);
  const nSales=Number(data.sales??data.ticketSales??e.sales??parsedSales??0);
  const storedTotal=data.total??data.totalCommission??data.commission??e.totalCommission;
  let nCommission=Number(storedTotal);
  if(!Number.isFinite(nCommission)||storedTotal===undefined||storedTotal===null){
   const scanPart=Number(data.scanCommission??match([/Scan\s+commission\s*:?\s*£?\s*([\d,]+(?:\.\d{1,2})?)/i]));
   const salesPart=Number(data.salesCommission??match([/Sales\s+commission\s*:?\s*£?\s*([\d,]+(?:\.\d{1,2})?)/i]));
   if(Number.isFinite(scanPart)||Number.isFinite(salesPart))nCommission=(Number.isFinite(scanPart)?scanPart:0)+(Number.isFinite(salesPart)?salesPart:0);
   else if(parsedTotal!==null)nCommission=parsedTotal;
   else {const per=Number(data.perScan??data.commissionPerScan),pct=Number(data.salesPercent??data.salesCommissionRate);nCommission=(Number.isFinite(per)?nScans*per:0)+(Number.isFinite(pct)?nSales*pct/100:0)}
  }
  scans+=Number.isFinite(nScans)?nScans:0;sales+=Number.isFinite(nSales)?nSales:0;commission+=Number.isFinite(nCommission)?nCommission:0;
 });
 return {hasEntries:rows.length>0,scans,sales,commission};
}
function commissionReportLines(entries){const c=commissionShiftTotals(entries);return c.hasEntries?[ 'COMMISSION REPORT','-----------------',`Shift scans: ${c.scans}`,`Ticket sales: £${c.sales.toFixed(2)}`,`Commission for shift: £${c.commission.toFixed(2)}`]:[]}
function commissionDateISO(date){return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`}
function commissionDateFromISO(value){const m=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?new Date(Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3]))):null}
function commissionAddDays(value,days){const d=commissionDateFromISO(value);if(!d)return '';d.setUTCDate(d.getUTCDate()+days);return commissionDateISO(d)}
function isCommissionPayday(value){const date=commissionDateFromISO(value),anchor=commissionDateFromISO('2026-12-18');if(!date||!anchor)return false;const days=Math.round((date-anchor)/86400000);return days%28===0}
function commissionPayPeriods(reference=nowLocal()){
 const anchor='2026-12-18',anchorDate=commissionDateFromISO(anchor),today=commissionDateFromISO(reference)||commissionDateFromISO(nowLocal());
 const dayDiff=Math.floor((today-anchorDate)/86400000);const cycles=dayDiff<0?0:Math.floor(dayDiff/28)+1;
 const paydayDate=new Date(anchorDate);paydayDate.setUTCDate(paydayDate.getUTCDate()+cycles*28);const payday=commissionDateISO(paydayDate);
 const cutoff=commissionAddDays(payday,-6),previousPayday=commissionAddDays(payday,-28),previousCutoff=commissionAddDays(previousPayday,-6);
 const currentStart=commissionAddDays(previousCutoff,1),previousPaydayBefore=commissionAddDays(previousPayday,-28),previousCutoffBefore=commissionAddDays(previousPaydayBefore,-6),previousStart=commissionAddDays(previousCutoffBefore,1);
 return {current:{start:currentStart,end:cutoff,payday},previous:{start:previousStart,end:previousCutoff,payday:previousPayday}};
}
function commissionDateLabel(value){const d=commissionDateFromISO(value);return d?d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}):value}
function commissionAllSavedEntries(){const shifts=[...state.archivedShifts];if(hasCurrentShiftData())shifts.push(currentShiftSnapshot());const seen=new Set(),out=[];shifts.forEach(record=>{const shiftDate=String(record.shift?.date||'').slice(0,10),jobNumber=String(record.shift?.jobNumber||'').trim();(record.entries||[]).filter(e=>e.type==='Ticket commission').forEach(entry=>{const key=entry.id||`${shiftDate}|${entry.timestamp||''}|${entry.text||''}`;if(seen.has(key))return;seen.add(key);out.push({entry,date:/^\d{4}-\d{2}-\d{2}$/.test(shiftDate)?shiftDate:String(entry.timestamp||'').slice(0,10),jobNumber})})});return out}
function commissionTotalsForRange(start,end){const rows=commissionAllSavedEntries().filter(row=>row.date>=start&&row.date<=end),entries=rows.map(row=>row.entry),totals=commissionShiftTotals(entries);return {...totals,entries:rows.length,shifts:new Set(rows.map(row=>row.date)).size}}
function commissionSummaryHtml(totals){return `<div class="commission-summary-grid"><div><span>Ticket scans</span><strong>${totals.scans.toLocaleString('en-GB')}</strong></div><div><span>Ticket sales</span><strong>£${totals.sales.toFixed(2)}</strong></div><div><span>Commission</span><strong class="commission-amount">£${totals.commission.toFixed(2)}</strong></div><div><span>Entries / shifts</span><strong>${totals.entries} / ${totals.shifts}</strong></div></div>${totals.hasEntries?'':'<p class="muted commission-no-records">No commission entries recorded for these dates.</p>'}`}
function renderCommissionCalculator(){const periods=commissionPayPeriods(),current=commissionTotalsForRange(periods.current.start,periods.current.end),previous=commissionTotalsForRange(periods.previous.start,periods.previous.end);$('commissionCurrentDates').textContent=`${commissionDateLabel(periods.current.start)} – ${commissionDateLabel(periods.current.end)} · Payday ${commissionDateLabel(periods.current.payday)}`;$('commissionPreviousDates').textContent=`${commissionDateLabel(periods.previous.start)} – ${commissionDateLabel(periods.previous.end)} · Payday ${commissionDateLabel(periods.previous.payday)}`;$('commissionCurrentSummary').innerHTML=commissionSummaryHtml(current);$('commissionPreviousSummary').innerHTML=commissionSummaryHtml(previous);$('commissionRangeStart').value=periods.current.start;$('commissionRangeEnd').value=periods.current.end;$('commissionRangeSummary').textContent='Choose a date range and calculate.';renderPayPeriodGrossPay(periods)}
function savedShiftRecordsForPay(){const records=[...state.archivedShifts];if(hasCurrentShiftData())records.push(currentShiftSnapshot());const seen=new Set(),out=[];records.forEach(record=>{const shift=record.shift||{},date=String(shift.date||'').slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;const key=`${date}|${shift.jobNumber||''}|${shift.bookOn||''}|${shift.bookOff||''}`;if(seen.has(key))return;seen.add(key);out.push({record,date,shift})});return out}
function sundayOvertimeForRange(start,end){const rate=Number(getPayRates().sunday||0);let hours=0;const shifts=[];savedShiftRecordsForPay().forEach(item=>{if(item.date<start||item.date>end||!item.shift.bookOn||!item.shift.bookOff)return;const d=commissionDateFromISO(item.date);if(!d||d.getUTCDay()!==0)return;const [oh,om]=item.shift.bookOn.split(':').map(Number),[fh,fm]=item.shift.bookOff.split(':').map(Number);if(![oh,om,fh,fm].every(Number.isFinite))return;let minutes=fh*60+fm-(oh*60+om);if(minutes<0)minutes+=1440;if(minutes<=0||minutes>1440)return;hours+=minutes/60;shifts.push({date:item.date,hours:minutes/60,jobNumber:item.shift.jobNumber||''})});return {hours,pay:hours*rate,rate,shifts}}
function lateBookOffPayForRange(start,end){const rates=getPayRates();let pay=0,minutes=0,count=0;savedShiftRecordsForPay().forEach(item=>{if(item.date<start||item.date>end)return;const sunday=commissionDateFromISO(item.date)?.getUTCDay()===0,rate=Number(sunday?rates.sunday:rates.weekday);(item.record.entries||[]).filter(e=>e.type==='Late book off').forEach(e=>{const mins=Number(e.lateBookOffMinutes||((String(e.text||'').match(/Delay:\s*(\d+)/i)||[])[1]||0));if(Number.isFinite(mins)&&mins>0){minutes+=mins;pay+=mins/60*rate;count++}})});return {minutes,pay,count}}
function weekMondayISO(value){const d=commissionDateFromISO(value);if(!d)return '';const day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return commissionDateISO(d)}
function shiftHoursForPay(item){const shift=item.shift||{},job=String(shift.jobNumber||'').trim();if(isARShift(job)&&Number.isFinite(Number(shift.originalShiftHours))&&Number(shift.originalShiftHours)>0&&Number(shift.originalShiftHours)<=24)return Number(shift.originalShiftHours);if(/^SPARE$/i.test(job))return spareTermHours();const on=String(shift.bookOn||''),off=String(shift.bookOff||'');if(on&&off){const [oh,om]=on.split(':').map(Number),[fh,fm]=off.split(':').map(Number);if(![oh,om,fh,fm].every(Number.isFinite))return null;let minutes=fh*60+fm-(oh*60+om);if(minutes<0)minutes+=1440;if(minutes<=0||minutes>1440)return null;return minutes/60}if(isSpareOrSafetyBrief(job))return spareTermHours();return null}
function calendarCodesForDate(date){const raw=calendarCodes[date]||[];return Array.isArray(raw)?raw:(raw?[raw]:[])}
function monthlyShiftPayForRange(start,end){const rates=getPayRates(),records=savedShiftRecordsForPay();let standardHours=0,sundayHours=0,alHours=0,alSundayHours=0,alrHours=0,alrSundayHours=0,rdwHours=0,rdwSundayHours=0,sbHours=0,sbSundayHours=0,missingAL=0,missingALR=0;const counted=[];const leaveDates=Object.entries(calendarCodes).filter(([date,raw])=>date>=start&&date<=end&&(Array.isArray(raw)?raw:(raw?[raw]:[])).some(c=>c==='AL'||c==='ALR'));const leaveDateSet=new Set(leaveDates.map(([date])=>date));leaveDates.forEach(([date,raw])=>{const codes=Array.isArray(raw)?raw:(raw?[raw]:[]),saved=leaveScheduledTimes[date];if(!saved?.bookOn||!saved?.bookOff){if(codes.includes('AL'))missingAL++;if(codes.includes('ALR'))missingALR++;return}const [oh,om]=saved.bookOn.split(':').map(Number),[fh,fm]=saved.bookOff.split(':').map(Number);let minutes=fh*60+fm-(oh*60+om);if(minutes<0)minutes+=1440;if(![oh,om,fh,fm].every(Number.isFinite)||minutes<=0||minutes>1440)return;const hours=minutes/60,isSunday=commissionDateFromISO(date)?.getUTCDay()===0;if(codes.includes('AL')){if(isSunday)alSundayHours+=hours;else alHours+=hours}else if(codes.includes('ALR')){if(isSunday)alrSundayHours+=hours;else alrHours+=hours}});Object.entries(calendarCodes).forEach(([date,raw])=>{if(date<start||date>end)return;const codes=Array.isArray(raw)?raw:(raw?[raw]:[]);if(!codes.includes('SB'))return;const hours=Number(safetyBriefHours[date]);if(!Number.isFinite(hours)||hours<=0)return;if(commissionDateFromISO(date)?.getUTCDay()===0)sbSundayHours+=hours;else sbHours+=hours});records.forEach(item=>{if(item.date<start||item.date>end||leaveDateSet.has(item.date)||(Array.isArray(calendarCodes[item.date])?calendarCodes[item.date]:[calendarCodes[item.date]]).includes('SB'))return;const hours=shiftHoursForPay(item);if(hours===null)return;const isSunday=commissionDateFromISO(item.date)?.getUTCDay()===0;if(isSunday)sundayHours+=hours;else standardHours+=hours;if(item.shift.rdw){if(isSunday)rdwSundayHours+=hours;else rdwHours+=hours}counted.push(item)});const standardRate=Number(rates.weekday||0),sundayRate=Number(rates.sunday||0),paperworkPayment=records.filter(item=>item.date>=start&&item.date<=end).reduce((sum,item)=>{const mins=(item.record.entries||[]).reduce((n,e)=>n+Number(e.paperworkPaidMinutes||0),0),rate=commissionDateFromISO(item.date)?.getUTCDay()===0?sundayRate:standardRate;return sum+mins/60*rate},0),standardPay=standardHours*standardRate,sundayPay=sundayHours*sundayRate,alPay=alHours*standardRate+alSundayHours*sundayRate,alrPay=alrHours*standardRate+alrSundayHours*sundayRate,rdwPay=rdwHours*standardRate+rdwSundayHours*sundayRate,sbPay=sbHours*standardRate+sbSundayHours*sundayRate;return {standardHours,sundayHours,alHours,alSundayHours,alrHours,alrSundayHours,rdwHours,rdwSundayHours,rdwPay,sbHours,sbSundayHours,sbPay,alrWeeks:0,standardRate,sundayRate,standardPay,sundayPay,alPay,alrPay,missingAL,missingALR,countedShifts:counted.length,paperworkPayment,total:standardPay+sundayPay+alPay+alrPay+sbPay+paperworkPayment}}
function grossPaySummaryHtml(start,end){const commission=commissionTotalsForRange(start,end),shifts=monthlyShiftPayForRange(start,end),late=lateBookOffPayForRange(start,end),annualLeavePay=shifts.alPay+shifts.alrPay,total=shifts.total+commission.commission+late.pay,money=n=>`£${Number(n||0).toFixed(2)}`;return `<div class="commission-summary-grid monthly-pay-grid"><div><span>Standard-rate shifts (${shifts.standardHours.toFixed(2)} hrs × ${money(shifts.standardRate)})</span><strong>${money(shifts.standardPay)}</strong></div><div><span>Sunday shifts (${shifts.sundayHours.toFixed(2)} hrs × ${money(shifts.sundayRate)})</span><strong>${money(shifts.sundayHours*shifts.sundayRate)}</strong></div><div><span>Annual leave (AL) (${(shifts.alHours+shifts.alSundayHours).toFixed(2)} hrs)</span><strong>${money(shifts.alPay)}</strong></div><div><span>Rostered annual leave (ALR) (${shifts.alrHours.toFixed(2)} hrs)</span><strong>${money(shifts.alrHours*shifts.standardRate)}</strong></div><div><span>Total annual leave pay</span><strong>${money(annualLeavePay)}</strong></div><div><span>Rest day work (RDW) (${(shifts.rdwHours+shifts.rdwSundayHours).toFixed(2)} hrs)</span><strong>${money(shifts.rdwPay)}</strong></div><div><span>🦺 Safety Brief (SB) (${(shifts.sbHours+shifts.sbSundayHours).toFixed(2)} hrs)</span><strong>${money(shifts.sbPay)}</strong></div><div><span>Separate form payments</span><strong>${money(shifts.paperworkPayment)}</strong></div><div><span>Ticket commission</span><strong>${money(commission.commission)}</strong></div><div><span>Late book-off / delay pay (${late.minutes} mins)</span><strong>${money(late.pay)}</strong></div><div class="monthly-pay-total"><span>Estimated gross pay</span><strong>${money(total)}</strong></div></div><p class="muted monthly-pay-note">RDW value is shown separately as a breakdown of shifts already included in standard-rate or Sunday shift pay; it is not added twice to estimated gross pay. Based on ${shifts.countedShifts} saved shift records, ${commission.entries} commission entries and ${late.count} late book-off entries. AL is only included where the original shift's Book on and Book off times have been entered; ${shifts.missingAL} AL and ${shifts.missingALR} ALR date(s) had no original shift times and were excluded. AL and ALR are included only when original Book On and Book Off times have been entered for that calendar date. Any missing shifts or incorrect input may affect this estimate. Estimate is before tax, National Insurance, pension and other deductions.</p>`}
function renderPayPeriodGrossPay(periods){$('grossCurrentDates').textContent=`${commissionDateLabel(periods.current.start)} – ${commissionDateLabel(periods.current.end)} · Payday ${commissionDateLabel(periods.current.payday)}`;$('grossPreviousDates').textContent=`${commissionDateLabel(periods.previous.start)} – ${commissionDateLabel(periods.previous.end)} · Payday ${commissionDateLabel(periods.previous.payday)}`;$('grossCurrentSummary').innerHTML=grossPaySummaryHtml(periods.current.start,periods.current.end);$('grossPreviousSummary').innerHTML=grossPaySummaryHtml(periods.previous.start,periods.previous.end)}
function calculateCommissionDateRange(){const start=$('commissionRangeStart').value,end=$('commissionRangeEnd').value;if(!start||!end){$('commissionRangeSummary').textContent='Select both a start and end date.';return}if(end<start){$('commissionRangeSummary').textContent='The end date must be on or after the start date.';return}const totals=commissionTotalsForRange(start,end);$('commissionRangeSummary').innerHTML=`<p class="muted">${commissionDateLabel(start)} – ${commissionDateLabel(end)}</p>${commissionSummaryHtml(totals)}`}
$('commissionCalculatorOpen').addEventListener('click',()=>{if($('archiveSearchDialog').open)$('archiveSearchDialog').close();renderCommissionCalculator();$('commissionCalculatorDialog').showModal()});
$('commissionRangeCalculate').addEventListener('click',calculateCommissionDateRange);

function commissionStatementRows(start,end){return commissionAllSavedEntries().filter(row=>row.date>=start&&row.date<=end).sort((a,b)=>a.date.localeCompare(b.date)||String(a.entry.timestamp||'').localeCompare(String(b.entry.timestamp||''))).map(row=>{const total=commissionShiftTotals([row.entry]);return {...row,scans:total.scans,sales:total.sales,commission:total.commission}})}
function exportCommissionStatement(start,end,label,payday=''){
 if(!start||!end||end<start){status('Select a valid commission statement date range first.');return}
 const rows=commissionStatementRows(start,end),totals=commissionTotalsForRange(start,end),rates=getCommissionRates();
 const money=n=>`£${Number(n||0).toFixed(2)}`,date=commissionDateLabel;
 const detailRows=rows.length?rows.map(row=>`<tr><td>${esc(date(row.date))}</td><td>${esc(row.jobNumber||'—')}</td><td class="num">${Number(row.scans||0).toLocaleString('en-GB')}</td><td class="num">${money(row.sales)}</td><td class="num">${money(row.commission)}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">No commission entries recorded for this period.</td></tr>';
 const title=`Commission Statement – ${label}`;
 const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>*{box-sizing:border-box}body{margin:0;background:#f3f4f7;color:#20212a;font:14px/1.5 Arial,Helvetica,sans-serif}.toolbar{display:flex;gap:10px;justify-content:flex-end;padding:12px 18px;background:#061B50}.toolbar button{border:0;border-radius:8px;padding:11px 16px;font-weight:700;cursor:pointer}.print{background:#A50034;color:#fff}.close{background:#fff;color:#061B50}.sheet{max-width:900px;margin:22px auto;padding:34px;background:#fff;box-shadow:0 3px 18px #0002}.brand{background:#061B50;color:#fff;padding:20px 22px;border-bottom:5px solid #A50034}.brand h1{font-size:21px;margin:0}.brand p{margin:3px 0 0;color:#e9eaf0}.intro{margin:22px 0}.intro h2{margin:0 0 5px;color:#A50034;font-size:20px}.meta{color:#555}.summary{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0}.metric{border:1px solid #ddd;border-radius:9px;padding:13px}.metric span{display:block;color:#666;font-size:11px;text-transform:uppercase;font-weight:700}.metric strong{display:block;font-size:22px;color:#061B50;margin-top:4px}.metric.total{border-color:#A50034;background:#fff7f9}.metric.total strong{color:#A50034}table{width:100%;border-collapse:collapse;margin-top:12px}th{background:#f0e8ec;color:#301b25;text-align:left;font-size:12px}th,td{padding:10px 9px;border:1px solid #ddd}td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}.empty{text-align:center;color:#666;padding:18px}.rates{margin-top:20px;padding:12px;background:#f6f6f8;border-radius:8px;color:#555;font-size:12px}.foot{margin-top:28px;padding-top:12px;border-top:1px solid #ddd;color:#777;font-size:11px;text-align:right}@page{size:A4 portrait;margin:15mm}@media(max-width:600px){.sheet{margin:0;padding:18px}.summary{grid-template-columns:1fr}.toolbar{position:sticky;top:0}}@media print{body{background:#fff}.toolbar{display:none}.sheet{max-width:none;margin:0;padding:0;box-shadow:none}.summary{grid-template-columns:repeat(3,1fr)}tr{break-inside:avoid}thead{display:table-header-group}}</style></head><body><nav class="toolbar"><button class="close" type="button" onclick="window.close()">Close</button><button class="print" type="button" onclick="window.print()">Print / Save as PDF</button></nav><main class="sheet"><header class="brand"><h1>STAFF SHIFT APP</h1><p>Commission statement</p></header><section class="intro"><h2>${esc(title)}</h2><div class="meta"><strong>Period:</strong> ${esc(date(start))} – ${esc(date(end))}${payday?` &nbsp; · &nbsp; <strong>Payday:</strong> ${esc(date(payday))}`:''}</div></section><section class="summary"><div class="metric"><span>Ticket scans</span><strong>${Number(totals.scans||0).toLocaleString('en-GB')}</strong></div><div class="metric"><span>Ticket sales</span><strong>${money(totals.sales)}</strong></div><div class="metric total"><span>Total commission</span><strong>${money(totals.commission)}</strong></div></section><h3>Commission entries</h3><table><thead><tr><th>Date</th><th>Job / turn</th><th class="num">Scans</th><th class="num">Ticket sales</th><th class="num">Commission</th></tr></thead><tbody>${detailRows}</tbody><tfoot><tr><th colspan="2">Period total</th><th class="num">${Number(totals.scans||0).toLocaleString('en-GB')}</th><th class="num">${money(totals.sales)}</th><th class="num">${money(totals.commission)}</th></tr></tfoot></table><div class="rates">Commission rates saved in App Settings: ${money(rates.perScan)} per scan and ${Number(rates.salesPercent||0)}% of ticket sales. Statement generated from commission entries saved in active and archived shifts.</div><p class="foot">Generated ${esc(new Date().toLocaleString('en-GB'))} · Staff Shift App ${VERSION}</p></main></body></html>`;
 const w=window.open('','_blank');if(!w){status('Allow pop-ups to open the commission statement, then choose Print / Save as PDF.');return}w.document.open();w.document.write(html);w.document.close();status('Commission statement opened. Choose Print / Save as PDF to create your PDF.');
}
$('commissionCurrentPdf').addEventListener('click',()=>{const p=commissionPayPeriods().current;exportCommissionStatement(p.start,p.end,'Current pay period',p.payday)});
$('commissionPreviousPdf').addEventListener('click',()=>{const p=commissionPayPeriods().previous;exportCommissionStatement(p.start,p.end,'Previous pay period',p.payday)});
$('commissionRangePdf').addEventListener('click',()=>{const start=$('commissionRangeStart').value,end=$('commissionRangeEnd').value;if(!start||!end||end<start){status('Select a valid date range before exporting the statement.');return}exportCommissionStatement(start,end,'Custom date range')});
function calculateGrossDateRange(){const s=$('grossRangeStart').value,e=$('grossRangeEnd').value;if(!s||!e||e<s){$('grossRangeSummary').textContent='Select a valid start and end date.';return}$('grossRangeSummary').innerHTML=grossPaySummaryHtml(s,e)}
function exportGrossPayStatement(s,e){if(!s||!e||e<s){status('Select a valid date range.');return}const w=window.open('','_blank');if(!w){status('Allow pop-ups to export the statement.');return}w.document.write('<html><head><title>Gross Pay Statement</title><style>body{font-family:Arial;margin:28px}h1{border-bottom:4px solid #A50034;padding-bottom:12px}.commission-summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.commission-summary-grid>div{border:1px solid #ddd;padding:10px}.monthly-pay-total{font-weight:bold}</style></head><body><h1>Gross Pay Statement</h1><p>'+commissionDateLabel(s)+' – '+commissionDateLabel(e)+'</p>'+grossPaySummaryHtml(s,e)+'</body></html>');w.document.close();w.print()}
$('grossRangeCalculate')?.addEventListener('click',calculateGrossDateRange);$('grossRangeClear')?.addEventListener('click',()=>{$('grossRangeStart').value='';$('grossRangeEnd').value='';$('grossRangeSummary').textContent='Choose a date range and calculate.'});$('grossRangePdf')?.addEventListener('click',()=>exportGrossPayStatement($('grossRangeStart').value,$('grossRangeEnd').value));
function closeCommissionCalculator(){if($('commissionCalculatorDialog').open)$('commissionCalculatorDialog').close()}
$('commissionCalculatorClose').addEventListener('click',closeCommissionCalculator);$('commissionCalculatorDone').addEventListener('click',closeCommissionCalculator);
function report(){
 const s=snapshot();
 const divider='────────────────────────────────────────';
 const lines=[
  'XC SHIFTAPP | OPERATIONAL SHIFT LOG',divider,
  `DATE          ${dateDMY(s.shift.date)}`,
  ...(s.shift.jobNumber?[`JOB NUMBER    ${s.shift.jobNumber}`]:[]),...(s.shift.bookOn?[`BOOK ON       ${s.shift.bookOn}`]:[]),...(s.shift.bookOff?[`BOOK OFF      ${s.shift.bookOff}`]:[]),...(s.shift.bookOn&&s.shift.bookOff?[`SHIFT LENGTH  ${shiftLengthText(s.shift.bookOn,s.shift.bookOff)}`]:[]),  ...(s.shift.notes?['','SHIFT NOTES',s.shift.notes]:[]),
  ...(commissionReportLines(s.entries).length?['',...commissionReportLines(s.entries)]:[]),
  '',divider,'TRAINS',divider,
  ...(s.trains.length?s.trains.map((t,i)=>`${i+1}. ${[t.from,t.headcode].filter(Boolean).join('  |  ')}${/(PASS|TAXI)/i.test(t.from||'')?[t.routeFrom&&`\n   From: ${t.routeFrom}`,t.routeTo&&`\n   To: ${t.routeTo}`].filter(Boolean).join(''):needsUnit(t.from)?(isCancelledTrain(t)?`\n   ${[t.unit,t.unit2].filter(Boolean).join(' + ')}`:t.unit?`\n   Unit: ${t.unit}${t.unit2?' + '+t.unit2:''}`:''):''}`):['No trains recorded']),
  '',divider,'OPERATIONAL LOG / OCCURRENCES',divider,
  ...(s.entries.length?groupedEntries(s.entries).map((item,i)=>item.kind==='defectGroup'?`${String(i+1).padStart(2,'0')}  ${defectGroupPlain(item)}`:item.kind==='passengerGroup'?`${String(i+1).padStart(2,'0')}  ${passengerGroupPlain(item)}`:`${String(i+1).padStart(2,'0')}  ${entryLabel(item.entry)}\n     ${fmt(item.entry.timestamp)}\n${reportLines(entryDetails(item.entry)).map(x=>'     '+x).join('\n')}`):['No entries recorded']),
  '',divider,`Generated by Staff Shift App ${VERSION}`
 ];
 return lines.join('\n');
}
async function copyText(text){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text)}else{fallbackCopy(text)}status('Formatted shift log copied to clipboard.')}catch(err){try{fallbackCopy(text);status('Formatted shift log copied to clipboard.')}catch(e){status('Copy unavailable. Please use a secure browser connection.')}}}
function fallbackCopy(text){const el=document.createElement('textarea');el.value=text;el.setAttribute('readonly','');el.style.position='fixed';el.style.opacity='0';document.body.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();if(!ok)throw new Error('Clipboard copy failed')}
$('save').addEventListener('click',()=>persist());
$('appNavSave')?.addEventListener('click',()=>{ $('save').click(); });
$('copy').addEventListener('click',()=>copyText(report()));
function emailTables(){
 const s=snapshot(), escHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const baseCell='padding:10px 12px;border:1px solid #e6dce1;vertical-align:top;font-size:14px;line-height:1.55;color:#292129;';
 const heading=`font-family:Arial,sans-serif;color:#A50034;font-size:18px;margin:26px 0 9px;padding-bottom:7px;border-bottom:2px solid #E50069;`;
 const table=(headers,rows)=>`<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;margin:8px 0 20px"><thead><tr>${headers.map(h=>`<th align="left" style="${baseCell}background:#A50034;color:#fff;font-weight:bold">${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map((row,i)=>{const cancelledTrain=String(headers[2]||'').includes('UNIT')&&String(row[2]||'').toLowerCase().includes('cancelled');return `<tr>${row.map((cell,j)=>`<td style="${baseCell}background:${cancelledTrain?'#fff0f1':String(row[1]).includes('INCIDENT')?'#fff0f1':String(row[1]).includes('Defect')?'#fff0f0':String(row[1]).includes('Assist')?'#eaf5ff':String(row[1]).includes('Control')?'#fff2e5':String(row[1]).includes('Reminder')?'#fff9d9':String(row[1]).includes('Lost Property')?'#f2efff':String(row[1]).includes('Passenger Counts')?'#edf8f0':String(row[1]).includes('Delay')?'#fff7e5':(i%2?'#faf6f8':'#ffffff')};${cancelledTrain?'border-top:2px solid #C00035;border-bottom:2px solid #C00035;color:#8F001F;font-weight:bold;'+(j===0?'border-left:2px solid #C00035;':'')+(j===row.length-1?'border-right:2px solid #C00035;':''):''}white-space:pre-wrap;overflow-wrap:anywhere">${escHtml(cell??'').replace(/\n/g,'<br>')}</td>`).join('')}</tr>`}).join(''):`<tr><td colspan="${headers.length}" style="${baseCell}color:#746c72">None recorded</td></tr>`}</tbody></table>`;
 const details=table(['SHIFT FIELD','DETAILS'],[['Date',dateDMY(s.shift.date)],...(s.shift.jobNumber?[['Job number',s.shift.jobNumber]]:[]),...(s.shift.bookOn?[['Book on',s.shift.bookOn]]:[]),...(s.shift.bookOff?[['Book off',s.shift.bookOff]]:[]),...(s.shift.bookOn&&s.shift.bookOff?[['Shift length',shiftLengthText(s.shift.bookOn,s.shift.bookOff)]]:[]),...(s.shift.notes?[['Shift notes',s.shift.notes]]:[])]);
 const trains=table(['ACTIVITY','HEADCODE','UNIT / STATUS','FROM','TO'],s.trains.map(t=>[t.from||'',t.headcode||'',([t.unit,t.unit2].filter(Boolean).join(' + ')+(cancellationReasonText(t)?'\nCancellation reason: '+cancellationReasonText(t):'')),/(PASS|TAXI)/i.test(t.from||'')?(t.routeFrom||''):'',/(PASS|TAXI)/i.test(t.from||'')?(t.routeTo||''):'']));
 const commission=commissionShiftTotals(s.entries);const commissionBlock=commission.hasEntries?`<h2 style="${heading}">Commission report</h2>${table(['COMMISSION SUMMARY','SHIFT TOTAL'],[['Shift scans',String(commission.scans)],['Ticket sales',`£${commission.sales.toFixed(2)}`],['Commission for shift',`£${commission.commission.toFixed(2)}`]])}`:'';
 const logs=`<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;margin:8px 0 20px"><thead><tr>${['TIME / DATE','ENTRY TYPE','DETAILS'].map(h=>`<th align="left" style="${baseCell}background:#A50034;color:#fff;font-weight:bold">${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${s.entries.length?groupedEntries(s.entries).map((item,i)=>{if(item.kind==='passengerGroup'){const g=item;return `<tr><td style="${baseCell}">${escHtml(fmt(g.items[0].entry.timestamp))}</td><td style="${baseCell}">🔢 Passenger Counts (${g.items.length})${g.headcode!=='NO-HEADC0DE'?' · '+escHtml(g.headcode):''}</td><td style="${baseCell}">${passengerGroupPdfHtml(g)}</td></tr>`}if(item.kind==='defectGroup'){const g=item;return `<tr><td style="${baseCell}background:#fff0f0">${escHtml(fmt(g.items[0].entry.timestamp))}</td><td style="${baseCell}background:#fff0f0">🔧 Defects (${g.items.length})</td><td style="${baseCell}background:#fff0f0"><strong style="color:#c00035">UNIT ${escHtml(g.meta.unit)}</strong><table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin-top:8px;font-family:Arial,sans-serif;font-size:13px"><thead><tr>${['PVN','DEFECT','HEADC0DE','TIME','DETAILS'].map(h=>`<th style="${baseCell}background:#f1e8ec;font-weight:bold">${h}</th>`).join('')}</tr></thead><tbody>${g.items.map((x,n)=>`<tr><td style="${baseCell}">${escHtml(x.meta.pvn||'Not recorded')}</td><td style="${baseCell}">${n+1}</td><td style="${baseCell}">${escHtml(x.meta.headcode||'—')}</td><td style="${baseCell}">${escHtml(fmt(x.entry.timestamp))}</td><td style="${baseCell}white-space:pre-wrap">${escHtml(defectDetailText(x.entry,g.meta))}</td></tr>`).join('')}</tbody></table></td></tr>`}const e=item.entry,alert=isDelayOverTen(e),bg=alert?'#fff0f1':e.type==='Ticket acceptance'?'#fff0f6':(i%2?'#faf6f8':'#fff'),alertCell=alert?'border-top:3px solid #C00035;border-bottom:3px solid #C00035;font-weight:800;color:#8F001F;':'';return `<tr><td style="${baseCell}background:${bg};${alertCell}${alert?'border-left:3px solid #C00035;':''}">${escHtml(fmt(e.timestamp))}</td><td style="${baseCell}background:${bg};${alertCell}">${escHtml(entryLabel(e))}</td><td style="${baseCell}background:${bg};${alertCell}${alert?'border-right:3px solid #C00035;':''}">${entryDetailsHtml(e)}</td></tr>`}).join(''):`<tr><td colspan="3" style="${baseCell}">None recorded</td></tr>`}</tbody></table>`;
 const lostPhotos=s.entries.filter(e=>e.type==='Lost Property'&&e.photo).map(e=>`<div style="margin:10px 0;padding:12px;border:1px solid #e6dce1;border-left:4px solid #7655b5;background:#f2efff"><b>${escHtml(entryLabel(e))} · ${escHtml(fmt(e.timestamp))}</b><br><img src="${e.photo}" alt="Photo attached to operational log entry" style="display:block;max-width:100%;max-height:360px;margin-top:8px;border-radius:6px"></div>`).join('');
 const html=`<div style="max-width:850px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#292129;font-size:14px;line-height:1.6"><div style="background:#061B50;color:#fff;padding:18px 20px;border-bottom:5px solid #C8102E"><div style="font-size:21px;font-weight:bold;letter-spacing:.2px">STAFF SHIFT APP</div><div style="font-size:13px;margin-top:3px">Operational Log / Occurrences</div></div><div style="padding:8px 4px"><h2 style="${heading}">Shift details</h2>${details}${commissionBlock}<h2 style="${heading}">Trains worked / travelled</h2>${trains}<h2 style="${heading}">Operational log / occurrences</h2>${logs}${lostPhotos}<p style="margin-top:24px;padding-top:12px;border-top:1px solid #e6dce1;color:#746c72;font-size:12px">Generated ${escHtml(new Date().toLocaleString('en-GB'))} · Staff Shift App ${VERSION}</p></div></div>`;
 const plain=[
  'XC SHIFTAPP | OPERATIONAL SHIFT LOG','========================================',
  'SHIFT DETAILS','-------------',`Date: ${dateDMY(s.shift.date)}`,...(s.shift.jobNumber?[`Job number: ${s.shift.jobNumber}`]:[]),...(s.shift.bookOn?[`Book on: ${s.shift.bookOn}`]:[]),...(s.shift.bookOff?[`Book off: ${s.shift.bookOff}`]:[]),...(s.shift.bookOn&&s.shift.bookOff?[`Shift length: ${shiftLengthText(s.shift.bookOn,s.shift.bookOff)}`]:[]),...(s.shift.notes?[`Shift notes:\n${s.shift.notes}`]:[]),
  ...(commissionReportLines(s.entries).length?['',...commissionReportLines(s.entries)]:[]),
  '', 'TRAINS','------',...(s.trains.length?s.trains.map((t,i)=>`${i+1}. ${[t.from,t.headcode].filter(Boolean).join(' | ')}${/(PASS|TAXI)/i.test(t.from||'')?[t.routeFrom&&`\n   From: ${t.routeFrom}`,t.routeTo&&`\n   To: ${t.routeTo}`].filter(Boolean).join(''):needsUnit(t.from)&&isCancelledTrain(t)?`\n   ${[t.unit,t.unit2].filter(Boolean).join(' + ')}`:needsUnit(t.from)&&t.unit?`\n   Unit: ${t.unit}${t.unit2?' + '+t.unit2:''}`:''}`):['No trains recorded']),
  '', 'OPERATIONAL LOG / OCCURRENCES','------------------------------',...(s.entries.length?groupedEntries(s.entries).map((item,i)=>item.kind==='defectGroup'?`${String(i+1).padStart(2,'0')}. ${defectGroupPlain(item)}`:item.kind==='passengerGroup'?`${String(i+1).padStart(2,'0')}. ${passengerGroupPlain(item)}`:`${String(i+1).padStart(2,'0')}. ${entryLabel(item.entry)}\n    ${fmt(item.entry.timestamp)}\n${reportLines(entryDetails(item.entry)).map(x=>'    '+x).join('\n')}`):['No entries recorded']),
  '',`Generated: ${new Date().toLocaleString('en-GB')}`
 ].join('\n');
 return {html,plain,subject:`Shift Log – ${s.shift.jobNumber||'No job number'} – ${dateDMY(s.shift.date)}`};
}
$('email').addEventListener('click',async()=>{
 const {html,plain,subject}=emailTables();
 // Open the device's default email handler with readable table-formatted content.
 const mailto=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plain)}`;
 try{
  if(navigator.clipboard&&window.isSecureContext&&window.ClipboardItem){
   const item=new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})});
   await navigator.clipboard.write([item]);
  }else{fallbackCopy(plain)}
  status('Formatted email report copied. Opening your default email app…');
 }catch(err){try{fallbackCopy(plain);status('Formatted text report copied. Opening your default email app…')}catch(e){status('Could not copy tables; opening email with the text report.')}}
 window.location.href=mailto;
});
$('pdf').addEventListener('click',()=>{persist(true);openPrintPreview()});
$('clear').addEventListener('click',async()=>{if(!await customConfirm({title:'Clear entire shift?',message:'Clear all current shift details, trains and operational log entries? Archived shifts will be kept.',accept:'Clear current shift'}))return;state.trains=[];state.entries=[];$('shiftDate').value=nowLocal();$('shiftJobNumber').value='';originalShiftHours=null;updateOriginalShiftHoursLine();updateShiftJobNumberStyle();$('shiftNotes').value='';$('shiftIsRDW').checked=false;$('bookOn').value='';$('bookOff').value='';updateShiftLength();persist(true);render();status('Current shift cleared. Archived shifts have been kept.');});
// Archive management. Archived shifts are backed up locally to the selected Files folder.
$('archiveToday').addEventListener('click',()=>$('archiveCurrent').click());
$('archiveCurrent').addEventListener('click',async()=>{const current=currentShiftSnapshot();if(!hasCurrentShiftData(current)){status('There is no shift information to archive.');return}if(!await customConfirm({title:'Are you sure you want to archive this shift?',message:`You are about to archive ${dateDMY(current.shift.date)} · ${current.shift.jobNumber||'No turn number'}. The archived shift will be saved on this device. If your backup folder is selected, a dated JSON backup will also be written to Files under Year / Month. Your new current-day diary remains on this device. Do you want to continue?`,accept:'Yes, archive shift'}))return;const archived=archiveRecord(current);state.archivedShifts.push(archived);$('shiftDate').value=nowLocal();$('shiftJobNumber').value='';originalShiftHours=null;updateOriginalShiftHoursLine();updateShiftJobNumberStyle();$('shiftNotes').value='';$('shiftIsRDW').checked=false;$('bookOn').value='';$('bookOff').value='';updateShiftLength();state.trains=[];state.entries=[];if(!persist(true,true)){state.archivedShifts=state.archivedShifts.filter(x=>x.archiveId!==archived.archiveId);applyCurrentShift(current);render();status('Archive could not be saved. Your active shift has been restored; check device storage and try again.');return}render();status('Shift archived. The current-day diary is ready and remains local only.');$('archivePanel').open=true;await saveArchiveBackupFileAfterArchive()});
function openArchivedShiftReadOnly(record){
 if(!record)return;selectedArchiveRecordId=record.archiveId||'';
 const shift=record.shift||{}, trains=Array.isArray(record.trains)?record.trains:[], entries=Array.isArray(record.entries)?record.entries:[];
 archiveViewEntries=entries.slice().sort((a,b)=>String(a.timestamp||'').localeCompare(String(b.timestamp||'')));
 $('archiveViewTitle').textContent=`Archived shift · ${dateDMY(shift.date)} · ${shift.jobNumber||'No turn number'}`;
 const trainHtml=trains.length?trains.map(t=>`<div class="archive-view-train${isCancelledTrain(t)?' cancelled-trainrow':''}"><strong>${esc(t.headcode||'No headcode')}</strong><span>${esc(t.from||'Working')}${trainCrsRoute(t)?' · '+esc(trainCrsRoute(t)):''}${needsUnit(t.from)?' · '+unitText(t):''}${!trainCrsRoute(t)&&(t.routeFrom||t.routeTo)?' · '+esc(t.routeFrom||'—')+' → '+esc(t.routeTo||'—'):''}${cancellationReasonText(t)?`<div class="muted cancellation-reason-inline">Cancellation reason: ${esc(cancellationReasonText(t))}</div>`:''}</span></div>`).join(''):'<p class="muted">No trains recorded.</p>';
 const entryHtml=archiveViewEntries.length?archiveViewEntries.map((e,entryIndex)=>{
  let hc=String(e.relatedTrainHeadcode||e.headcode||e.trainHeadcode||'').trim().toUpperCase();
  if(!/^\d[A-Z]\d{2}$/.test(hc)&&e.relatedTrainId){const t=trains.find(x=>x.id&&x.id===e.relatedTrainId);hc=String(t?.headcode||'').toUpperCase()}
  if(!/^\d[A-Z]\d{2}$/.test(hc)){const m=String(e.relatedTrainLabel||e.text||'').match(/\b(\d[A-Z]\d{2})\b/i);hc=m?m[1].toUpperCase():''}
  const text=String(e.text||'No details recorded').replace(/\\n/g,'\n');
  const updates=incidentUpdatesHtml(e,entryIndex,true);
  return `<article class="archive-view-entry"><div class="archive-view-entry-head"><strong>${esc(entryLabel(e))}${hc?` <b class="headcode-highlight">[${esc(hc)}]</b>`:''}</strong><div class="archive-view-entry-tools"><time>${esc(fmt(e.timestamp))}</time><button type="button" class="entry-action entry-menu-trigger" data-archive-entry-menu="${entryIndex}" aria-label="More options for archived entry" title="More options">⋯</button></div></div><p>${esc(text).replace(/\n/g,'<br>')}</p>${updates}${e.audioData?`<div class="voice-note-attachment"><audio controls preload="none" src="${e.audioData}"></audio><a class="secondary voice-note-download" href="${e.audioData}" download="${esc(e.voiceFileName||'voice-note.webm')}">⬇️ Save audio to device</a></div>`:''}${e.photo?`<img class="archive-view-photo" src="${e.photo}" alt="Attached lost property photo">`:''}</article>`;
 }).join(''):'<p class="muted">No operational log entries recorded.</p>';
 $('archiveViewContent').innerHTML=`<div class="archive-view-actions"><button type="button" class="primary full" id="archiveAddEntry">＋ Add issue / log entry</button></div><section class="archive-view-section"><h3>Shift details</h3><p><b>Date:</b> ${esc(dateDMY(shift.date))}</p><p><b>Job number:</b> ${esc(shift.jobNumber||'—')}</p>${shift.bookOn?`<p><b>Book on:</b> ${esc(shift.bookOn)}</p>`:''}${shift.bookOff?`<p><b>Book off:</b> ${esc(shift.bookOff)}</p>`:''}${shift.bookOn&&shift.bookOff?`<p><b>Shift length:</b> ${esc(shiftLengthText(shift.bookOn,shift.bookOff))}</p>`:''}${shift.notes?`<p><b>Shift notes</b><br>${esc(shift.notes).replace(/\n/g,'<br>')}</p>`:''}</section><section class="archive-view-section"><h3>Trains (${trains.length})</h3>${trainHtml}</section><section class="archive-view-section"><h3>Operational Log / Occurrences (${entries.length})</h3>${entryHtml}</section>`;
 $('archiveViewDialog').showModal();
}
$('archiveViewContent').addEventListener('click',async e=>{const add=e.target.closest('#archiveAddEntry');if(add){const record=state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId);if(!record)return;beginArchiveEdit(record);$('archiveViewDialog').close();$('addIssue').click();return}});
$('archiveViewClose').addEventListener('click',()=>$('archiveViewDialog').close());
$('archiveViewDone').addEventListener('click',()=>$('archiveViewDialog').close());
$('archivedShifts').addEventListener('click',e=>{const toggle=e.target.closest('[data-archive-menu-toggle]');if(toggle){selectedArchiveRecordId=toggle.dataset.archiveMenuToggle||'';const record=state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId);if(!record)return;$('archiveShiftActionsTitle').textContent=`Archived shift · ${dateDMY(record.shift?.date)} · ${record.shift?.jobNumber||'No turn number'}`;$('archiveShiftActionsDialog').showModal();return}});
async function saveArchivedShiftAsJpeg(record){
 const shift=record.shift||{},trains=Array.isArray(record.trains)?record.trains:[],entries=Array.isArray(record.entries)?record.entries:[],W=1200,P=64,inner=W-P*2,lines=[];let y=0;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=W;canvas.height=1000;
 const wrap=(text,max,font='25px Arial')=>{ctx.font=font;const out=[];for(const raw of String(text??'').split('\n')){if(!raw){out.push('');continue}let line='';for(const word of raw.split(/\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){out.push(line);line=word}else line=test}out.push(line)}return out};
 const addText=(text,font='25px Arial',color='#292329',gap=12,border=false)=>{const ls=wrap(text,inner-40,font);ctx.font=font;lines.push({kind:'text',lines:ls,font,color,gap,border});};
 const addImage=async data=>{if(!data)return;const img=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=data});if(img){const scale=Math.min(1,(inner-60)/img.naturalWidth,900/img.naturalHeight);lines.push({kind:'image',img,w:img.naturalWidth*scale,h:img.naturalHeight*scale})}};
 addText('CROSSCOUNTRY','bold 30px Arial','#A50034',8);addText('SHIFT RECORD','bold 48px Arial','#A50034',14);addText(`Date: ${dateDMY(shift.date)}    Job number: ${shift.jobNumber||'—'}`,'bold 28px Arial','#292329',10);if(shift.bookOn||shift.bookOff)addText(`Book on: ${shift.bookOn||'—'}    Book off: ${shift.bookOff||'—'}${shift.bookOn&&shift.bookOff?'    Length: '+shiftLengthText(shift.bookOn,shift.bookOff):''}`);if(shift.notes)addText(`Shift notes:\n${shift.notes}`);addText('TRAINS','bold 30px Arial','#A50034',8);if(trains.length)trains.forEach(t=>addText(`${t.headcode||'No headcode'} — ${t.from||'Working'}${needsUnit(t.from)?' · '+unitValueText(t):''}${/(PASS|TAXI)/i.test(t.from||'')?' · '+(t.routeFrom||'—')+' → '+(t.routeTo||'—'):''}${cancellationReasonText(t)?' · Cancellation reason: '+cancellationReasonText(t):''}`,'25px Arial',isCancelledTrain(t)?'#A00020':'#292329',12,isCancelledTrain(t)));else addText('No trains recorded.');addText('OPERATIONAL LOG / OCCURRENCES','bold 30px Arial','#A50034',8);if(entries.length){for(const e of entries){addText(`${entryLabel(e)} · ${fmt(e.timestamp)}`,'bold 26px Arial','#A50034',5);addText(e.type==='Photo'?`${e.photoTitle||'Photo'}\n${e.photoDescription||e.text||''}`:entryDetails(e),'24px Arial','#292329',8);if(e.photo)await addImage(e.photo);if(Array.isArray(e.updates))for(const u of e.updates)addText(`UPDATE · ${fmt(u.timestamp)}\n${u.text||''}`,'22px Arial','#51464d',8)}}else addText('No log entries recorded.');
 let total=180;for(const block of lines){if(block.kind==='text')total+=block.lines.length*36+block.gap+24;else total+=block.h+24}total+=80;const full=document.createElement('canvas');full.width=W;full.height=total;const c=full.getContext('2d');c.fillStyle='#f5f2f3';c.fillRect(0,0,W,total);c.fillStyle='#A50034';c.fillRect(0,0,W,150);c.fillStyle='#fff';c.font='bold 30px Arial';c.fillText('CROSSCOUNTRY',P,55);c.font='bold 43px Arial';c.fillText('SHIFT RECORD',P,112);let yy=190;c.fillStyle='#fff';c.fillRect(P,yy-20,inner,total-yy-35);yy+=20;
 for(const b of lines){if(b.kind==='text'){const blockTop=yy-24,blockHeight=b.lines.length*36+b.gap+12;if(b.border){c.fillStyle='#fff0f1';c.fillRect(P+8,blockTop,inner-16,blockHeight);c.strokeStyle='#C00035';c.lineWidth=4;c.strokeRect(P+8,blockTop,inner-16,blockHeight)}c.font=b.font;c.fillStyle=b.color;for(const line of b.lines){if(line)c.fillText(line,P+24,yy);yy+=36}yy+=b.gap+12}else{c.drawImage(b.img,P+24,yy,b.w,b.h);yy+=b.h+24}}
 c.fillStyle='#6d6268';c.font='18px Arial';c.fillText(`Staff Shift App · ${dateDMY(shift.date)} · ${shift.jobNumber||'Shift'} · Exported ${new Date().toLocaleString('en-GB')}`,P,total-28);
 const maxPage=5000,files=[];for(let top=0,n=1;top<total;top+=maxPage,n++){const h=Math.min(maxPage,total-top),page=document.createElement('canvas');page.width=W;page.height=h;page.getContext('2d').drawImage(full,0,top,W,h,0,0,W,h);const blob=await new Promise(resolve=>page.toBlob(resolve,'image/jpeg',.9));if(!blob)throw new Error('JPEG page could not be created');const safe=String(shift.jobNumber||'shift').replace(/[^a-z0-9-]/gi,'-');files.push(new File([blob],`XC-Shift-${dateDMY(shift.date).replaceAll('/','-')}-${safe}-page-${n}.jpg`,{type:'image/jpeg'}))}
 if(navigator.canShare&&navigator.canShare({files})&&navigator.share){await navigator.share({files,title:'Archived shift JPEG export'});status(`Archived shift exported as ${files.length} JPEG page(s).`)}else{for(const file of files){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)}status(`Archived shift exported as ${files.length} JPEG page(s).`)}
}
$('archiveShiftActionsDialog').addEventListener('click',async e=>{const action=e.target.closest('[data-archive-shift-action]');if(!action)return;const record=state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId);if(!record)return;const kind=action.dataset.archiveShiftAction;if(kind==='view'){ $('archiveShiftActionsDialog').close();openArchivedShiftReadOnly(record);return }if(kind==='pdf'){ $('archiveShiftActionsDialog').close();openPrintPreview(record);return }if(kind==='delete'){if(!await customConfirm({title:'Delete archived shift?',message:`Permanently delete ${dateDMY(record.shift?.date)} · ${record.shift?.jobNumber||'No turn number'}? Export a backup first if you may need it later.`,accept:'Delete archive'}))return;const previous=state.archivedShifts,previousDeleted=state.deletedArchiveIds;state.deletedArchiveIds=[...new Set([...state.deletedArchiveIds,record.archiveId])];state.archivedShifts=previous.filter(x=>x.archiveId!==record.archiveId);if(!persist(true)){state.archivedShifts=previous;state.deletedArchiveIds=previousDeleted;status('Could not save the archive change. Please check device storage.');return}$('archiveShiftActionsDialog').close();renderArchivedShifts();status('Archived shift deleted.')}});
$('archiveShiftActionsClose').addEventListener('click',()=>$('archiveShiftActionsDialog').close());$('archiveShiftActionsCloseBottom').addEventListener('click',()=>$('archiveShiftActionsDialog').close());
$('archiveViewContent').addEventListener('click',e=>{const updateEdit=e.target.closest('[data-archive-edit-update]');if(updateEdit){e.preventDefault();e.stopPropagation();const record=state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId),entry=archiveViewEntries[Number(updateEdit.dataset.archiveEditUpdate)];if(!record||!entry)return;beginArchiveEdit(record);const liveIndex=state.entries.indexOf(entry);if(liveIndex<0){cancelArchiveEdit();return}$('archiveViewDialog').close();openEditIncidentUpdate(liveIndex,Number(updateEdit.dataset.updateIndex));return}const trigger=e.target.closest('[data-archive-entry-menu]');if(!trigger)return;selectedArchiveEntryActionIndex=Number(trigger.dataset.archiveEntryMenu);const entry=archiveViewEntries[selectedArchiveEntryActionIndex];if(!entry)return;$('archiveEntryActionsTitle').textContent=`${entryLabel(entry)} · ${fmt(entry.timestamp)}`;$('archiveEntryActionsDialog').showModal()});
$('archiveEntryActionsDialog').addEventListener('click',async e=>{const action=e.target.closest('[data-archive-entry-action]');if(!action)return;const index=selectedArchiveEntryActionIndex,entry=archiveViewEntries[index],record=state.archivedShifts.find(x=>x.archiveId===selectedArchiveRecordId);if(!entry||!record)return;const kind=action.dataset.archiveEntryAction;if(kind==='close'){$('archiveEntryActionsDialog').close();return}if(kind==='copy'){await copyEntryToClipboard(entry);status('Archived entry copied.');return}if(kind==='jpeg'){try{await saveEntryAsJpeg(entry)}catch(err){console.warn('Archived JPEG export failed',err);status('Could not export this archived entry as a JPEG.')}return}if(kind==='edit'){beginArchiveEdit(record);const liveIndex=state.entries.indexOf(entry);if(liveIndex<0)return;$('archiveEntryActionsDialog').close();$('archiveViewDialog').close();openEditEntry(liveIndex);$('editEntryType').textContent='Archived · '+$('editEntryType').textContent;return}if(kind==='delete'){if(!await customConfirm({title:'Delete archived log entry?',message:`Permanently delete this ${entry.type||'log'} entry from ${dateDMY(record.shift?.date)}? This cannot be undone.`,accept:'Delete entry'}))return;beginArchiveEdit(record);const liveIndex=state.entries.indexOf(entry);if(liveIndex<0){cancelArchiveEdit();return}state.entries.splice(liveIndex,1);$('archiveEntryActionsDialog').close();finishArchiveEdit('Archived log entry deleted.');return}});
$('archiveEntryActionsClose').addEventListener('click',()=>$('archiveEntryActionsDialog').close());$('archiveEntryActionsCloseBottom').addEventListener('click',()=>$('archiveEntryActionsDialog').close());

let deferredPrompt;$('installBtn')?.addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')});window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn')?.classList.remove('hidden')});
function dateDMY(value){if(!value)return '—';const m=String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[3]}/${m[2]}/${m[1]}`:value}
function openPrintPreview(sourceSnapshot=null){
 const s=sourceSnapshot?JSON.parse(JSON.stringify(sourceSnapshot)):currentShiftSnapshot(), generated=new Date(), generatedText=generated.toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const dateMatch=String(s.shift.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 const filenameDate=dateMatch?`${dateMatch[3]}${dateMatch[2]}${dateMatch[1]}`:nowLocal().split('-').reverse().join('');
 const filenameTurn=String(s.shift.jobNumber||'SHIFT').trim().toUpperCase().replace(/[^A-Z0-9_-]/g,'')||'SHIFT';
 const pdfFilename=`${filenameDate}_${filenameTurn}`;
 const body=`<section><h2>Shift details</h2><p><b>Date:</b> ${esc(dateDMY(s.shift.date))} &nbsp; <b>Job number:</b> ${esc(s.shift.jobNumber||'—')}</p>${s.shift.bookOn?`<p><b>Book on:</b> ${esc(s.shift.bookOn)}</p>`:''}${s.shift.bookOff?`<p><b>Book off:</b> ${esc(s.shift.bookOff)}</p>`:''}${s.shift.bookOn&&s.shift.bookOff?`<p><b>Shift length:</b> ${esc(shiftLengthText(s.shift.bookOn,s.shift.bookOff))}</p>`:''}<p><b>Shift notes</b><br>${esc(s.shift.notes||'—').replace(/\n/g,'<br>')}</p></section><section class="trains-section"><h2>Trains</h2>${s.trains.length?s.trains.map(t=>`<p${isCancelledTrain(t)?' class="cancelled-train-report"':''}><b>${esc(t.headcode)}</b> — ${esc(t.from||'Working')}${/(PASS|TAXI)/i.test(t.from||'')?` · ${esc(t.routeFrom||'—')} → ${esc(t.routeTo||'—')}`:needsUnit(t.from)?' · '+unitText(t):''}${cancellationReasonText(t)?`<br><b>Cancellation reason:</b> ${esc(cancellationReasonText(t))}`:''}</p>`).join(''):'<p>None recorded</p>'}</section><section class="log-section"><h2>Chronological log</h2>${s.entries.length?groupedEntries(s.entries).map(item=>{if(item.kind==='passengerGroup')return `<article class="defect-group-print"><b>Passenger counts${item.headcode!=='NO-HEADC0DE'?' — '+esc(item.headcode):''}</b>${passengerGroupPdfHtml(item)}</article>`;if(item.kind==='defectGroup')return `<article class="defect-group-print" style="border-left:5px solid #d00000;background:#fff0f0"><div class="entryhead">🔧 Defects (${item.items.length}) <time>${esc(fmt(item.items[0].entry.timestamp))}</time></div><p><strong style="color:#c00035">UNIT ${esc(item.meta.unit)}</strong></p>${(()=>{const pvns=new Map();item.items.forEach(x=>{const k=x.meta.pvn||'PVN not recorded';if(!pvns.has(k))pvns.set(k,[]);pvns.get(k).push(x)});let n=0;return [...pvns].map(([pvn,list])=>`<h3>${pvn==='PVN not recorded'?pvn:`PVN ${esc(pvn)}`}</h3>${list.map(x=>`<div class="defect-group-item"><b>Defect ${++n}${x.meta.headcode?` · ${esc(x.meta.headcode)}`:''} · ${esc(fmt(x.entry.timestamp))}</b><p>${esc(defectDetailText(x.entry,item.meta)).replace(/\n/g,'<br>')}</p></div>`).join('')}`).join('')})()}</article>`;const e=item.entry;return `<article style="${e.type==='Incident'?'border-left-color:#A50034;background:#fff0f1':e.type==='Defect'?'border-left-color:#d00000;background:#fff0f0':e.type==='Assist'?'border-left-color:#1684c7;background:#eaf5ff':e.type==='Control Message'?'border-left-color:#e58a24;background:#fff2e5':e.type==='Reminder'?'border-left-color:#d6aa00;background:#fff9d9':e.type==='Lost Property'?'border-left-color:#7655b5;background:#f2efff':e.type==='Passenger Counts'?'border-left-color:#23834a;background:#edf8f0':isDelayOverTen(e)?'border:3px solid #C00035;border-left:6px solid #C00035;background:#fff0f1;font-weight:800;color:#8F001F':e.type==='Delay'?'border-left-color:#d18a00;background:#fff7e5':e.type==='Ticket acceptance'?'border-left-color:#E50069;background:#fff0f6;border-color:#f2bfd4':'border-left-color:#E50069'}"><div class="entryhead">${esc(entryLabel(e))} <time>${esc(fmt(e.timestamp))}</time></div><p>${entryDetailsHtml(e)}</p>${e.photo?`<img src="${e.photo}" alt="Photo attached to operational log entry" style="max-width:260px;max-height:220px;object-fit:contain;margin:8px 0">`:''}</article>`}).join(''):'<p>No entries recorded</p>'}</section>`;
 const w=window.open('','_blank');
 const previewHtml=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pdfFilename)}</title><style>*{box-sizing:border-box}body{margin:0;background:#f2edf0;color:#241821;font:15px/1.5 system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.toolbar{position:sticky;top:0;display:flex;gap:10px;justify-content:flex-end;padding:12px;background:#240713;color:white;border-bottom:3px solid #e50069}.toolbar button{border:0;border-radius:9px;padding:10px 16px;font-weight:800;cursor:pointer}.print{background:#e50069;color:#fff}.close{background:#fff;color:#a50034}.sheet{max-width:850px;margin:22px auto;padding:0 34px 34px;background:#fff;box-shadow:0 4px 24px #0002;border-radius:12px}h2{font-size:18px;color:#a50034;margin:22px 0 8px}section{break-inside:auto}section.trains-section{break-after:avoid-page;margin-bottom:8px}section.log-section{break-before:avoid-page}section h2{break-after:avoid;margin-top:12px;margin-bottom:5px}section.trains-section p{margin:3px 0;padding:5px 8px;border:1px solid transparent;border-radius:6px}.cancelled-train-report{border:2px solid #c00035!important;background:#fff0f1;color:#8f001f;font-weight:800}article{border:1px solid #ddd;border-left:4px solid #e50069;border-radius:7px;padding:10px 13px;margin:10px 0;break-inside:avoid}.entryhead{font-weight:800;display:flex;justify-content:space-between;gap:12px}time{font-size:12px;color:#655b62;font-weight:500}article p{white-space:normal;margin:6px 0 0}.generated{margin-top:28px;color:#655b62;font-size:11px;text-align:right}@page{margin:18mm 14mm 22mm;@bottom-center{content:'Page ' counter(page) ' of ' counter(pages);font:10px system-ui;color:#655b62;border-top:1px solid #c9c1c6;padding-top:3mm;width:100%}}@media print{*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{background:#fff}.toolbar{display:none}.sheet{margin:0;max-width:none;padding:0;box-shadow:none;border-radius:0}}</style></head><body><nav class="toolbar"><button class="close" id="closePreview" type="button">Close preview</button><button class="print" id="printPreview" type="button">Print / Save PDF</button></nav><main class="sheet">${body}<p class="generated">Generated: ${esc(generatedText)}</p></main><script>
(function(){
 const closeButton=document.getElementById('closePreview');
 const printButton=document.getElementById('printPreview');
 closeButton.addEventListener('click',function(){try{window.close()}catch(e){};});
 printButton.addEventListener('click',function(){
   try { window.focus(); window.print(); }
   catch(error) { printButton.textContent='Print unavailable — use browser Share / Print'; }
 });
 window.addEventListener('afterprint',function(){ printButton.textContent='Print / Save PDF'; });
})();
</script></body></html>`;
 if(w){w.document.open();w.document.write(previewHtml);w.document.close();return}
 // iOS installed PWAs and popup-restricted browsers may block window.open.
 // Render the same print-ready document in an in-page dialog/iframe instead.
 let frame=document.getElementById('pdfFallbackFrame');
 if(!frame){frame=document.createElement('iframe');frame.id='pdfFallbackFrame';frame.title='PDF print preview';frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:100000;border:0;background:#fff';document.body.appendChild(frame)}
 frame.srcdoc=previewHtml;
 frame.onload=()=>{try{frame.contentWindow.focus();frame.contentWindow.print();status('Print preview opened. Choose Save as PDF or Print.')}catch(err){status('PDF preview is ready. Use the browser Share or Print option.')}};
}

async function checkForUpdates(reg,force=false){
 try{const last=Number(localStorage.getItem(UPDATE_CHECK_KEY)||0), now=Date.now();if(!force&&now-last<12*60*60*1000)return;await reg.update();localStorage.setItem(UPDATE_CHECK_KEY,String(now));}catch(err){console.warn('Update check failed',err)}
}
if('serviceWorker'in navigator)window.addEventListener('load',async()=>{
 try{
  const reg=await navigator.serviceWorker.register('./service-worker.js?v=1.3.410',{updateViaCache:'none'});
  // Always check the deployed service-worker script on app launch; do not let an old
  // 12-hour throttle prevent a newly published build from being discovered.
  await checkForUpdates(reg,true);
  window.setInterval(()=>checkForUpdates(reg),12*60*60*1000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkForUpdates(reg)});
  let reloadingForController=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(reloadingForController)return;reloadingForController=true;window.location.reload();
  });
 }catch(err){console.warn('Service worker registration failed',err)}
});
load();
let trainiacMinuteRefreshTimer=null;
function scheduleMinuteTrainiacRefresh(){
 if(trainiacMinuteRefreshTimer!==null)window.clearTimeout(trainiacMinuteRefreshTimer);
 trainiacMinuteRefreshTimer=null;
 if(document.visibilityState!=='visible')return;
 const untilMinute=60000-(Date.now()%60000);
 trainiacMinuteRefreshTimer=window.setTimeout(async()=>{
  trainiacMinuteRefreshTimer=null;
  if(document.visibilityState==='visible')await refreshAllTrainiac();
  scheduleMinuteTrainiacRefresh();
 },untilMinute);
}
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'){
  refreshAllTrainiac();
  scheduleMinuteTrainiacRefresh();
 }else if(trainiacMinuteRefreshTimer!==null){
  window.clearTimeout(trainiacMinuteRefreshTimer);trainiacMinuteRefreshTimer=null;
 }
});
window.setTimeout(()=>{refreshAllTrainiac();scheduleMinuteTrainiacRefresh()},1800);
window.addEventListener('storage',event=>{if(event.key===CUSTOMER_SERVICE_STORE)return;if(event.key!==STORE||!event.newValue)return;try{const incoming=JSON.parse(event.newValue);if(incoming?.appId!==APP_ID||!Array.isArray(incoming.entries))return;applyCurrentShift(incoming);state.deletedArchiveIds=Array.isArray(incoming.deletedArchiveIds)?incoming.deletedArchiveIds:state.deletedArchiveIds;state.archivedShifts=mergeArchiveRecords(state.archivedShifts,incoming.archivedShifts||[],state.deletedArchiveIds);render();renderArchivedShifts();}catch(err){console.warn('External daily-log update could not be loaded',err)}});
['shiftJobNumber','bookOn','bookOff'].forEach(id=>{
 const field=$(id);if(!field)return;
 field.addEventListener('input',renderShiftDetailsSummary);
 field.addEventListener('change',renderShiftDetailsSummary);
});
renderShiftDetailsSummary();
})();


// Standalone headcode lookup in Shift Tools / Reference, with expandable full train details.
(()=>{
 const $id=id=>document.getElementById(id);
 const open=$id('openHeadcodeLookup'),dialog=$id('headcodeLookupDialog'),form=$id('headcodeLookupForm');
 if(!open||!dialog||!form)return;
 const input=$id('headcodeLookupInput'),date=$id('headcodeLookupDate'),results=$id('headcodeLookupResults'),submit=$id('headcodeLookupSubmit');
 const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let lastRuns=[];
 let detail=document.getElementById('headcodeDetailDialog');
 if(!detail){detail=document.createElement('dialog');detail.id='headcodeDetailDialog';detail.className='confirm-dialog';detail.innerHTML='<div class="dialoghead"><h2 id="headcodeDetailTitle">🚆 Full train information</h2><button type="button" class="x" id="headcodeDetailClose" aria-label="Close">×</button></div><div id="headcodeDetailContent"></div>';document.body.appendChild(detail);}
 const detailContent=$id('headcodeDetailContent');
 $id('headcodeDetailClose')?.addEventListener('click',()=>detail.close());
 let trainMap=null;
 const removeTrainMap=()=>{if(trainMap){trainMap.remove();trainMap=null}};
 detail.addEventListener('close',removeTrainMap);
 const coordinates=(...sources)=>{for(const source of sources){if(!source)continue;const lat=Number(source.latitude??source.lat??source.coordinates?.latitude??source.coordinates?.lat),lon=Number(source.longitude??source.lon??source.lng??source.coordinates?.longitude??source.coordinates?.lon??source.coordinates?.lng);if(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180)return {lat,lon}}return null};
 const renderTrainMap=async(point,location,run,report,match)=>{
  const canvas=$id('headcodeDetailMapCanvas'),summary=$id('headcodeDetailMapSummary');if(!canvas||!summary)return;
  removeTrainMap();summary.textContent='Building route map from the service timetable…';
  if(!window.L){summary.textContent='Map unavailable. Connect to the internet and reopen the train details.';return}
  let stationRows=[];try{const response=await fetch('./stations.json',{cache:'no-store'});if(response.ok)stationRows=await response.json()}catch(err){console.warn('Station coordinates unavailable for headcode map',err)}
  const byCode=new Map((Array.isArray(stationRows)?stationRows:[]).map(station=>[String(station.code||'').toUpperCase(),station]));
  const resolvePlace=place=>{if(!place)return null;const code=String(place.crs||place.code||'').toUpperCase(),record=byCode.get(code),coords=coordinates(place,record);return coords?{...coords,name:place.name||record?.name||code||'Rail location',code}:null};
  const calls=Array.isArray(match?.calling_points)?match.calling_points:[];
  const places=[{place:run.origin,time:match?.departs},...calls.map(call=>({place:call.station,time:call.time||call.departs||call.departure})),{place:run.destination,time:match?.destination_arrival}].filter(item=>item.place);
  const route=[];for(const item of places){const resolved=resolvePlace(item.place);if(!resolved)continue;const previous=route[route.length-1];if(previous&&((resolved.code&&previous.code===resolved.code)||previous.name.toLowerCase()===resolved.name.toLowerCase())){if(item.time)previous.time=timeText(item.time);continue}route.push({...resolved,time:timeText(item.time)})}
  const lastReport=report||run.progress?.last_report||{},reportedPlace=lastReport.location||run.progress?.location||{};
  const reportedText=String(typeof reportedPlace==='string'?reportedPlace:(reportedPlace.name||reportedPlace.crs||reportedPlace.description||lastReport.description||lastReport.message||'')).trim();
  const reportedName=reportedText.toLowerCase();
  let current=point||resolvePlace(reportedPlace)||route.find(place=>reportedName&&(reportedName===String(place.name||'').toLowerCase()||reportedName===String(place.code||'').toLowerCase()));
  let approximate=false;
  // Movement feeds sometimes report a section ("between A and B") rather than coordinates.
  // In that case, plot an explicitly approximate marker halfway along the reported section.
  if(!current&&reportedName&&route.length>1){
    const between=reportedName.match(/between\\s+(.+?)\\s+(?:and|&|to)\\s+(.+?)(?:[,.].*)?$/i);
    if(between){
      const clean=s=>s.trim().replace(/\\b(station|railway station)\\b/g,'').trim();
      const a=route.find(p=>clean(reportedName).includes(String(p.name||'').toLowerCase())||clean(between[1]).includes(String(p.name||'').toLowerCase())||clean(between[1]).includes(String(p.code||'').toLowerCase()));
      const b=route.find(p=>clean(between[2]).includes(String(p.name||'').toLowerCase())||clean(between[2]).includes(String(p.code||'').toLowerCase()));
      if(a&&b&&a!==b){current={lat:(a.lat+b.lat)/2,lon:(a.lon+b.lon)/2,name:`Between ${a.name} and ${b.name}`};approximate=true}
    }
    if(!current){
      const matched=route.find(p=>reportedName.includes(String(p.name||'').toLowerCase())||reportedName.includes(String(p.code||'').toLowerCase()));
      if(matched)current=matched;
    }
  }
  trainMap=L.map(canvas,{zoomControl:true,preferCanvas:true,scrollWheelZoom:true});
  const standard=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'});
  const railway=L.tileLayer('https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',{minZoom:2,maxZoom:19,maxNativeZoom:19,attribution:'© OpenStreetMap contributors · OpenRailwayMap'});
  const imagery=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'});
  standard.addTo(trainMap);
  const routeLayer=L.layerGroup().addTo(trainMap),callingLayer=L.layerGroup().addTo(trainMap),trainLayer=L.layerGroup().addTo(trainMap);
  const railwayInfrastructure=L.tileLayer('https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',{minZoom:2,maxZoom:19,maxNativeZoom:19,opacity:.88,attribution:'© OpenStreetMap contributors · OpenRailwayMap'});
  const railwaySpeeds=L.tileLayer('https://tiles.openrailwaymap.org/maxspeed/{z}/{x}/{y}.png',{minZoom:2,maxZoom:19,maxNativeZoom:19,opacity:.9,attribution:'© OpenStreetMap contributors · OpenRailwayMap'});
  const bounds=[];
  if(route.length){const line=route.map(place=>[place.lat,place.lon]);L.polyline(line,{color:'#0649f5',weight:5,opacity:.85}).addTo(routeLayer);route.forEach((place,index)=>{const kind=index===0?'Origin':index===route.length-1?'Destination':'Calling point';L.circleMarker([place.lat,place.lon],{radius:6,color:'#ffffff',weight:2,fillColor:index===0?'#16803c':index===route.length-1?'#a50034':'#0649f5',fillOpacity:1}).addTo(callingLayer).bindPopup(`<strong>${safe(kind)}: ${safe(place.name)}</strong>${place.time?`<br>${safe(place.time)}`:''}`)});bounds.push(...line)}
  if(current){const currentCoords=[current.lat,current.lon];const reportedAt=lastReport.at?new Date(lastReport.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';const marker=L.marker(currentCoords,{icon:L.divIcon({className:'headcode-train-position-icon',html:'<span aria-hidden="true">🚂</span>',iconSize:[34,34],iconAnchor:[17,17]})}).addTo(trainLayer);marker.bindPopup(`<strong>🚂 Train last reported here</strong><br>${safe(location||current.name||'Location not reported')}${approximate?'<br><em>Approximate position between reported locations</em>':''}${reportedAt?`<br>Report time: ${safe(reportedAt)}`:''}`).openPopup();bounds.push(currentCoords)}
  L.control.layers({'Standard map':standard,'Satellite imagery':imagery},{'Railway map overlay':railway,'Booked route':routeLayer,'Calling points':callingLayer,'🚂 Train position':trainLayer,'Railway line names & infrastructure':railwayInfrastructure,'Line speeds':railwaySpeeds},{collapsed:true,position:'topright'}).addTo(trainMap);
  if(bounds.length>1)trainMap.fitBounds(bounds,{padding:[28,28],maxZoom:12});else if(bounds.length)trainMap.setView(bounds[0],11);else trainMap.setView([54.5,-2.5],6);
  const currentText=current?`🚂 Train marker: ${safe(location||current.name)}${approximate?' (approximate position between reported locations)':''}${lastReport.at?` (reported ${safe(new Date(lastReport.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}))})`:''}.`:'No mappable last-reported position was supplied for this train.';
  summary.innerHTML=`${route.length?`Booked route plotted with ${route.length} mapped point(s). `:'Calling-point route coordinates are not available. '}${currentText} <span class="headcode-map-legend">🟢 Origin&nbsp; · &nbsp;🔵 Calling points&nbsp; · &nbsp;🟥 Destination&nbsp; · &nbsp;🚂 Train marker: last reported position</span> <span class="muted">Position is based on the latest railway movement report, not continuous GPS tracking.</span>`;
  setTimeout(()=>trainMap?.invalidateSize(),120);
 };
 const pretty=k=>String(k).replace(/_/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\b\w/g,c=>c.toUpperCase());
 const renderValue=(value)=>{
   if(value===null||value===undefined||value==='')return '<span class="muted">Not available</span>';
   if(Array.isArray(value))return value.length?`<ul>${value.map(v=>`<li>${renderValue(v)}</li>`).join('')}</ul>`:'<span class="muted">None recorded</span>';
   if(typeof value==='object')return `<div class="headcode-data-table-wrap"><table class="headcode-data-table"><tbody>${Object.entries(value).map(([k,v])=>`<tr><th scope="row">${safe(pretty(k))}</th><td>${renderValue(v)}</td></tr>`).join('')}</tbody></table></div>`;
   return safe(value);
 };
 const plain=(label,value)=>value===undefined||value===null||value===''?'':`<span><strong>${safe(label)}:</strong> ${safe(typeof value==='object'?(value.name||value.code||value.crs||JSON.stringify(value)):value)}</span>`;
 const fetchCallingPoints=async(run)=>{const origin=run.origin?.crs;if(!origin)return null;const params=new URLSearchParams({from_time:'00:00',to_time:'23:59',limit:'100'});const response=await fetch(`https://api.traini.ac/v1/departures/${encodeURIComponent(origin)}?${params}`,{method:'GET',mode:'cors',credentials:'omit'});if(!response.ok)throw new Error(`Calling-point lookup returned ${response.status}`);const body=await response.json();if(body.type!=='ok'||!Array.isArray(body.data))return null;const train=run.train||{};return body.data.find(item=>train.id&&item.train?.id===train.id)||body.data.find(item=>train.uid&&item.train?.uid===train.uid)||body.data.find(item=>String(item.train?.headcode||'').toUpperCase()===String(train.headcode||'').toUpperCase()&&item.origin?.crs===origin&&item.destination?.crs===run.destination?.crs)||null};
 const timeText=value=>{if(!value)return '—';if(typeof value==='string')return value.length>=16?value.slice(11,16):value;const scheduled=value.scheduled||'',estimate=value.estimate?.at||'';const clock=x=>x&&x.length>=16?x.slice(11,16):x||'';return clock(scheduled)+(estimate&&estimate!==scheduled?` (${clock(estimate)} live)`: '')};
 const showDetails=async(run)=>{
  const train=run.train||{},progress=run.progress||{},report=progress.last_report||{},locationObject=report.location||progress.location||{};
  const loc=locationObject.name||locationObject.crs||'';
  const point=coordinates(locationObject,report,progress);
  const delayRaw=report.delay_minutes??progress.delay_minutes;
  const delay=delayRaw===null||delayRaw===undefined||delayRaw===''?null:Number(delayRaw);
  const reason=report.delay_reason||report.reason||report.description||progress.delay_reason||progress.reason||run.delay_reason||'';
  const isDelayed=delay!==null&&delay>0;
  const event=report.event||progress.event||'';
  const reportAt=report.at||progress.at||'';
  const reportTime=reportAt?new Date(reportAt).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'}):'';
  const status=progress.type==='cancelled'?'Cancelled':progress.type==='not_started'?'Not started':progress.type==='finished'?'Finished':progress.type==='running'?(delay===null?'Running':delay>0?`${delay} min late`:delay<0?`${Math.abs(delay)} min early`:'On time'):'Status unavailable';
  const addRow=(rows,label,value)=>{
   if(value===null||value===undefined||value==='')return;
   let display=value;
   if(typeof value==='object'){
    if(Array.isArray(value))display=value.map(v=>typeof v==='object'?(v.name||v.crs||v.code||''):v).filter(Boolean).join(', ');
    else display=value.name||value.crs||value.code||value.description||'';
   }
   if(display!==null&&display!==undefined&&String(display).trim()!=='')rows.push(`<tr><th scope="row">${safe(label)}</th><td>${safe(display)}</td></tr>`);
  };
  let timetable='',callingPointMatch=null;
  try{
   callingPointMatch=await fetchCallingPoints(run);
   if(callingPointMatch&&Array.isArray(callingPointMatch.calling_points)){
    const calls=callingPointMatch.calling_points;
    const rows=calls.map((call,i)=>{
     const station=call.station||{},platform=call.platform?.type==='known'?call.platform.number:'—';
     return `<tr><td>${i+1}</td><td>${safe(station.name||station.crs||'—')}</td><td>${safe(timeText(call.time||call.departs||call.departure))}</td><td>${safe(platform)}</td></tr>`;
    }).join('');
    timetable=`<section class="entry"><h3>Timetable</h3><div class="headcode-data-table-wrap"><table class="headcode-data-table headcode-timetable-table"><thead><tr><th>#</th><th>Station</th><th>Time</th><th>Plat.</th></tr></thead><tbody>${rows||'<tr><td colspan="4">No calling points listed.</td></tr>'}</tbody></table></div></section>`;
   }else timetable=`<section class="entry"><h3>Timetable</h3><p class="muted">Calling-point information is not available from the live departure feed for this service.</p></section>`;
  }catch(err){timetable=`<section class="entry"><h3>Timetable</h3><p class="muted">Could not retrieve calling points: ${safe(err.message||'request failed')}.</p></section>`}

  // The /v1/train response and the matching departure/calling-point record expose
  // different parts of the train's descriptive and formation data. Prefer populated values.
  const formationChanges=run.formation_changes??callingPointMatch?.formation_changes??train.formation_changes??[];
  const joins=Array.isArray(formationChanges)?formationChanges.filter(change=>String(change?.type||change?.kind||'').toLowerCase()==='joins'):[];
  const formedFrom=run.formed_from??callingPointMatch?.formed_from??train.formed_from??null;
  const formationText=run.formation??callingPointMatch?.formation??train.formation??(run.coaches??callingPointMatch?.coaches??train.coaches?`${run.coaches??callingPointMatch?.coaches??train.coaches} coaches`:null);
  const formationChangeText=Array.isArray(formationChanges)?formationChanges.map(change=>{
   const kind=String(change?.type||change?.kind||'').toLowerCase();
   const at=change?.at||change?.station||{};
   const place=at.name||at.crs||'';
   const note=change?.note||'';
   return [kind==='joins'?'Joins':kind==='divides'?'Divides':kind,place,note].filter(Boolean).join(' · ');
  }).filter(Boolean).join(' | '):'';
  const joiningLocation=joins.map(change=>change?.at?.name||change?.at?.crs||change?.station?.name||change?.station?.crs||'').filter(Boolean).join(', ');
  const formedFromText=formedFrom?[
   formedFrom.headcode,
   formedFrom.origin?.name||formedFrom.origin?.crs,
   formedFrom.expected_arrival?`expected arrival ${timeText(formedFrom.expected_arrival)}`:''
  ].filter(Boolean).join(' · '):'';
  const trainRows=[];
  addRow(trainRows,'Headcode',train.headcode);
  addRow(trainRows,'Operator',train.operator?.name||train.operator?.code||train.operator);
  addRow(trainRows,'Origin',run.origin?.name||run.origin?.crs);
  addRow(trainRows,'Destination',run.destination?.name||run.destination?.crs);
  addRow(trainRows,'Service date',run.run_date);
  addRow(trainRows,'Train description',train.description||train.train_description||train.type||run.train_description);
  addRow(trainRows,'Rolling-stock class',train.rolling_stock_class||train.rollingStockClass||train.stock_class||train.class||run.rolling_stock_class);
  addRow(trainRows,'Formation',formationText);
  addRow(trainRows,'Formation changes',formationChangeText);
  addRow(trainRows,'Joining location',joiningLocation);
  addRow(trainRows,'Formed from',formedFromText);
  addRow(trainRows,'Current location',loc);
  addRow(trainRows,'Last report time',reportTime);
  addRow(trainRows,'Last report event',event?event.charAt(0).toUpperCase()+event.slice(1):'');
  addRow(trainRows,'Platform',report.platform?.type==='known'?report.platform.number:progress.platform?.type==='known'?progress.platform.number:'');
  const trainTable=trainRows.length?`<div class="headcode-data-table-wrap"><table class="headcode-data-table headcode-info-table"><tbody>${trainRows.join('')}</tbody></table></div>`:'<p class="muted">Train details unavailable.</p>';

  // Keep cancellation/disruption information in a separate red-bordered panel.
  const cancelled=progress.type==='cancelled'||run.cancelled===true||run.status==='cancelled';
  const cancellationSince=progress.since||run.cancelled_at||run.cancellation?.reported_at||'';
  const cancellationReason=progress.reason||progress.cancel_reason||run.cancel_reason||run.cancellation?.reason?.description||run.cancellation_reason||'';
  const planned=progress.planned??progress.cancel_planned??run.cancel_planned??run.cancellation?.reason?.planned;
  const offRoute=report.off_route??progress.off_route??run.off_route;
  const terminated=progress.type==='finished'&&(run.is_terminated===true||run.terminated===true);
  const disruptionItems=[];
  if(cancelled)disruptionItems.push(`<div><strong>Status:</strong> Cancelled</div>`);
  else if(terminated)disruptionItems.push(`<div><strong>Status:</strong> Terminated short / service finished before its booked destination</div>`);
  else if(isDelayed)disruptionItems.push(`<div><strong>Delay:</strong> ${delay} minutes late</div>`);
  if(cancellationReason||reason)disruptionItems.push(`<div><strong>${cancelled?'Cancellation reason':'Disruption / delay reason'}:</strong> ${safe(cancellationReason||reason)}</div>`);
  if(cancellationSince)disruptionItems.push(`<div><strong>${cancelled?'Cancellation reported':'Disruption reported'}:</strong> ${safe(new Date(cancellationSince).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short'}))}</div>`);
  if(planned!==undefined&&planned!==null)disruptionItems.push(`<div><strong>Cancellation type:</strong> ${planned?'Planned':'Unplanned'}</div>`);
  if(offRoute===true)disruptionItems.push(`<div><strong>Route status:</strong> ⚠️ Train reported off its booked route</div>`);
  if(!cancelled&&!terminated&&!isDelayed&&!reason&&offRoute!==true&&run.disruption?.description)disruptionItems.push(`<div><strong>Disruption:</strong> ${safe(run.disruption.description)}</div>`);
  const disruptionPanel=disruptionItems.length?`<section class="headcode-disruption-panel" role="alert"><h3>${cancelled?'⚠️ CANCELLATION INFORMATION':'⚠️ DISRUPTION INFORMATION'}</h3>${disruptionItems.join('')}</section>`:'';
  const liveSummary=`<section class="entry headcode-live-summary"><h3>Live running status</h3><div class="headcode-data-table-wrap"><table class="headcode-data-table headcode-info-table"><tbody><tr><th scope="row">Status</th><td>${safe(status)}</td></tr>${delay!==null&&!isDelayed?`<tr><th scope="row">Delay</th><td>${delay<0?`${Math.abs(delay)} minutes early`:'On time'}</td></tr>`:''}${loc?`<tr><th scope="row">Last reported location</th><td>${safe(loc)}</td></tr>`:''}${reportTime?`<tr><th scope="row">Last report</th><td>${safe(reportTime)}${event?` · ${safe(event)}`:''}</td></tr>`:''}</tbody></table></div></section>`;

  detailContent.innerHTML=`${disruptionPanel}<section class="entry headcode-plain-info"><h3>Train information</h3>${trainTable}<p class="muted">Loading timetable…</p></section>`;
  detail.showModal();
  const extra=Object.fromEntries(Object.entries(run).filter(([k])=>!['train','origin','destination','progress','formation_changes','formed_from','coaches','delay_reason','cancel_reason','cancelled_at','cancel_planned','cancellation','cancellation_reason'].includes(k)));
  detailContent.innerHTML=`${disruptionPanel}<section class="entry headcode-plain-info"><h3>Train information</h3>${trainTable}</section>${liveSummary}<details class="entry headcode-map-entry" id="headcodeJourneyMapSection"><summary>🗺️ Journey map &amp; train position</summary><div class="headcode-map-content"><div class="headcode-map-fullscreen-shell" id="headcodeMapFullscreenShell"><button type="button" class="secondary headcode-map-fullscreen-open" id="headcodeMapFullscreenOpen">⛶ Full screen map</button><div id="headcodeDetailMapCanvas" class="headcode-detail-map-canvas" role="img" aria-label="Map showing the booked train route, calling points and last reported train position"></div><button type="button" class="headcode-map-fullscreen-close" id="headcodeMapFullscreenClose" aria-label="Close full-screen map" hidden>×</button></div><p id="headcodeDetailMapSummary" class="muted">Loading journey map…</p></div></details>${timetable}${Object.keys(extra).length?`<details class="entry"><summary>Additional service information</summary>${renderValue(extra)}</details>`:''}`;
  const mapSection=$id('headcodeJourneyMapSection');
  mapSection?.addEventListener('toggle',()=>{if(mapSection.open)requestAnimationFrame(()=>trainMap?.invalidateSize({pan:false}))});
  const mapShell=$id('headcodeMapFullscreenShell'),mapOpen=$id('headcodeMapFullscreenOpen'),mapClose=$id('headcodeMapFullscreenClose');
  const closeMapFullscreen=()=>{mapShell?.classList.remove('is-fullscreen');document.body.classList.remove('headcode-map-fullscreen-active');if(mapClose)mapClose.hidden=true;if(mapOpen)mapOpen.hidden=false;requestAnimationFrame(()=>trainMap?.invalidateSize({pan:false}))};
  mapOpen?.addEventListener('click',()=>{if(!mapSection.open)mapSection.open=true;mapShell?.classList.add('is-fullscreen');document.body.classList.add('headcode-map-fullscreen-active');mapOpen.hidden=true;if(mapClose)mapClose.hidden=false;requestAnimationFrame(()=>{trainMap?.invalidateSize({pan:false});if(trainMap){const b=trainMap.getBounds();if(b.isValid())trainMap.fitBounds(b,{padding:[35,35],maxZoom:12})}})});
  mapClose?.addEventListener('click',closeMapFullscreen);
  detail.addEventListener('close',closeMapFullscreen,{once:true});
  renderTrainMap(point,loc,run,report,callingPointMatch);
 };
 window.openWorkedTrainDetails=async(headcode,serviceDate,workedTrain=null)=>{const code=String(headcode||'').trim().toUpperCase();if(!/^[0-9][A-Z][0-9]{2}$/.test(code))throw new Error('Invalid headcode');detailContent.innerHTML=`<p class="muted">Loading comprehensive train information for <strong>${safe(code)}</strong>…</p>`;if(!detail.open)detail.showModal();try{const runs=await window.trainiacLookup(code,serviceDate||today());if(!runs.length){detailContent.innerHTML=`<p class="muted">No Traini service information is currently available for <strong>${safe(code)}</strong>. Try again when the service is closer to running.</p>`;return}let run=null;const saved=workedTrain?.trainiac||null;if(saved?.train_id)run=runs.find(item=>String(item.train?.id||'')===String(saved.train_id))||null;if(!run&&saved?.originCrs&&saved?.destination){run=runs.find(item=>String(item.origin?.crs||'').toUpperCase()===String(saved.originCrs).toUpperCase()&&String(item.destination?.name||'').toLowerCase()===String(saved.destination).toLowerCase())||null}if(!run&&runs.length===1)run=runs[0];if(!run){run=await chooseTrainiacRun(runs,code);if(!run){detail.close();return}}await showDetails(run)}catch(err){detailContent.innerHTML=`<section class="entry"><h3>Train information unavailable</h3><p>${safe(err.message||'Unable to retrieve Traini information. Check your connection and try again.')}</p></section>`;if(!detail.open)detail.showModal();throw err}};
 open.addEventListener('click',()=>{date.value=today();results.textContent='';input.value='';dialog.showModal();dialog.scrollTop=0;});
 $id('headcodeLookupClose')?.addEventListener('click',()=>dialog.close());
 input.addEventListener('input',()=>{input.value=input.value.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4)});
 results.addEventListener('click',e=>{const card=e.target.closest('[data-headcode-run]');if(!card)return;const run=lastRuns[Number(card.dataset.headcodeRun)];if(run)showDetails(run)});
 form.addEventListener('submit',async e=>{e.preventDefault();const code=input.value.trim().toUpperCase();if(!/^[0-9][A-Z][0-9]{2}$/.test(code)){results.textContent='Enter a valid headcode, for example 1V50.';return}submit.disabled=true;submit.textContent='⏳ Searching…';results.textContent='Checking live service information…';try{const q=new URLSearchParams({headcode:code,date:date.value||today()});const response=await fetch(`https://api.traini.ac/v1/train?${q}`,{method:'GET',mode:'cors',credentials:'omit'});const payload=await response.json();if(!response.ok||payload?.type==='error')throw new Error(payload?.error?.message||`Traini returned ${response.status}`);lastRuns=(Array.isArray(payload.data)?payload.data:[]).filter(x=>String(x?.train?.headcode||'').toUpperCase()===code);if(!lastRuns.length){results.textContent=`No service found for ${code} on ${date.value||today()}.`;return}results.innerHTML=(lastRuns.length>1?'<p class="muted"><strong>Multiple services found for this headcode.</strong> Select the correct journey using its origin, destination and current location.</p>':'')+lastRuns.map((run,i)=>{const origin=run.origin?.name||run.origin?.crs||'Unknown origin',dest=run.destination?.name||run.destination?.crs||'Unknown destination',progress=run.progress||{},report=progress.last_report||{},raw=report.delay_minutes,delay=raw===null||raw===undefined||raw===''?null:Number(raw);let status=progress.type==='cancelled'?'Cancelled':progress.type==='not_started'?'Not started':progress.type==='finished'?'Finished':progress.type==='running'?(delay===null?'Running':delay>0?`Delayed · ${delay} min late`:delay<0?`Early · ${Math.abs(delay)} min`:'On time'):'Status unavailable';const location=report.location?.name||report.location?.crs||'';return `<article class="entry headcode-run-card"><div class="headcode-data-table-wrap"><table class="headcode-data-table headcode-summary-table"><tbody><tr><th scope="row">Headcode</th><td><strong class="headcode-highlight">${safe(code)}</strong></td></tr><tr><th scope="row">Operator</th><td>${safe(run.train?.operator?.name||run.train?.operator?.code||'Train service')}</td></tr><tr><th scope="row">Origin</th><td>${safe(origin)}</td></tr><tr><th scope="row">Destination</th><td>${safe(dest)}</td></tr><tr><th scope="row">Status</th><td><strong>${safe(status)}</strong></td></tr><tr><th scope="row">Current location</th><td>${safe(location||'Not reported')}</td></tr><tr><th scope="row">Service date</th><td>${safe(run.run_date||date.value)}</td></tr></tbody></table></div><button type="button" class="primary full" data-headcode-run="${i}">${lastRuns.length>1?`Select this service · ${safe(origin)} → ${safe(dest)}`:'View full train information'}</button></article>`}).join('')}catch(err){results.textContent=`Headcode lookup failed: ${err.message||'Unable to retrieve service information'}. Check your connection and try again.`}finally{submit.disabled=false;submit.textContent='🔎 Look up service'}});
})();


/* v1.3.394: Leave touch scrolling to the browser. The previous document-level
   touchmove preventDefault handler could cancel normal page scrolling at the
   top/bottom of the page, especially while any main section was expanded.
   Native overscroll-behavior below continues to discourage pull-to-refresh. */


/* v1.3.415: Shift action picker delegates to the existing action handlers. */
(()=> {
 const select=document.getElementById('shiftActionSelect');
 const go=document.getElementById('shiftActionGo');
 if(!select||!go)return;
 go.addEventListener('click',()=>{
  const targetId=select.value;
  if(!targetId){const status=document.getElementById('status');if(status)status.textContent='Select a shift action first.';return;}
  const target=document.getElementById(targetId);
  if(!target){const status=document.getElementById('status');if(status)status.textContent='That shift action is unavailable.';return;}
  target.click();
  select.value='';
 });
})();


// Keep form controls and pop-up content visible while the on-screen keyboard is open.
(function(){
 const root=document.documentElement;
 const updateViewport=()=>{
   const vv=window.visualViewport;
   const height=vv&&vv.height?vv.height:window.innerHeight;
   root.style.setProperty('--app-visible-height',`${Math.max(240,height)}px`);
   const active=document.activeElement;
   if(active&&active.matches&&active.matches('input,textarea,select,[contenteditable="true"]'))reveal(active);
 };
 const reveal=el=>{
   const dialog=el.closest?.('dialog[open]');
   const vv=window.visualViewport;
   const bottom=vv?vv.height:window.innerHeight;
   const rect=el.getBoundingClientRect();
   if(dialog){
     const d=dialog.getBoundingClientRect();
     if(rect.bottom>bottom-24||rect.top<d.top+12){
       const target=dialog.scrollTop+(rect.top+rect.height/2)-(Math.min(bottom,d.bottom)+Math.max(0,d.top))/2;
       dialog.scrollTo({top:Math.max(0,target),behavior:'smooth'});
     }
   }else if(rect.bottom>bottom-24||rect.top<12){
     el.scrollIntoView({block:'center',behavior:'smooth'});
   }
 };
 document.addEventListener('focusin',e=>{
   if(!e.target.matches?.('input,textarea,select,[contenteditable="true"]'))return;
   setTimeout(()=>reveal(e.target),80);
   setTimeout(()=>reveal(e.target),260);
 },true);
 if(window.visualViewport){
   window.visualViewport.addEventListener('resize',()=>setTimeout(updateViewport,60));
   window.visualViewport.addEventListener('scroll',()=>setTimeout(updateViewport,60));
 }
 window.addEventListener('resize',updateViewport);
 document.addEventListener('click',e=>{
   const trigger=e.target.closest?.('dialog button,dialog [role="button"]');
   if(trigger&&trigger.closest('dialog[open]'))setTimeout(()=>{const d=trigger.closest('dialog');if(d){const r=trigger.getBoundingClientRect();if(r.bottom>(window.visualViewport?.height||innerHeight)-16)d.scrollBy({top:r.bottom-(window.visualViewport?.height||innerHeight)+24,behavior:'smooth'});}},60);
 },true);
 window.dispatchEvent(new CustomEvent('xc:worked-trains-ready'));
 updateViewport();
})();
