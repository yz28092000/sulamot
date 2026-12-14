const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1300, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'דוד'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); startStory(Object.keys(STORY).find(k => STORY[k].lvl === 2)); }); await pg.waitForTimeout(600);
  console.log(tag, 'empty:', (await pg.locator('#rrbox').innerText()).replace(/\s+/g, ' ').slice(0, 90));
  for (const [r, gap] of [[1, 420], [2, 330], [3, 250]]) {
    await pg.click('[data-rrgo]'); await pg.waitForTimeout(4300);
    for (let k = 0; k < 30; k++) { await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(gap); }
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
    console.log(tag, 'after', r, (await pg.locator('#rrbox').innerText()).replace(/\s+/g, ' ').slice(-110));
    const c = await pg.locator('[data-rrgo]').count(); if (!c) break;
    await pg.evaluate(() => { const c = document.getElementById('rdxclose'); if (c) c.click(); }); await pg.waitForTimeout(200);
  }
  await pg.locator('#rrbox').scrollIntoViewIfNeeded(); await pg.locator('#rrbox').screenshot({ path: `/tmp/rr_${tag}.png` });
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
