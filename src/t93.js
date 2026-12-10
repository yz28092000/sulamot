const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 860 } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('C ' + m.text().slice(0, 140)); });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.request().url().includes('three') ? r.fulfill({ path: 'supabase/three.min.js', contentType: 'application/javascript' }) : r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'מורה', 'r3' + tag + '@t.com', 'secret1', 'teacher');
  await pg.fill('#tdn', 'דוד'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]); await pg.evaluate(id => stuScreen(id), id); await pg.waitForTimeout(400);
  console.log(tag, 'webgl', await pg.evaluate(() => r3GL()));
  for (const g of ['race', 'chase', 'rules']) {
    const ok = await pg.evaluate(g => { if (!GAMES[g]) return 'nogame'; try { gmOpen ? gmOpen(g) : null; } catch (e) {} return 'ok'; }, g);
    // start game through the normal path
    await pg.evaluate(g => { GM.id = g; GM.ex = { lv: 0 }; go('gplay'); }, g).catch(e => console.log('go', e.message));
    await pg.waitForTimeout(500);
    const st = pg.locator('#gstart, button:has-text("מתחילים"), button:has-text("יוצאים לדרך")').first(); if (await st.count()) { await st.click(); }
    await pg.waitForTimeout(4500);
    console.log(' ', g, 'r3', await pg.evaluate(() => !!R3.cur), 'canvas3d', await pg.locator('canvas.r3cv').count(), 'toggle', await pg.locator('.r3tog').count());
    await pg.screenshot({ path: 'r3_' + g + '_' + tag + '.png' });
    if (g === 'race') { await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(3500); await pg.screenshot({ path: 'r3_' + g + '2_' + tag + '.png' }); }
    if (g === 'chase') { await pg.waitForTimeout(4000); await pg.screenshot({ path: 'r3_' + g + '2_' + tag + '.png' }); }
    await pg.evaluate(() => go('games')); await pg.waitForTimeout(400);
    console.log('  after leave r3', await pg.evaluate(() => !!R3.cur));
  }
  await pg.close(); }
  console.log('ERRS', errs.slice(0, 8)); await b.close();
})();
