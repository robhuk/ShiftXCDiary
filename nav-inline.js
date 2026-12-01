
(()=> {
 const toggle=document.getElementById('appNavToggle');
 const menu=document.getElementById('appNavMenu');
 if(!toggle||!menu)return;
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open app navigation')};
 toggle.addEventListener('click',()=>{const opening=menu.hidden;menu.hidden=!opening;toggle.setAttribute('aria-expanded',String(opening));toggle.setAttribute('aria-label',opening?'Close app navigation':'Open app navigation')});
 menu.addEventListener('click',event=>{
  const item=event.target.closest('[data-app-nav]');
  if(!item)return;
  const target=item.dataset.appNav;
  close();
  if(target==='appSettings'){document.getElementById('driveSettingsOpen')?.click();return}
  if(target==='refreshApp'){
   item.disabled=true;item.textContent='⏳ Refreshing app…';
   const reload=()=>window.location.reload();
   if('serviceWorker' in navigator){
    navigator.serviceWorker.getRegistration().then(reg=>reg?reg.update().then(reload).catch(reload):reload()).catch(reload);
   }else reload();
   return;
  }
  if(target==='customerServiceDiaryMenu'){document.getElementById('openCustomerServiceDiary')?.click();return}
  const section=document.getElementById(target);
  if(!section)return;
  if(section instanceof HTMLDetailsElement)section.open=true;
  section.scrollIntoView({behavior:'smooth',block:'start'});
 });
 document.addEventListener('click',event=>{if(!event.target.closest('#appNavOverlay'))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')close()});
})();
