from pathlib import Path
import re
root=Path('/mnt/data/xc605work')
for rel in ['app/app.js','xc328/app.js']:
 p=root/rel
 s=p.read_text()
 start=s.index('function renderRouteDiary(){')
 end=s.index("$('openRouteCardDiary')?.addEventListener",start)
 new=r'''function renderRouteDiary(){
 const rows=routeDiaryCollect().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const names=[...new Set([...DEFAULT_DIVERSION_ROUTES,...rows.map(r=>r.route)])];
 const daysSince=date=>{if(!date)return null;const m=String(date).match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);if(!m)return null;const y=m[3].length===2?2000+Number(m[3]):Number(m[3]);return Math.max(0,Math.floor((Date.now()-new Date(y,Number(m[2])-1,Number(m[1]),12).getTime())/86400000))};
 const stats=names.map(name=>{const history=rows.filter(r=>r.route===name);return {name,history,last:history[0],days:history.length?daysSince(history[0].date):null}});
 const overdue=stats.filter(x=>x.days!==null&&x.days>91).length,mid=stats.filter(x=>x.days!==null&&x.days>=92&&x.days<=182).length,long=stats.filter(x=>x.days!==null&&x.days>=183).length;
 $('routeCardDiaryList').innerHTML=`<div class="route-dashboard-summary"><div><strong>${names.length}</strong><small>Routes</small></div><div><strong>${mid}</strong><small>92–182 days</small></div><div><strong>${long}</strong><small>183+ days</small></div></div>${overdue?`<div class="route-dashboard-reminder">Reminder: ${overdue} route${overdue===1?' is':'s are'} over 91 days since coverage.</div>`:''}<div class="route-dashboard-heading"><h3>My route card</h3><p>Days since each diversion was last covered</p></div>${stats.map((x,i)=>`<section class="route-diary-card"><div class="route-card-title"><h3>${esc(x.name)}</h3><span class="route-status ${x.days===null?'not-covered':x.days>182?'overdue':x.days>91?'due':'recent'}">● ${x.days===null?'Not yet covered':x.days>182?'Over 182 days':x.days>91?'Over 91 days':'Recently covered'}</span></div><p class="route-card-last">${x.last?`Last worked ${esc(x.last.date)} – ${x.days} days ago`:'No coverage recorded yet'}</p><button type="button" class="secondary route-history-toggle" data-route-history="${i}" aria-expanded="false">History (${x.history.length})</button><div class="route-history-panel" id="routeHistory${i}" hidden>${x.history.length?`<div class="route-diary-table-wrap"><table class="route-diary-table"><thead><tr><th>Date</th><th>Diversion name</th><th>Headcode</th><th>Shift number</th><th>Reason</th></tr></thead><tbody>${x.history.map(r=>`<tr><td>${esc(r.date||'')}</td><td>${esc(r.route)}</td><td>${esc(r.headcode)}</td><td>${esc(r.shift||'')}</td><td>${esc(r.reason||'')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No working history recorded.</p>'}</div><p class="route-card-elapsed">Days elapsed: ${x.days===null?'Not yet covered':x.days}</p></section>`).join('')}`;
 $('routeCardDiaryList').querySelectorAll('[data-route-history]').forEach(b=>b.addEventListener('click',()=>{const panel=$('routeHistory'+b.dataset.routeHistory),open=panel.hidden;panel.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=(open?'Hide':'History')+` (${stats[Number(b.dataset.routeHistory)].history.length})`}));
}
'''
 s=s[:start]+new+s[end:]
 p.write_text(s)
# update modal to be a single dashboard view and keep manual/add/print controls on the screen
for rel in ['app/index.html','xc328/index.html']:
 p=root/rel;s=p.read_text()
 old='<dialog id="routeCardDiaryDialog" class="confirm-dialog"><form method="dialog"><div class="dialoghead"><h2>🧭 Route Card Diary</h2><button type="button" class="x" data-close-dialog="routeCardDiaryDialog">×</button></div><div class="route-diary-actions"><button type="button" class="primary" id="addManualRouteRecord">＋ Add Manual Entry</button><button type="button" class="secondary" id="printRouteDiary">📄 Print Diary History</button></div><div id="routeCardDiaryList"></div><div class="dialogactions"><button type="button" class="secondary" data-close-dialog="routeCardDiaryDialog">Close</button></div></form></dialog>'
 new='<dialog id="routeCardDiaryDialog" class="confirm-dialog route-dashboard-dialog"><form method="dialog"><div class="dialoghead"><h2>🧭 My Route Card</h2><button type="button" class="x" data-close-dialog="routeCardDiaryDialog" aria-label="Close">×</button></div><div class="route-diary-actions"><button type="button" class="primary" id="addManualRouteRecord">＋ Add Diversion / Working</button><button type="button" class="secondary" id="printRouteDiary">📄 Print Route Card & History</button></div><div id="routeCardDiaryList"></div></form></dialog>'
 if old not in s: print('modal not found',rel)
 else:s=s.replace(old,new)
 css='''\n.route-dashboard-dialog{width:min(760px,96vw);max-width:96vw;max-height:94vh;overflow:auto}.route-dashboard-dialog form{max-height:90vh;overflow:auto}.route-dashboard-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 14px}.route-dashboard-summary>div{background:#f4f3ef;border:1px solid #e6e2dc;border-radius:14px;padding:12px}.route-dashboard-summary strong{display:block;font-size:25px;color:#A50034}.route-dashboard-summary small{display:block;color:#666;font-size:12px}.route-dashboard-reminder{background:#fff4c6;border:1px solid #eadb8b;border-radius:12px;padding:13px;margin:8px 0 18px;color:#5d511c}.route-dashboard-heading h3{margin:0;color:#333}.route-dashboard-heading p{margin:2px 0 8px;color:#777;font-size:13px}.route-card-title{display:flex;justify-content:space-between;align-items:center;gap:8px}.route-card-title h3{margin:0}.route-status{font-size:12px;white-space:nowrap}.route-status:before{content:''}.route-status.not-covered,.route-status.overdue{color:#b52b4c}.route-status.due{color:#a66b00}.route-status.recent{color:#25834a}.route-card-last{color:#777;font-size:13px;margin:7px 0}.route-history-toggle{padding:7px 12px;margin:3px 0}.route-history-panel{margin-top:8px}.route-card-elapsed{font-weight:600;margin:9px 0 0}.route-dashboard-dialog .route-diary-card{margin:10px 0}.route-dashboard-dialog .route-diary-actions{position:sticky;top:0;background:#fff;padding:4px 0;z-index:2}\n'''
 s=s.replace('</style>',css+'</style>')
 p.write_text(s)
# copy app.js to root and xc328 consistency
(root/'app.js').write_text((root/'app/app.js').read_text())
# update build metadata and cache references
(root/'BUILD-1.3.606.txt').write_text('XC ShiftApp PWA v1.3.606\nRoute Card dashboard: single-screen overview with inline expandable history, coverage age summary, reminder, and print controls. Retains diversion reason and manual/automatic working history.\n')
for rel in ['service-worker.js','app/service-worker.js','xc328/service-worker.js']:
 p=root/rel
 if p.exists():
  s=p.read_text().replace('1.3.605','1.3.606').replace('1.3.604','1.3.606')
  p.write_text(s)
