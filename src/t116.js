const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  await pg.evaluate(id => { stuScreen(id); }, id); await pg.waitForTimeout(400);
  await pg.evaluate(() => gmOpen('tfz')); await pg.waitForTimeout(300);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/tfz_intro.png', fullPage: true });
  for (const [m, sk, sz] of [['classic', 'paper', 0], ['riddle', 'wood', 1], ['pic', 'sea', 0], ['spell', 'night', 1], ['root', 'garden', 2], ['secret', 'paper', 0], ['listen', 'sea', 2]]) {
    await pg.evaluate(([m, sk, sz]) => { const c = tfzCfg(); c.m = m; c.sk = sk; c.sz = sz; c.clk = 1; gmOpen('tfz'); }, [m, sk, sz]);
    await pg.click('#gstart'); await pg.waitForTimeout(200);
    const info = await pg.evaluate(() => { const it = GM.items[GM.i]; return { m: it.m, N: it.N, n: it.pl.length, dec: (it.dec || []).length, sec: it.secret || '', boards: GM.n }; });
    console.log(tag, m, JSON.stringify(info));
    // drag-find first word
    const box = async ix => { const e = pg.locator(`[data-ti="${ix}"]`); const bb = await e.boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; };
    await pg.evaluate(() => document.getElementById('tfzg').scrollIntoView({ block: 'center' })); const w0 = await pg.evaluate(() => GM.items[GM.i].pl[0].cells);
    let p = await box(w0[0]), q = await box(w0[w0.length - 1]);
    await pg.mouse.move(...p); await pg.mouse.down(); await pg.mouse.move((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, { steps: 4 }); await pg.mouse.move(...q, { steps: 4 });
    if (m === 'classic' || m === 'spell') await pg.screenshot({ path: `/tmp/tfz_${m}_${tag}_drag.png` });
    await pg.mouse.up(); await pg.waitForTimeout(150);
    console.log('  after drag found', await pg.evaluate(() => GM.items[GM.i].found), (await pg.locator('.tfz .fb').textContent().catch(() => '')).trim());
    // click-click the second word, reversed
    const w1 = await pg.evaluate(() => GM.items[GM.i].pl[1].cells);
    await pg.click(`[data-ti="${w1[w1.length - 1]}"]`); await pg.click(`[data-ti="${w1[0]}"]`); await pg.waitForTimeout(100);
    console.log('  after clicks found', await pg.evaluate(() => GM.items[GM.i].found));
    // a decoy
    const dc = await pg.evaluate(() => (GM.items[GM.i].dec || [])[0]);
    if (dc) { await pg.click(`[data-ti="${dc.cells[0]}"]`); await pg.click(`[data-ti="${dc.cells[dc.cells.length - 1]}"]`); console.log('  decoy msg', (await pg.locator('.tfz .fb').textContent()).trim()); }
    // solve the rest by api
    await pg.evaluate(() => { const it = GM.items[GM.i]; it.pl.filter(x => !x.f).forEach(x => tfzTry(it, x.cells)); });
    await pg.waitForTimeout(100);
    if (m === 'secret') { await pg.screenshot({ path: `/tmp/tfz_secret_${tag}.png`, fullPage: true }); const s = await pg.evaluate(() => GM.items[GM.i].secret); const left = await pg.evaluate(() => tfzLeft(GM.items[GM.i]).map(i => GM.items[GM.i].g[i]).join('')); console.log('  secret', s, 'left letters', left); await pg.fill('#tfzsin', s); await pg.click('#tfzschk'); }
    await pg.screenshot({ path: `/tmp/tfz_${m}_${tag}.png`, fullPage: true });
    console.log('  end', (await pg.locator('.tfz .fb').last().textContent()).trim(), 'sc', await pg.evaluate(() => GM.items[GM.i].sc));
  }
  // full run of classic to finish
  await pg.evaluate(() => { const c = tfzCfg(); c.m = 'classic'; c.sz = 0; gmOpen('tfz'); }); await pg.click('#gstart');
  for (let k = 0; k < 3; k++) { await pg.evaluate(() => { const it = GM.items[GM.i]; it.pl.forEach(x => tfzTry(it, x.cells)); }); await (async () => { const g = pg.locator('#gnext'); if (await g.isVisible().catch(() => false)) await g.click(); else await pg.waitForTimeout(2600); })(); await pg.waitForTimeout(150); }
  console.log(tag, 'final ph', await pg.evaluate(() => GM.ph), 'saved', await pg.evaluate(() => JSON.stringify(cur().games.slice(-1)[0])));
  // listed in games screen
  await pg.evaluate(() => go('games')); await pg.waitForTimeout(300);
  console.log(tag, 'in list', await pg.locator('text=תפזורות').count());
  }
  console.log('ERRS', errs); await b.close(); })();
