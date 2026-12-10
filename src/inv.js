const { chromium } = require('playwright'); const fs=require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const out = process.argv[2] || 'inv_before.json', shots = process.argv[3] || 'b';
(async()=>{ const b=await chromium.launch(); const res={}; const e=[];
 for (const vp of [['d',{width:1280,height:900}],['m',{width:390,height:844}]]) {
 const pg=await b.newPage({viewport:vp[1]}); pg.on('pageerror',x=>e.push(vp[0]+' '+x.message));
 await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
 await pg.goto('file://'+process.cwd()+'/supabase/_test.html');await pg.waitForTimeout(700);
 if (vp[0]==='d') res.content = await pg.evaluate(()=>({ stories: ST.length, qs: ST.reduce((a,s)=>a+(s.q?s.q.length:0),0), games: Object.keys(GAMES).length, ws: Object.keys(WSC).length, lmr: LMAP.r.t.length, lmw: LMAP.w.t.length, rq: RQBANK.length, levels: LEVELS.length, topics: (typeof TOPICS!=='undefined'?TOPICS.length:0), textHash: ST.map(s=>(s.title||'')+(s.text||s.t||'').length).join('|').length }));
 const snap = async (name) => { await pg.waitForTimeout(250); const r = await pg.evaluate(()=>({ view: V.view, btn: document.querySelectorAll('#main button, #main a, #main input, #main select').length, txt: document.getElementById('main').innerText.length, hdr: document.querySelectorAll('#hdr button').length })); res[vp[0]+':'+name]=r; await pg.screenshot({path:`shot_${shots}_${vp[0]}_${name}.png`, fullPage: name==='library'||name==='rpt'||name==='plan'}); };
 await snap('intro');
 await mockUp(pg,'מורה','m3@t.com','secret1','teacher'); await snap('tdash');
 await pg.fill('#tdn','דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); await snap('tdash2');
 const id=await pg.evaluate(()=>Object.keys(P)[0]);
 await pg.evaluate(id=>{ const p=P[id]; p.games=p.games||[]; p.ws=p.ws||[]; const t=Date.now(); for(let i=0;i<8;i++) p.games.push({g:['detective','rhyme','flash','vtime'][i%4],t:t-86400000*i,sc:50+i*6,n:10}); p.ws.push({c:'comp',lv:1,t:t-3600000,sc:80,n:6}); }, id);
 await pg.evaluate(id=>planGo(id), id); await snap('plan');
 await pg.evaluate(()=>go('rpt')); await snap('rpt');
 await pg.evaluate(()=>go('lmap')); await snap('lmap');
 await pg.evaluate(id=>stuScreen(id), id); await snap('library');
 await pg.evaluate(()=>{ const s=ST.find(x=>x.level===1)||ST[0]; startStory(s.id); }).catch(()=>{}); await snap('read');
 await pg.evaluate(()=>go('games')); await snap('games');
 await pg.evaluate(()=>go('worksheets')); await snap('worksheets');
 await pg.evaluate(()=>go('stats')); await snap('stats');
 await pg.close(); }
 res.errs=e; fs.writeFileSync(out, JSON.stringify(res,null,1)); console.log(JSON.stringify(res).slice(0,1500)); await b.close(); })();
