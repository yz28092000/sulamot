const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1100, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'דוד'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); }); await pg.waitForTimeout(300);
  for (const lv of (tag === 'd' ? [0, 1, 2, 3, 4] : [2])) {
    await pg.evaluate(lv => { P[curId].level = lv + 1; P[curId].glv = {}; gmOpen('scomb'); GM.ex.lv = lv; gmIntro(); }, lv); await pg.waitForTimeout(200);
    await pg.click('#gstart'); await pg.waitForTimeout(400);
    const st = await pg.evaluate(() => GM.ex.lv + ' n=' + GM.n);
    for (let i = 0; i < 3; i++) {
      const a = await pg.evaluate(() => GM.items[GM.i].a);
      if (i === 0 && lv === 2 && tag === 'd') await pg.screenshot({ path: '/tmp/sc_q.png' });
      await pg.click(`[data-qo="${(a + (i === 1 ? 1 : 0)) % 3}"]`); await pg.waitForTimeout(200);
      if (i === 1) { await pg.click(`[data-qo="${a}"]`); await pg.waitForTimeout(200); }
      if (i === 0 && tag === 'm') await pg.screenshot({ path: '/tmp/sc_m.png' });
      await pg.waitForTimeout(2400);
    }
    console.log(tag, 'lv', lv, st, 'i', await pg.evaluate(() => GM.i), 'sc', await pg.evaluate(() => GM.sc));
  }
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
