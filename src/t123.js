const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  for (const [vw, vh, tag] of [[1100, 850, 'd'], [390, 800, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); let curG = '';
  pg.on('pageerror', e => errs.push(tag + ' ' + curG + ': ' + e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource|supabase|fonts/.test(m.text())) errs.push(tag + ' ' + curG + ' console: ' + m.text().slice(0, 160)); });
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); });
  const ids = await pg.evaluate(() => Object.keys(GAMES));
  const bad = [];
  for (const g of ids) {
    curG = g;
    try {
      await pg.evaluate(g => gmOpen(g), g); await pg.waitForTimeout(150);
      const st = pg.locator('#gstart'); if (await st.count()) await st.click({ timeout: 3000 });
      await pg.waitForTimeout(900);
      // press the first visible answer-ish button, if any, to exercise one step
      const view = await pg.evaluate(() => V.view + '/' + GM.ph);
      const btn = pg.locator('.gpanel button:visible, .stage button:visible').first();
      if (await btn.count()) await btn.click({ timeout: 2000 }).catch(e => bad.push(g + ' click: ' + e.message.split('\n')[0].slice(0, 90)));
      await pg.waitForTimeout(300);
      if (!/gplay/.test(view)) bad.push(g + ' view ' + view);
    } catch (e) { bad.push(g + ': ' + e.message.split('\n')[0].slice(0, 120)); }
    await pg.evaluate(() => { try { speechSynthesis.cancel(); } catch (e) {} go('games'); });
  }
  console.log(tag, 'games', ids.length, 'problems', JSON.stringify(bad, null, 1));
  await pg.close(); }
  console.log('ERRS', JSON.stringify(errs, null, 1)); await b.close(); })();
