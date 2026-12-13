const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1100, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  for (const L of [1, 2, 3, 4, 5]) {
    const r = await pg.evaluate(([id, L]) => { const p = P[id]; p.level = L; curId = id; const a = lmNext(p, 'r'), b = lmNext(p, 'w'); return [a && a.n + ' (רמה ' + lmLv(a) + ')', b && b.n + ' (רמה ' + lmLv(b) + ')']; }, [id, L]);
    console.log('level', L, 'reading next:', r[0], '| writing next:', r[1]);
  }
  console.log('reading per level', await pg.evaluate(() => JSON.stringify([1,2,3,4,5].map(l => LMAP.r.t.filter(t => lmLv(t) === l).length))), 'writing', await pg.evaluate(() => JSON.stringify([1,2,3,4,5].map(l => LMAP.w.t.filter(t => lmLv(t) === l).length))));
  await pg.evaluate(id => { P[id].level = 3; curId = id; go('lmap'); }, id); await pg.waitForTimeout(300);
  await pg.screenshot({ path: '/tmp/lmap.png', fullPage: true });
  console.log('headers', (await pg.locator('.lmstage th').allInnerTexts()).join(' / '));
  console.log('ERRS', errs); await b.close(); })();
