const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch();const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher');
 await pg.fill('#tdn','דני'); await pg.click('[data-sd="tda"][data-sdi="2"]'); await pg.click('[data-sd="tda"][data-sdi="4"]');
 await pg.locator('.sdset').screenshot({path:`sd_form_${tag}.png`});
 await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]);
 console.log('saved days', await pg.evaluate(id=>JSON.stringify(P[id].days), id), 'form kept', await pg.locator('[data-sd="tda"][aria-pressed="true"]').count());
 console.log('table tag', await pg.evaluate(()=>(document.querySelector('.sdtag')||{}).textContent));
 // edit: add Sunday
 await pg.click(`[data-tded="${id}"]`); await pg.waitForTimeout(300);
 console.log('edit chips', await pg.locator('[data-sd="tde"][aria-pressed="true"]').count());
 await pg.click('[data-sd="tde"][data-sdi="0"]'); await pg.click('#tde button[type=submit]'); await pg.waitForTimeout(300);
 console.log('after edit', await pg.evaluate(id=>JSON.stringify(P[id].days), id));
 // activity: attend on last 14 days, every day
 await pg.evaluate(id=>{ const p=P[id]; p.att=p.att||[]; const now=Date.now(); for(let i=0;i<14;i++){ const d=new Date(now-i*864e5); if([0,2].includes(d.getDay())) p.att.push({t:d.getTime(),s:'r'}); if(d.getDay()===1) p.att.push({t:d.getTime(),s:'r'}); } p.games=p.games||[]; p.games.push({g:'detective',t:now,sc:80,n:5}); }, id);
 console.log('attend30', await pg.evaluate(id=>JSON.stringify(sdAttend(P[id],30)), id));
 // attendance day view on a Monday (not a study day)
 await pg.evaluate(()=>{ TD.tab='att'; const d=new Date(); while(d.getDay()!==1) d.setDate(d.getDate()-1); ATT.day=dKey(d.getTime()); ATT.mode='day'; renderTDash(); }); await pg.waitForTimeout(300);
 console.log('day summary', await pg.evaluate(()=>document.querySelector('.attsum').textContent), '| status', await pg.evaluate(()=>document.querySelector('.atttab tbody td:nth-child(3)').innerText));
 await pg.evaluate(()=>{ ATT.mode='month'; renderTDash(); }); await pg.waitForTimeout(300);
 console.log('month off cells', await pg.locator('td.attoffd').count(), 'total', await pg.evaluate(()=>document.querySelector('.attmon tbody tr td:last-child').innerText));
 await pg.screenshot({path:`sd_month_${tag}.png`});
 // report, snapshot
 console.log('report', await pg.evaluate(id=>{ const h=rptHTML(P[id],30,'',true); const m=h.match(/<h2>נוכחות<\/h2><p>(.*?)<\/p>/); return m?m[1].replace(/<[^>]+>/g,''):'none'; }, id));
 await pg.evaluate(id=>planGo(id), id); await pg.waitForTimeout(300);
 console.log('kpi', await pg.evaluate(()=>[...document.querySelectorAll('.tskpi div')].map(x=>x.innerText.replace(/\n/g,' ')).join(' | ')));
 // home meter
 await pg.evaluate(id=>{ stuScreen(id); go('sarea'); document.querySelector('[data-satt="ach"]').click(); }, id); await pg.waitForTimeout(300);
 console.log('meter', await pg.evaluate(()=>document.querySelector('.saweek').textContent), 'off rungs', await pg.locator('.saweek i.off').count());
 await pg.locator('.saach').screenshot({path:`sd_home_${tag}.png`});
 // settings chevron
 await pg.evaluate(()=>{ startStory(recommended(cur()).id); }); await pg.waitForTimeout(200);
 const st = pg.locator('#settings'); console.log('settings visible', await st.isVisible(), 'chev', await pg.locator('#settings .setchev').count());
 if (await st.isVisible()) { await pg.locator('#settings summary').screenshot({path:`sd_set_closed_${tag}.png`}); await pg.click('#settings summary'); await pg.waitForTimeout(300); await pg.locator('#settings summary').screenshot({path:`sd_set_open_${tag}.png`}); console.log('open', await pg.evaluate(()=>document.getElementById('settings').open)); }
 console.log('ERRS', e); await b.close();})();
