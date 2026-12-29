const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1100, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'דוד'); await pg.click('[data-tds="write"]'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  // learner writes in the notebook (copy) and also a free text, both marked done without camera
  for (const mode of ['copy', 'free']) {
    await pg.evaluate(([id, mode]) => { stuScreen(id); W.sid = ST[0].id; W.mode = mode; W.nb = true; W.board = false; wStart(); }, [id, mode]); await pg.waitForTimeout(400);
    if (mode === 'copy') await pg.screenshot({ path: '/tmp/wman_btn.png', fullPage: false });
    await pg.click('#wnbman'); await pg.waitForTimeout(300);
    console.log(mode, 'view', await pg.evaluate(() => V.view), (await pg.locator('.wmandone h1').innerText()));
  }
  console.log('records', await pg.evaluate(id => JSON.stringify(P[id].writes.map(w => ({ m: w.m, man: w.man, n: w.n, seg: (w.seg || '').length }))), id));
  // teacher dashboard shows the waiting list
  await pg.evaluate(() => { if (typeof stuScreenEnd === 'function') stuScreenEnd(); curId = null; TD.tab = 'stu'; go('tdash'); }); await pg.waitForTimeout(400);
  console.log('waiting card', (await pg.locator('.wrevcard h2').innerText()), 'items', await pg.locator('[data-wrevopen]').count());
  await pg.locator('.wrevcard').screenshot({ path: '/tmp/wrev_card.png' });
  // review the copy exercise
  await pg.locator('[data-wrevopen]').first().click(); await pg.waitForTimeout(300);
  await pg.click('[data-wro="1"]'); await pg.click('[data-wro="3"]'); await pg.click('[data-wro="3"]');
  await pg.click('[data-wrk="letters"][data-wrv="str"]'); await pg.click('[data-wrk="spacing"][data-wrv="work"]'); await pg.click('[data-wrk="effort"][data-wrv="str"]');
  await pg.fill('#wrst', 'אותיות ברורות ויפות, כתב מסודר'); await pg.fill('#wrwk', 'להשאיר רווח בין מילה למילה');
  await pg.screenshot({ path: '/tmp/wrev_form.png', fullPage: true });
  await pg.click('#wrsave'); await pg.waitForTimeout(300);
  // review the free one with numbers
  await pg.locator('[data-wrevopen]').first().click(); await pg.waitForTimeout(300);
  await pg.fill('#wrnw', '40'); await pg.dispatchEvent('#wrnw', 'change'); await pg.fill('#wrns', '6'); await pg.dispatchEvent('#wrns', 'change');
  await pg.click('[data-wrk="line"][data-wrv="work"]'); await pg.fill('#wrst', 'רעיונות יפים'); await pg.click('#wrsave'); await pg.waitForTimeout(300);
  console.log('after review', await pg.evaluate(id => JSON.stringify(P[id].writes.map(w => ({ man: w.man, acc: w.acc, sp: w.sp, mi: w.mi, w: w.w, hw: w.hw, hs: w.hs, ts: w.ts, tw: w.tw }))), id));
  console.log('waiting left', await pg.locator('[data-wrevopen]').count(), 'errs notebook', await pg.evaluate(id => Object.keys(P[id].errs || {}).join(','), id));
  // the writing report
  await pg.evaluate(id => { curId = id; SEC = 'write'; V.period = 'a'; go('wstats'); }, id); await pg.waitForTimeout(400);
  console.log('view', await pg.evaluate(() => V.view + ' ' + curId + ' ' + document.querySelectorAll('main h2').length + ' ' + [...document.querySelectorAll('main h2')].map(x=>x.textContent).join('/')), errs);
  console.log('report', (await pg.locator('.wrevrep').innerText()).replace(/\s+/g, ' ').slice(0, 300));
  console.log('practice', (await pg.locator('section.card:has(h2:text("מה כדאי לתרגל"))').innerText()).replace(/\s+/g, ' ').slice(0, 300));
  await pg.locator('.wrevrep').screenshot({ path: '/tmp/wrev_rep.png' });
  await pg.evaluate(id => { stuScreen(id); go('sarea'); }, id); await pg.waitForTimeout(600); console.log('learner card', (await pg.locator('.wrevme').innerText()).replace(/\s+/g, ' ')); await pg.locator('.wrevme').screenshot({ path: '/tmp/wrev_me.png' });
  console.log('ERRS', errs); await b.close(); })();
