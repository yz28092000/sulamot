const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch();const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8').replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1').replace(/ integrity="sha384-[^"]*"/, ''));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','א'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 console.log('signs', JSON.stringify(await pg.evaluate(()=>[simSignFor('לא','לו').slice(0,20), simSignFor('אבא','עבא').slice(0,20), simSignFor('בטיפה','בתיפה').slice(0,20), simSignFor('סבתא','סבתע').slice(0,20), simSignFor('שולחן','שולכן'), wWhy('מטרייה','מתרייה').text.slice(0,60)])));
 const id=await pg.evaluate(()=>Object.keys(P)[0]); await pg.evaluate(id=>stuScreen(id),id);
 await pg.evaluate(()=>go('games')); await pg.waitForTimeout(200); console.log('card read', await pg.locator('[data-g=sim]').count());
 await pg.click('[data-g=sim]'); await pg.waitForTimeout(300); await pg.screenshot({path:`sim_intro_${tag}.png`,fullPage:true});
 await pg.click('#gstart'); await pg.waitForTimeout(300);
 for(let k=0;k<10;k++){
   const a=await pg.evaluate(()=>GM.items[GM.i].a);
   if(k<2){ await pg.click(`[data-qo="${1-a}"]`); await pg.waitForTimeout(250); if(k===0) await pg.screenshot({path:`sim_hint_${tag}.png`}); }
   await pg.click(`[data-qo="${a}"]`); await pg.waitForTimeout(200); if(k===1) await pg.screenshot({path:`sim_ex_${tag}.png`});
   await (async () => { const g = pg.locator('#gnext'); if (await g.isVisible().catch(() => false)) await g.click(); else await pg.waitForTimeout(2600); })(); await pg.waitForTimeout(200);
 }
 console.log('ph', await pg.evaluate(()=>GM.ph));
 await pg.evaluate(()=>{ SEC='write'; go('wpick'); }); await pg.waitForTimeout(300);
 console.log('wlink', await pg.locator('[data-simgo]').count()); await pg.screenshot({path:`sim_wpick_${tag}.png`});
 if(await pg.locator('[data-simgo]').count()){ await pg.click('[data-simgo]'); await pg.waitForTimeout(300); console.log('opened', await pg.evaluate(()=>V.view+'/'+GM.id)); }
 console.log('ERRS', e); await b.close();})();
