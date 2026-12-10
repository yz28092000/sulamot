const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{
 const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch({args:['--use-gl=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,4).join(' | '))); pg.on('console',m=>m.type()==='error'&&!/ERR_TUNNEL|ERR_FAILED|fonts/.test(m.text())&&e.push('C '+m.text()));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8').replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1').replace(/ integrity="sha384-[^"]*"/, ''));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','א'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]); await pg.evaluate(id=>stuScreen(id),id); await pg.waitForTimeout(200);
 await pg.evaluate(()=>go('games')); await pg.waitForTimeout(200);
 console.log('cards rq', await pg.locator('[data-g=rq]').count());
 await pg.click('[data-g=rq] >> nth=0'); await pg.waitForTimeout(300);
 await pg.click('[data-rqs=st][data-v="4"]'); await pg.waitForTimeout(150);
 await pg.click('[data-rqs=sk][data-v="route"]'); await pg.click('[data-rqs=sk][data-v="seq"]'); await pg.click('[data-rqs=sk][data-v="info"]'); await pg.waitForTimeout(150);
 await pg.screenshot({path:`rq_intro_${tag}.png`,fullPage:true});
 await pg.click('#gstart'); await pg.waitForTimeout(4500);
 console.log('gl', await pg.evaluate(()=>!!(RQ&&RQ.gl)), 'kinds', await pg.evaluate(()=>GM.items.map(x=>x.k).join(',')));
 await pg.screenshot({path:`rq_drive_${tag}.png`});
 // jump close to station 1
 for (let k=0;k<4;k++){
   await pg.evaluate(()=>{ RQ.s = RQ.stops[RQ.st]-25; RQ.v=24; });
   await pg.waitForSelector('#rqtask:not([hidden]) #rqgoq',{timeout:15000});
   if(k===0){ await pg.waitForTimeout(500); await pg.screenshot({path:`rq_read_${tag}.png`}); }
   await pg.click('#rqgoq'); await pg.waitForTimeout(300);
   const kind = await pg.evaluate(()=>GM.items[RQ.st].k);
   await pg.screenshot({path:`rq_q${k}_${kind}_${tag}.png`});
   if(kind==='seq'){ const order=await pg.evaluate(()=>{const it=GM.items[RQ.st];return it.cards.map((c,i)=>[c.j,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);});
     // first a wrong click order
     const wrong=order.slice().reverse(); for(const i of wrong){ await pg.click(`[data-sq="${i}"]`); } await pg.click('#rqsqk'); await pg.waitForTimeout(400); await pg.screenshot({path:`rq_seqbad_${tag}.png`});
     const kept=await pg.evaluate(()=>RQ.seqSel.length); for(const i of order.slice(kept)){ await pg.click(`[data-sq="${i}"]`); } await pg.click('#rqsqk');
   } else {
     const opts=await pg.evaluate(()=>GM.items[RQ.st].opts.map(o=>o.ok));
     if(k===1){ const w=opts.findIndex(x=>!x); await pg.click(`[data-op="${w}"]`); await pg.waitForTimeout(400); await pg.screenshot({path:`rq_bad_${tag}.png`}); }
     await pg.click(`[data-op="${opts.indexOf(true)}"]`);
   }
   await pg.waitForTimeout(500); if(k===0) await pg.screenshot({path:`rq_ok_${tag}.png`});
   await pg.waitForTimeout(1200);
 }
 await pg.waitForTimeout(600); await pg.screenshot({path:`rq_after_${tag}.png`});
 await pg.evaluate(()=>{ RQ.s = RQ.L-15; RQ.v=30; }); await pg.waitForTimeout(4500);
 await pg.screenshot({path:`rq_end_${tag}.png`,fullPage:true});
 console.log('phase', await pg.evaluate(()=>GM.ph), 'saved', await pg.evaluate(()=>JSON.stringify(cur().games.slice(-1))));
 console.log('RQ null after end', await pg.evaluate(()=>RQ===null), 'canvases', await pg.locator('canvas.rqgl').count());
 console.log('ERRS', e); await b.close();})();
