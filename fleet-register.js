(()=>{
'use strict';
const STORE='xc_fleet_vehicle_register_v1';
const SEED_URL='./fleet-register-seed.json';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db={schemaVersion:1,classes:[],units:[]},ready=false,editingUnit=null;
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(db));$('fleetRegisterStatus').textContent='Saved on this device.';return true}catch(e){$('fleetRegisterStatus').textContent='Could not save. Device storage may be full.';return false}};
async function init(){
 try{
  const raw=localStorage.getItem(STORE);
  if(raw){const parsed=JSON.parse(raw);if(parsed&&Array.isArray(parsed.classes)&&Array.isArray(parsed.units))db=parsed;}
  else{const r=await fetch(SEED_URL);if(r.ok){db=await r.json();save();}}
 }catch(e){console.warn('Fleet register load failed',e)}
 // Remove retired Class 170 fleet seed records from existing local fleet registers.
 db.classes=db.classes.filter(c=>String(c.id)!=='170');
 db.units=db.units.filter(u=>String(u.classId)!=='170'&&!String(u.id||'').startsWith('170'));
 try{localStorage.setItem(STORE,JSON.stringify(db));}catch(e){console.warn('Could not save fleet register cleanup',e)}
 ready=true;render();
}
const classFor=id=>db.classes.find(c=>c.id===id);
const vehicleCount=u=>(u.vehicles||[]).length;
function render(){
 const q=($('fleetSearch')?.value||'').trim().toUpperCase();
 const classFilter=$('fleetClassFilter')?.value||'all';
 const unitClass=$('fleetUnitClass')?.value||db.classes[0]?.id||'';
 $('fleetClassFilter').innerHTML='<option value="all">All classes</option>'+db.classes.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
 $('fleetClassFilter').value=db.classes.some(c=>c.id===classFilter)?classFilter:'all';
 $('fleetUnitClass').innerHTML=db.classes.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
 $('fleetUnitClass').value=db.classes.some(c=>c.id===unitClass)?unitClass:(db.classes[0]?.id||'');
 const units=db.units.filter(u=>{
  if(classFilter!=='all'&&u.classId!==classFilter)return false;
  if(!q)return true;
  return [u.id,u.classId,classFor(u.classId)?.name,u.status,u.notes,...(u.vehicles||[]).flatMap(v=>[v.number,v.coach,v.type])].join(' ').toUpperCase().includes(q);
 }).sort((a,b)=>a.classId.localeCompare(b.classId)||a.id.localeCompare(b.id));
 $('fleetSummary').textContent=`${db.classes.length} classes · ${db.units.length} units · ${db.units.reduce((n,u)=>n+vehicleCount(u),0)} vehicle records`;
 $('fleetResults').innerHTML=units.length?units.map(u=>{
  const c=classFor(u.classId)||{name:'Unknown class'};
  const vehicles=(u.vehicles||[]).slice().sort((a,b)=>(Number(a.position)||99)-(Number(b.position)||99));
  return `<article class="fleet-unit-card"><div class="fleet-unit-head"><div><strong>${esc(u.id)}</strong><small>${esc(c.name)} · ${u.cars||vehicles.length||'?'} cars</small></div><span class="fleet-status">${esc(u.status||'Status not set')}</span></div><div class="fleet-unit-meta"><span>${vehicles.length} vehicle records</span><span>${esc(u.formationStatus||'Formation not assessed')}</span></div>${vehicles.length?`<div class="fleet-vehicle-grid">${vehicles.map(v=>`<div><b>${esc(v.number)}</b><small>Coach ${esc(v.coach||'—')} · ${esc(v.type||'Vehicle')}</small><button type="button" class="fleet-remove-vehicle" data-fleet-remove-vehicle="${esc(u.id)}|${esc(v.number)}">Remove</button></div>`).join('')}</div>`:'<p class="fleet-empty-formation">Individual vehicle numbers have not yet been entered.</p>'}<p class="fleet-unit-notes">${esc(u.notes||'')}</p><div class="fleet-card-actions"><button type="button" data-fleet-add-vehicle="${esc(u.id)}">＋ Vehicle</button><button type="button" data-fleet-edit="${esc(u.id)}">Edit unit</button><button type="button" class="fleet-delete" data-fleet-delete="${esc(u.id)}">Delete</button></div></article>`;
 }).join(''):'<p class="fleet-empty">No matching units. Try another search or add a unit.</p>';
}
function open(){const d=$('fleetRegisterDialog');if(d&&!d.open){d.showModal();render();$('fleetSearch').focus()}}
function close(){const d=$('fleetRegisterDialog');if(d?.open)d.close()}
function resetUnitForm(){editingUnit=null;$('fleetUnitForm').reset();$('fleetUnitFormTitle').textContent='Add a unit';$('fleetUnitSave').textContent='Add unit';$('fleetUnitId').disabled=false}
function showUnit(u){$('fleetUnitForm').closest('details').open=true;editingUnit=u.id;$('fleetUnitFormTitle').textContent='Edit '+u.id;$('fleetUnitSave').textContent='Save changes';$('fleetUnitId').value=u.id;$('fleetUnitClass').value=u.classId;$('fleetUnitCars').value=u.cars||'';$('fleetUnitStatus').value=u.status||'In service';$('fleetUnitFormationStatus').value=u.formationStatus||'';$('fleetUnitNotes').value=u.notes||'';$('fleetUnitId').disabled=true;$('fleetUnitForm').scrollIntoView({block:'nearest'})}
function addVehicle(unitId){$('fleetVehicleForm').closest('details').open=true;$('fleetVehicleUnit').value=unitId;$('fleetVehicleUnitLabel').textContent=unitId;$('fleetVehicleForm').reset();$('fleetVehicleUnit').value=unitId;$('fleetVehicleUnitLabel').textContent=unitId;$('fleetVehicleForm').scrollIntoView({block:'nearest'});$('fleetVehicleNumber').focus()}
function exportJSON(){const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});download(blob,`xc-fleet-register-${new Date().toISOString().slice(0,10)}.json`)}
function exportCSV(){const rows=[['Class','Unit','Cars','Unit status','Formation status','Coach','Position','Vehicle number','Vehicle type','Vehicle status','Notes']];db.units.forEach(u=>{if(!u.vehicles?.length)rows.push([u.classId,u.id,u.cars,u.status,u.formationStatus,'','','','','',u.notes||'']);else u.vehicles.forEach(v=>rows.push([u.classId,u.id,u.cars,u.status,u.formationStatus,v.coach,v.position,v.number,v.type,v.status,u.notes||'']))});const csv=rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\r\n');download(new Blob([csv],{type:'text/csv'}),`xc-fleet-register-${new Date().toISOString().slice(0,10)}.csv`)}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function importJSON(file){const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(!Array.isArray(d.classes)||!Array.isArray(d.units))throw Error('Invalid fleet register file');if(!confirm('Replace the current fleet register with this imported backup? Export a backup first if required.'))return;db={schemaVersion:1,classes:d.classes,units:d.units,updatedAt:new Date().toISOString()};save();render()}catch(e){alert('Could not import fleet register: '+e.message)}};reader.readAsText(file)}
function initEvents(){
 $('openFleetRegister')?.addEventListener('click',open);
 $('fleetRegisterClose').addEventListener('click',close);
 $('fleetSearch').addEventListener('input',render);
 $('fleetClassFilter').addEventListener('change',render);
 $('fleetAddUnit').addEventListener('click',()=>{resetUnitForm();$('fleetUnitForm').scrollIntoView({block:'nearest'});$('fleetUnitId').focus()});
 $('fleetUnitForm').addEventListener('submit',e=>{e.preventDefault();const id=$('fleetUnitId').value.trim().toUpperCase(),classId=$('fleetUnitClass').value;if(!id||!classId)return;const existing=db.units.find(u=>u.id===id);if(existing&&!editingUnit){$('fleetRegisterStatus').textContent='That unit number already exists.';return}const record={id,classId,cars:Number($('fleetUnitCars').value)||0,status:$('fleetUnitStatus').value,formationStatus:$('fleetUnitFormationStatus').value.trim()||'Not verified',vehicles:existing?.vehicles||[],notes:$('fleetUnitNotes').value.trim()};if(editingUnit){const i=db.units.findIndex(u=>u.id===editingUnit);if(i>=0)db.units[i]=record}else db.units.push(record);save();resetUnitForm();render()});
 $('fleetAddClassForm').addEventListener('submit',e=>{e.preventDefault();const id=$('fleetNewClassId').value.trim().toUpperCase(),name=$('fleetNewClassName').value.trim();if(!id||!name)return;if(db.classes.some(c=>c.id===id)){$('fleetRegisterStatus').textContent='That class already exists.';return}db.classes.push({id,name,cars:Number($('fleetNewClassCars').value)||0,operator:'CrossCountry',notes:'Added locally'});save();$('fleetAddClassForm').reset();render()});
 $('fleetVehicleForm').addEventListener('submit',e=>{e.preventDefault();const u=db.units.find(x=>x.id===$('fleetVehicleUnit').value);if(!u)return;const number=$('fleetVehicleNumber').value.trim().toUpperCase();if(!number)return;if(db.units.some(x=>x.vehicles?.some(v=>v.number===number))){$('fleetRegisterStatus').textContent='That vehicle number is already assigned. Check the existing record first.';return}u.vehicles=u.vehicles||[];u.vehicles.push({number,coach:$('fleetVehicleCoach').value.trim().toUpperCase(),position:Number($('fleetVehiclePosition').value)||u.vehicles.length+1,type:$('fleetVehicleType').value.trim(),status:'user-added'});u.formationStatus='Updated locally — verify formation';save();$('fleetVehicleForm').reset();$('fleetVehicleUnitLabel').textContent='No unit selected';render()});
 $('fleetResults').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.fleetRemoveVehicle){const [unitId,...parts]=b.dataset.fleetRemoveVehicle.split('|'),number=parts.join('|'),u=db.units.find(x=>x.id===unitId);if(u&&confirm(`Remove vehicle ${number} from ${unitId}?`)){u.vehicles=(u.vehicles||[]).filter(v=>v.number!==number);u.formationStatus='Updated locally — verify formation';save();render()}return}const id=b.dataset.fleetEdit||b.dataset.fleetDelete||b.dataset.fleetAddVehicle;if(!id)return;const u=db.units.find(x=>x.id===id);if(!u)return;if(b.dataset.fleetEdit)showUnit(u);else if(b.dataset.fleetAddVehicle)addVehicle(id);else if(b.dataset.fleetDelete&&confirm(`Delete ${id} and its vehicle records from this device?`)){db.units=db.units.filter(x=>x.id!==id);save();render()}});
 $('fleetExportJson').addEventListener('click',exportJSON);$('fleetExportCsv').addEventListener('click',exportCSV);
 $('fleetImportButton').addEventListener('click',()=>$('fleetImportFile').click());
 $('fleetImportFile').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)importJSON(f);e.target.value=''});
}
function install(){
 const dialog=document.createElement('dialog');dialog.id='fleetRegisterDialog';dialog.className='fleet-register-dialog';dialog.innerHTML=`
 <div class="fleet-register-header"><div><strong>🚆 Fleet &amp; Vehicle Register</strong><small>CrossCountry rolling stock database</small></div><button type="button" id="fleetRegisterClose" aria-label="Close">✕</button></div>
 <div class="fleet-register-content">
  <p class="fleet-register-intro">Search by unit number, vehicle number, coach letter or class. Records are stored locally on this device and are separate from your shift diary.</p>
  <div class="fleet-register-toolbar"><input id="fleetSearch" placeholder="Search e.g. 220004 or 60404" autocomplete="off"><select id="fleetClassFilter"><option value="all">All classes</option></select></div>
  <div id="fleetSummary" class="fleet-summary"></div><div id="fleetResults" class="fleet-results"></div>
  <details class="fleet-admin-panel"><summary>＋ Add a new unit / procurement</summary><form id="fleetUnitForm" class="fleet-form">
   <h3 id="fleetUnitFormTitle">Add a unit</h3><label>Unit number<input id="fleetUnitId" placeholder="e.g. 230001" required></label><label>Train class<select id="fleetUnitClass" required></select></label><label>Number of vehicles / cars<input id="fleetUnitCars" type="number" min="1" max="20" placeholder="e.g. 5"></label><label>Fleet status<select id="fleetUnitStatus"><option>In service</option><option>On order</option><option>Under construction</option><option>Stored</option><option>Out of service</option><option>Withdrawn</option></select></label><label>Formation verification<input id="fleetUnitFormationStatus" placeholder="e.g. Confirmed / awaiting details"></label><label>Notes<textarea id="fleetUnitNotes" rows="2" placeholder="Procurement, introduction date, source, etc."></textarea></label><button class="primary" id="fleetUnitSave" type="submit">Add unit</button><button type="button" id="fleetAddUnit" class="secondary">＋ New unit</button>
  </form></details>
  <details class="fleet-admin-panel"><summary>＋ Add a new train class</summary><form id="fleetAddClassForm" class="fleet-form"><label>Class number<input id="fleetNewClassId" placeholder="e.g. 805" required></label><label>Class / train name<input id="fleetNewClassName" placeholder="e.g. Class 805 Evero" required></label><label>Typical car count<input id="fleetNewClassCars" type="number" min="1" max="20"></label><button class="primary" type="submit">Add class</button></form></details>
  <details class="fleet-admin-panel"><summary>＋ Add individual vehicle to a unit</summary><form id="fleetVehicleForm" class="fleet-form"><p>Selected unit: <strong id="fleetVehicleUnitLabel">No unit selected</strong></p><input id="fleetVehicleUnit" type="hidden"><label>Vehicle number<input id="fleetVehicleNumber" placeholder="e.g. 60404" required></label><div class="fleet-form-two"><label>Coach letter<input id="fleetVehicleCoach" placeholder="A, B, C…"></label><label>Position<input id="fleetVehiclePosition" type="number" min="1" max="20"></label></div><label>Vehicle type<input id="fleetVehicleType" placeholder="e.g. Driving Motor First"></label><button class="primary" type="submit">Add vehicle</button></form></details>
  <details class="fleet-admin-panel"><summary>↕ Backup / restore fleet database</summary><div class="fleet-backup-actions"><button type="button" id="fleetExportJson">Export JSON backup</button><button type="button" id="fleetExportCsv">Export CSV</button><button type="button" id="fleetImportButton">Import JSON backup</button><input id="fleetImportFile" type="file" accept=".json,application/json" hidden></div><p class="fleet-register-footnote">Import replaces this device's fleet register. Export a backup before importing.</p></details>
  <p id="fleetRegisterStatus" class="fleet-register-status" role="status">Loading fleet register…</p>
  <p class="fleet-register-footnote">Initial data sources: ICRS UK Rolling Stock sample register (2018) for Class 220 reference formations; Train Times Live and GB Trains for fleet/unit context; Department for Transport accessibility exemption records for Class 170 unit ranges. Provisional formations are explicitly labelled. Check live vehicle swaps before relying on a formation.</p>
 </div>`;
 document.body.appendChild(dialog);
 const style=document.createElement('style');style.textContent=`
 .fleet-register-dialog{width:min(900px,96vw);max-width:96vw;max-height:94dvh;padding:0;border:0;border-radius:16px;background:#f7f4f5;color:#241c20;box-shadow:0 18px 60px #0006}
 .fleet-register-dialog::backdrop{background:#07142acc}
 .fleet-register-header{position:sticky;top:0;z-index:2;background:#A50034;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}
 .fleet-register-header strong{display:block;font-size:18px}.fleet-register-header small{display:block;opacity:.85;margin-top:3px}.fleet-register-header button{background:transparent;color:white;border:1px solid #ffffff88;border-radius:9px;padding:7px 11px}
 .fleet-register-content{padding:14px;overflow:auto}.fleet-register-intro,.fleet-register-footnote{font-size:12px;color:#665b61;line-height:1.45}.fleet-register-toolbar{display:grid;grid-template-columns:1fr 180px;gap:8px}.fleet-register-toolbar input,.fleet-register-toolbar select,.fleet-form input,.fleet-form select,.fleet-form textarea{width:100%;min-width:0;padding:11px;border:1px solid #cfc4c9;border-radius:9px;background:#fff;color:#21191e;font:inherit}
 .fleet-summary{font-size:12px;color:#665b61;padding:10px 0}.fleet-results{display:grid;gap:10px}.fleet-unit-card{background:#fff;border:1px solid #e1d8dc;border-radius:12px;padding:12px}.fleet-unit-head{display:flex;justify-content:space-between;gap:8px;align-items:start}.fleet-unit-head strong{font-size:19px;color:#A50034}.fleet-unit-head small{display:block;color:#6d6268;margin-top:3px}.fleet-status{font-size:11px;background:#eee9eb;padding:5px 8px;border-radius:20px}.fleet-unit-meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:11px;color:#675d62;padding:9px 0}.fleet-vehicle-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px}.fleet-vehicle-grid>div{background:#f7f3f5;border-radius:8px;padding:8px}.fleet-vehicle-grid b{display:block;color:#272025}.fleet-vehicle-grid small{font-size:10px;color:#6c6066}.fleet-empty-formation,.fleet-unit-notes{font-size:12px;color:#665b61;margin:8px 0}.fleet-card-actions,.fleet-backup-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.fleet-card-actions button,.fleet-backup-actions button,.fleet-form button{border:0;border-radius:8px;padding:9px 11px;background:#f0e5e9;color:#7e0029;font-weight:600}.fleet-card-actions .fleet-delete{background:#fbe9e9;color:#9b2525}.fleet-admin-panel{margin-top:12px;background:#fff;border:1px solid #e1d8dc;border-radius:11px;padding:12px}.fleet-admin-panel>summary{font-weight:700;color:#8c002d;cursor:pointer}.fleet-form{display:grid;gap:9px;margin-top:12px}.fleet-form h3{margin:0}.fleet-form label{display:grid;gap:5px;font-size:12px;font-weight:600}.fleet-form-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fleet-form button.primary{background:#A50034;color:#fff}.fleet-register-status{font-size:12px;color:#22633a}.fleet-empty{padding:18px;text-align:center;color:#675d62}
 @media(max-width:600px){.fleet-register-toolbar{grid-template-columns:1fr}.fleet-register-content{padding:10px}.fleet-register-dialog{width:100vw;max-width:100vw;max-height:96dvh;border-radius:14px}.fleet-unit-head{align-items:flex-start}.fleet-status{max-width:110px;text-align:center}}
 `;
 document.head.appendChild(style);
 $('openFleetRegister')?.addEventListener('click',open);initEvents();init();
}
window.XCFleetRegister={getUnits:()=>db.units.map(u=>({...u,vehicles:(u.vehicles||[]).map(v=>({...v}))})),getClasses:()=>db.classes.map(c=>({...c})),open};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();