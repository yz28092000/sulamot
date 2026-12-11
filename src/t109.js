const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 }, acceptDownloads: true }); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js', r => r.fulfill({ path: '/tmp/pdfj/node_modules/html2canvas/dist/html2canvas.min.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  await pg.evaluate(id => stuScreen(id), id); await pg.waitForTimeout(400);
  /* two worksheets done and checked */
  for (const cat of ['comp', 'vr']) {
    await pg.evaluate(cat => { wsOpen(cat, 2); }, cat); await pg.waitForTimeout(400);
    await pg.evaluate(() => { wsFlat().forEach((f, g) => { const it = f.it; if (it.t === 'mc') WS.ans[g] = it.a; else if (it.t === 'multi') WS.ans[g] = it.a.slice(); else if (it.t === 'fill') WS.ans[g] = it.a[0]; else if (it.t === 'open') WS.ans[g] = 'תשובה פתוחה של התלמיד'; else if (it.t === 'order') WS.ans[g] = it.o.map((x, i) => i + 1); else if (it.t === 'match') WS.ans[g] = it.a.slice(); }); WS.warned = true; wsCheck(); });
    await pg.waitForTimeout(300);
  }
  console.log(tag, 'wsf', await pg.evaluate(id => P[id].wsf.length + ' ' + P[id].wsf.map(x => x.c + ':' + x.sc).join(','), id));
  await pg.evaluate(() => go('worksheets')); await pg.waitForTimeout(300);
  console.log(' bank btn', await pg.locator('.wsfgo').textContent());
  await pg.click('.wsfgo'); await pg.waitForTimeout(400);
  console.log(' items', await pg.locator('.wsfit').count());
  await pg.click('[data-wsfv] >> nth=0'); await pg.waitForTimeout(300);
  console.log(' preview marks', await pg.locator('.wsfprev .res').count(), 'ua', await pg.locator('.wsfprev .ua, .wsfprev .op.u').count());
  await pg.screenshot({ path: 'wf_' + tag + '.png', fullPage: true });
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 30000 }).catch(() => null), pg.click('[data-wsfd] >> nth=0')]);
  console.log(' pdf', dl ? dl.suggestedFilename() : 'none', dl ? fs.statSync(await dl.path()).size : 0);
  await pg.click('#stupvout'); await pg.waitForTimeout(300); await pg.evaluate(id => planGo(id), id); await pg.waitForTimeout(400);
  await pg.locator('.pltools [data-pltool]', { hasText: 'תיקיית דפי עבודה' }).click(); await pg.waitForTimeout(400);
  await pg.check('#wsfall'); await pg.waitForTimeout(200); await pg.fill('#wsfto', 'parent@example.com'); await pg.click('#wsfsend'); await pg.waitForTimeout(12000);
  console.log(' mail', await pg.evaluate(() => { const m = (window.__mailer || []).filter(x => x.kind === 'ws')[0]; return m ? m.to + ' files ' + m.files.length + ' ' + m.files.map(f => f.name + ':' + f.data.length).join(' ') : 'none'; }), await pg.textContent('#wsfmsg'));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
