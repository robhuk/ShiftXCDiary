(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const links=$('usefulLinksDialog'),hot=$('hotWhatGuideDialog');
 if(!links||!hot)return;
 const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const open=(d)=>{if(d&&!d.open)d.showModal()};
 $('openUsefulLinks')?.addEventListener('click',()=>open(links));
 $('usefulLinksClose')?.addEventListener('click',()=>links.close());
 $('openHotWhatGuide')?.addEventListener('click',()=>open(hot));
 $('hotWhatGuideClose')?.addEventListener('click',()=>hot.close());
 const internal=(button,target)=>$(button)?.addEventListener('click',()=>{links.close();$(target)?.click()});
 internal('usefulStationLookup','openStationLookup');
 internal('usefulHeadcodeLookup','openHeadcodeLookup');
 internal('usefulTrainsNearMe','openTrainsNearMe');
 const KEY='xcUsefulControlContactsV1';
 let contacts={xc:[],route:[]};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');contacts.xc=Array.isArray(saved.xc)?saved.xc:[];contacts.route=Array.isArray(saved.route)?saved.route:[]}catch{}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(contacts))}catch{alert('Could not save these contacts on this device.')}};
 const render=()=>{for(const [kind,id] of [['xc','xcControlContacts'],['route','routeControlContacts']]){const host=$(id);if(!host)continue;host.innerHTML=contacts[kind].length?contacts[kind].map((c,i)=>`<article class="saved-control-contact"><div><strong>${safe(c.desk)}</strong>${c.notes?`<p>${safe(c.notes)}</p>`:''}<a class="control-phone-link" href="tel:${safe(c.phone.replace(/[^+\d*#;,]/g,''))}">☎ ${safe(c.phone)}</a></div><button type="button" class="danger" data-remove-contact="${kind}" data-contact-index="${i}" aria-label="Delete ${safe(c.desk)} contact">Delete</button></article>`).join(''):'<p class="muted">No numbers added yet.</p>'}};
 const bind=(kind,prefix)=>{$(`${prefix}Form`)?.addEventListener('submit',e=>{e.preventDefault();const desk=$(prefix+'Desk').value.trim(),phone=$(prefix+'Phone').value.trim(),notes=$(prefix+'Notes').value.trim();if(!desk||!phone)return;contacts[kind].push({desk,phone,notes});save();render();e.target.reset()})};
 bind('xc','xcControl');bind('route','routeControl');
 document.addEventListener('click',e=>{const b=e.target.closest('[data-remove-contact]');if(!b)return;const kind=b.dataset.removeContact,index=Number(b.dataset.contactIndex);if(!['xc','route'].includes(kind)||!Number.isInteger(index))return;if(!confirm('Delete this saved Control contact?'))return;contacts[kind].splice(index,1);save();render()});
 render();
})();
