(()=>{
 'use strict';
 const toggle=document.getElementById('appNavToggle');
 const menu=document.getElementById('appNavMenu');
 if(!toggle||!menu)return;
 // Always start on the main screen with navigation closed.
 menu.hidden=true;
 toggle.setAttribute('aria-expanded','false');
 toggle.setAttribute('aria-label','Open app navigation');
 let navigationPending=false;
 const close=()=>{
  menu.hidden=true;
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Open app navigation');
 };
 toggle.addEventListener('click',event=>{
  event.preventDefault();
  const opening=menu.hidden;
  menu.hidden=!opening;
  toggle.setAttribute('aria-expanded',String(opening));
  toggle.setAttribute('aria-label',opening?'Close app navigation':'Open app navigation');
 });
 menu.addEventListener('click',event=>{
  const item=event.target.closest('[data-app-nav]');
  if(!item||navigationPending)return;
  event.preventDefault();
  event.stopPropagation();
  const target=item.dataset.appNav;
  close();
  if(target==='railwayStatisticsPage'){
   const page=document.getElementById('railwayStatisticsPage');
   if(page){
    // Open first: a statistics calculation error must never prevent the page appearing.
    try{if(!page.open)page.showModal();}catch(openError){page.setAttribute('open','');}
    try{
     if(typeof window.renderRailwayStatistics==='function')window.renderRailwayStatistics();
     else{
      const content=document.getElementById('railwayStatsContent');
      if(content)content.innerHTML='<p class="muted" role="status">Statistics are opening, but the calculation module has not loaded. Close this page and refresh the app.</p>';
     }
    }catch(statsError){
     console.error('Railway statistics rendering failed:',statsError);
     const content=document.getElementById('railwayStatsContent');
     if(content)content.innerHTML='<p class="muted" role="alert">The statistics page opened, but an error occurred while calculating your figures. Your saved shift records have not been changed. Please refresh the app and try again.</p>';
    }
   }
   return;
  }
  if(target==='trackServicePage'){
   const page=document.getElementById('trackServicePage');
   if(page){page.open=true;page.scrollIntoView({block:'start',behavior:'auto'});document.getElementById('trackServiceHeadcode')?.focus();window.setTimeout(()=>window.dispatchEvent(new Event('resize')),150)}
   return;
  }
  if(target==='fleetRegister'){
   document.getElementById('fleetRegisterDialog')?.showModal();
   return;
  }
  if(target==='appSettings'){
   document.getElementById('driveSettingsOpen')?.click();
   return;
  }
  if(target==='refreshApp'){
   item.disabled=true;
   item.textContent='⏳ Refreshing app…';
   const reload=()=>window.location.reload();
   if('serviceWorker' in navigator){
    navigator.serviceWorker.getRegistration().then(reg=>reg?reg.update().then(reload).catch(reload):reload()).catch(reload);
   }else reload();
   return;
  }
  if(target==='stationDepartures'){
   document.getElementById('stationDeparturesDialog')?.showModal();
   document.getElementById('stationDeparturesCrs')?.focus();
   return;
  }
  if(target==='headcodeConnectionChecker'){
   document.getElementById('openHeadcodeConnectionChecker')?.click();
   return;
  }
  if(target==='headcodeLookup'){
   document.getElementById('openHeadcodeLookup')?.click();
   return;
  }
  if(target==='btpSmsGenerator'){
   document.getElementById('openBtpSmsGenerator')?.click();
   return;
  }
  const section=document.getElementById(target);
  if(!section)return;
  navigationPending=true;
  if(section instanceof HTMLDetailsElement)section.open=true;
  // Avoid long smooth-scroll animations on the large, dynamic PWA page.
  // Instant scrolling is more reliable on iOS/Android when expanding panels.
  requestAnimationFrame(()=>{
   const top=section.getBoundingClientRect().top+window.scrollY-12;
   window.scrollTo({top:Math.max(0,top),behavior:'auto'});
   requestAnimationFrame(()=>{navigationPending=false;});
  });
 });
 document.addEventListener('click',event=>{
  if(!event.target.closest('#appNavOverlay'))close();
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape')close();
 });
})();