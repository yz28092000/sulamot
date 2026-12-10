const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch();const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]); await pg.evaluate(id=>stuScreen(id), id); await pg.waitForTimeout(300);
 // avatar
 await pg.click('#h2av'); await pg.waitForTimeout(200); await pg.screenshot({path:`h2pick_${tag}.png`}); await pg.click('[data-avk="owl"]'); await pg.waitForTimeout(300);
 console.log('avatar', await pg.evaluate(()=>cur().set.av), 'header svg', await pg.locator('#hdr .avatar svg').count());
 await pg.click('#h2go'); await pg.waitForTimeout(400); console.log('cta ->', await pg.evaluate(()=>V.view));
 const fs0=await pg.evaluate(()=>cur().set.fs); await pg.click('[data-rd2="fs+"]'); console.log('fs', fs0, '->', await pg.evaluate(()=>cur().set.fs));
 await pg.click('[data-rd2="lh"]'); console.log('lh', await pg.evaluate(()=>cur().set.lh));
 await pg.click('[data-rd2="hl"]'); await pg.click('#passage .s[data-i="0"] .karw >> nth=1'); await pg.click('#passage .s[data-i="0"] .karw >> nth=2');
 console.log('hl saved', await pg.evaluate(()=>JSON.stringify(cur().set.hl)));
 await pg.waitForTimeout(500); console.log('progress', await pg.evaluate(()=>document.getElementById('rd2txt').textContent));
 await pg.screenshot({path:`rd2_${tag}.png`});
 // re-render keeps highlights
 await pg.evaluate(()=>renderRead()); console.log('hl after rerender', await pg.locator('#passage .rd2hl').count());
 // existing shared reading still works
 if (await pg.locator('#karbtn').count()) { await pg.click('#karbtn'); await pg.waitForTimeout(400); console.log('karaoke on', await pg.evaluate(()=>KAR.on)); await pg.evaluate(()=>karStop()); }
 await pg.click('#toq'); await pg.waitForTimeout(300); console.log('to questions', await pg.evaluate(()=>V.view));
 console.log('ERRS', e); await b.close();})();
