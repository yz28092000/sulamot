const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [w, h, tag] of [[1100, 900, 'd'], [390, 844, 'm']]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errs.push(e.message));
    await pg.route(/fonts\.googleapis|jsdelivr/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/new.html'); await pg.waitForTimeout(1200);
    console.log(tag, 'intro items', await pg.locator('#wnew li').count());
    await pg.locator('#wnew').screenshot({ path: `/tmp/wnew_${tag}.png` });
    // expired: move clock 2 days ahead
    const n = await pg.evaluate(() => { const r = Date.now; Date.now = () => r() + 3 * 86400000; const k = wnewList().length; Date.now = r; return k; });
    console.log(tag, 'after 3 days', n);
    await pg.click('#wnewx'); await pg.waitForTimeout(200);
    await pg.reload(); await pg.waitForTimeout(1200);
    console.log(tag, 'after close', await pg.locator('#wnew').count());
  }
  console.log('ERRS', errs); await b.close(); })();
