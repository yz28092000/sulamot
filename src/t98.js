const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch();const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8').replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1').replace(/ integrity="sha384-[^"]*"/, ''));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','א'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]); await pg.evaluate(id=>planGo(id), id); await pg.waitForTimeout(200);
 await pg.locator('.pltools [data-pltool]', { hasText: 'עיצוב אותיות' }).click(); await pg.waitForTimeout(400);
 console.log('view', await pg.evaluate(()=>V.view), 'rows', await pg.locator('.lftab tbody tr:not(.lmstage)').count(), 'cells', await pg.locator('[data-lfl]').count());
 // master stage 1 (base: 3 cols x5) and stage 2 letters
 for (const l of ['|','—','○','◡','╱']) for (let i=0;i<3;i++){ await pg.click(`[data-lfl="${l}"][data-lfi="${i}"]`); await pg.click(`[data-lfl="${l}"][data-lfi="${i}"]`); }
 await pg.click('[data-lfl="ו"][data-lfi="0"]'); await pg.fill('[data-lfn="ו"]','מתחיל מלמטה'); await pg.press('[data-lfn="ו"]','Tab'); await pg.waitForTimeout(200);
 console.log('next', await pg.evaluate(()=>document.querySelector('.lmnext h2').textContent), 'bar', await pg.evaluate(()=>document.querySelector('.lmbar span').textContent));
 console.log('saved', await pg.evaluate(()=>JSON.stringify(cur().set.lf.y.c['ו'])+' '+cur().set.lf.y.n['ו']));
 await pg.screenshot({path:`lf_${tag}.png`,fullPage:true});
 await pg.click('[data-lfs="p"]'); await pg.waitForTimeout(200); await pg.screenshot({path:`lf_p_${tag}.png`});
 await pg.click('[data-lfs="y"]'); await pg.waitForTimeout(200);
 // map integration
 await pg.evaluate(()=>{ V.lmk='w'; go('lmap'); }); await pg.waitForTimeout(300);
 console.log('map w1', await pg.evaluate(()=>document.querySelector('.lmtab tbody tr:not(.lmstage) td:nth-child(4)').textContent));
 await pg.evaluate(()=>go('lform')); await pg.waitForTimeout(300);
 await pg.click('.lmnext [data-lftr]'); await pg.waitForTimeout(300);
 console.log('trace intro', await pg.evaluate(()=>V.view+'/'+GM.id+'/'+GM.ex.font+'/'+(GM.ex.only||[]).join('')));
 await pg.click('#gstart'); await pg.waitForTimeout(300); console.log('trace items', await pg.evaluate(()=>GM.items.map(x=>x.l).join('')));
 // blank print mode render
 await pg.evaluate(()=>{ gmStop(); stuScreenEnd(); }); await pg.waitForTimeout(300); await pg.evaluate(id=>planGo(id), id); await pg.waitForTimeout(200);
 await pg.evaluate(()=>{ go('lform'); V.lfblank=true; renderLform(); }); await pg.emulateMedia({media:'print'}); await pg.screenshot({path:`lf_print_${tag}.png`,fullPage:true}); await pg.emulateMedia({media:'screen'});
 console.log('blank marks', await pg.locator('.lfv2').count());
 console.log('ERRS', e); await b.close();})();
