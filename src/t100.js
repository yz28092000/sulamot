const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async()=>{ const W = process.argv[2]==='m' ? {width:390,height:844} : {width:1280,height:900}; const tag=process.argv[2]||'d';
 const b=await chromium.launch();const pg=await b.newPage({viewport:W});const e=[];
 pg.on('pageerror',x=>e.push(x.stack.split('\n').slice(0,3).join(' | ')));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await pg.fill('#tdn','דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
 const id=await pg.evaluate(()=>Object.keys(P)[0]);
 await pg.evaluate(id=>{ const p=P[id]; p.atts=p.atts||[]; p.games=p.games||[]; p.ws=p.ws||[]; const now=Date.now(); const pl=['find','order','why','word','main','side']; const rate={find:.9,order:.75,why:.4,word:.55,main:.35,side:.7};
   for(let d=0; d<50; d++){ const k=pl[d%6]; const t=now-d*864e5*1.1; p.atts.push({t, s:'key', q:0, p:k, n: Math.random()<rate[k]+(50-d)*0.004?1:2, m: 8000+Math.random()*20000}); if(d%3===0) p.games.push({g:'detective',t,sc:Math.round(50+ (50-d)*0.8),n:10}); } }, id);
 await pg.evaluate(id=>planGo(id), id); await pg.waitForTimeout(400);
 console.log('snap', await pg.locator('#tsnap').count(), 'kpi', await pg.evaluate(()=>[...document.querySelectorAll('.tskpi b')].map(x=>x.textContent).join(' | ')));
 console.log('weak', await pg.evaluate(()=>document.querySelector('.tswarn').innerText.replace(/\n/g,' / ')));
 await pg.locator('#tsnap').screenshot({path:`ts_${tag}.png`});
 await pg.emulateMedia({media:'print'}); await pg.evaluate(()=>document.documentElement.classList.add('tsprint')); await pg.screenshot({path:`ts_print_${tag}.png`}); await pg.evaluate(()=>document.documentElement.classList.remove('tsprint')); await pg.emulateMedia({media:'screen'});
 const tb = pg.locator('[data-tsg]').first(); if (await tb.count()) { await tb.click(); await pg.waitForTimeout(300); console.log('practice ->', await pg.evaluate(()=>V.view+'/'+GM.id)); }
 console.log('ERRS', e); await b.close();})();
