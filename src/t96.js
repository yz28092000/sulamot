const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch({args:['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8').replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1').replace(/ integrity="sha384-[^"]*"/, ''));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','א'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]); await pg.evaluate(id=>stuScreen(id),id);
 await pg.evaluate(()=>go('games')); await pg.waitForTimeout(200);
 console.log('read gr cards', await pg.locator('.gd-gr [data-g]').count());
 await pg.locator('.gd-gr').screenshot({path:`vb_cards_${tag}.png`});
 // play each gmQ game, sampling 300 items for duplicate options/ missing answers
 console.log('sanity', await pg.evaluate(()=>{ let bad=[]; ['vtime','vwho','plur'].forEach(g=>{ for(let r=0;r<40;r++){ GM={id:g,ex:{},items:[]}; G5INIT[g](); GM.items.forEach(it=>{ if(it.a<0||new Set(it.opts).size!==it.opts.length||it.opts.length<2) bad.push(g+':'+it.q+':'+it.opts.join('/')); }); } }); return bad.slice(0,5).join(' || ')+' n='+bad.length; }));
 for (const g of ['vtime','vwho','plur']) {
   await pg.evaluate(()=>go('games')); await pg.click(`[data-g=${g}]`); await pg.waitForTimeout(200); await pg.click('#gstart'); await pg.waitForTimeout(200);
   for(let k=0;k<10;k++){ const a=await pg.evaluate(()=>GM.items[GM.i].a); if(k===0){ await pg.click(`[data-qo="${a===0?1:0}"]`); await pg.waitForTimeout(200); await pg.screenshot({path:`vb_${g}_hint_${tag}.png`}); }
     await pg.click(`[data-qo="${a}"]`); await pg.waitForTimeout(120); if(k===1) await pg.screenshot({path:`vb_${g}_${tag}.png`}); await (async () => { const g = pg.locator('#gnext'); if (await g.isVisible().catch(() => false)) await g.click(); else await pg.waitForTimeout(2600); })(); await pg.waitForTimeout(120); }
   console.log(g, await pg.evaluate(()=>GM.ph));
 }
 // table: pick mode (reading)
 await pg.evaluate(()=>go('games')); await pg.click('[data-g=vtab]'); await pg.waitForTimeout(200); await pg.screenshot({path:`vb_tab_intro_${tag}.png`,fullPage:true});
 await pg.click('#gstart'); await pg.waitForTimeout(200);
 for(let k=0;k<3;k++){ const rows=await pg.evaluate(()=>GM.items[GM.i].rows.map((r,j)=>[j,r.f,r.g]));
   const mode=await pg.evaluate(()=>GM.ex.mode);
   for(const [j,f,g] of rows){ if(g) continue; if(k===0 && j===rows.findIndex(r=>!r[2])) { if(mode==='pick') await pg.selectOption(`[data-vr="${j}"]`, {index:1}); else await pg.fill(`[data-vr="${j}"]`,'xx'); continue; } if(mode==='pick') await pg.selectOption(`[data-vr="${j}"]`, f); else await pg.fill(`[data-vr="${j}"]`, f); }
   if(k===0) await pg.screenshot({path:`vb_tab_${tag}.png`});
   await pg.click('#vbchk'); await pg.waitForTimeout(200); if(!(await pg.locator('#gnext').count())){ console.log('NOGNEXT', e, (await pg.locator('#main').innerText()).slice(0,300)); } if(k===0) await pg.screenshot({path:`vb_tab_chk_${tag}.png`}); await (async () => { const g = pg.locator('#gnext'); if (await g.isVisible().catch(() => false)) await g.click(); else await pg.waitForTimeout(2600); })(); await pg.waitForTimeout(200); }
 console.log('vtab', await pg.evaluate(()=>GM.ph+' '+JSON.stringify(cur().games.slice(-1))));
 // worksheets
 console.log('ws', await pg.evaluate(()=>{ let out=[]; ['vr','vw'].forEach(c=>{ for(let lv=1;lv<=5;lv++){ const s=wsGen(c,lv,1); out.push(c+lv+':'+s.secs.map(x=>x.items.length).join(',')); s.secs.forEach(x=>x.items.forEach(it=>{ if(it.t==='mc' && (it.a<0)) out.push('BAD'); if(it.t==='fill'&&!it.a[0]) out.push('BADF'); })); } }); return out.join(' '); }));
 await pg.evaluate(()=>wsOpen('vw',3)); await pg.waitForTimeout(300); await pg.screenshot({path:`vb_ws_${tag}.png`});
 // race with grammar only
 await pg.evaluate(()=>{ const s=rqSet(cur()); s.sk=['gram']; s.st=3; }); await pg.evaluate(()=>go('games')); await pg.click('[data-g=rq] >> nth=0'); await pg.waitForTimeout(200); await pg.click('#gstart'); await pg.waitForTimeout(4200);
 console.log('race kinds', await pg.evaluate(()=>GM.items.map(x=>x.k+':'+x.opts.length).join(',')));
 await pg.evaluate(()=>{ RQ.s = RQ.stops[0]-20; }); await pg.waitForSelector('#rqgoq',{timeout:15000}); await pg.click('#rqgoq'); await pg.waitForTimeout(300); await pg.screenshot({path:`vb_race_${tag}.png`});
 // writing section lists them too
 await pg.evaluate(()=>{ gmStop(); SEC='write'; go('games'); }); await pg.waitForTimeout(300); console.log('write gr cards', await pg.locator('.gd-gr [data-g]').count());
 console.log('ERRS', e); await b.close();})();
