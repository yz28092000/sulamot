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
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); P[curId].level = 3; }); await pg.waitForTimeout(300);
  for (const lv of (tag === 'd' ? [0, 1, 2, 3, 4] : [2, 3])) {
    await pg.evaluate(lv => { P[curId].level = lv + 1; P[curId].glv = {}; gmOpen('battle'); GM.ex.lv = lv; gmIntro(); }, lv); await pg.waitForTimeout(200);
    await pg.click('#gstart'); await pg.waitForTimeout(500);
    const it = await pg.evaluate(() => GM.items[GM.i].e);
    const good = it.findIndex(o => o.ok) + 1, bad = it.map((o, i) => o.ok ? 0 : i + 1).filter(Boolean);
    let shotGood = false, shotBoom = false;
    for (let k = 0; k < 120; k++) {
      if (await pg.locator('#arfb button').count()) break; if (k === 0) console.log(tag, 'lv', lv, 'stage', await pg.evaluate(() => GM.ex.lv)); if (k === 14) await pg.screenshot({ path: `/tmp/bt_mid_${tag}${lv}.png` });
      if (!shotGood && k > 6) { await pg.keyboard.press(String(good)); shotGood = true; await pg.waitForTimeout(250); if (lv === 2 && tag === 'd') await pg.screenshot({ path: '/tmp/bt_shield.png' }); }
      for (const n of bad) await pg.keyboard.press(String(n));
      await pg.waitForTimeout(160);
      if (!shotBoom && shotGood && await pg.evaluate(() => document.querySelector('#btsc').textContent.includes('פוצצתם 1'))) { shotBoom = true; await pg.waitForTimeout(120); await pg.screenshot({ path: `/tmp/bt_boom_${tag}${lv}.png` }); }
      await pg.waitForTimeout(240);
    }
    console.log(tag, 'lv', lv, (await pg.locator('#btsc').innerText()), '| fb', (await pg.locator('#arfb').innerText()).replace(/\s+/g, ' ').slice(0, 120));
    await pg.screenshot({ path: `/tmp/bt_end_${tag}${lv}.png` });
  }
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
