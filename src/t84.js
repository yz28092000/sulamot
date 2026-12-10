const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'מורה', 'w' + tag + '@t.com', 'secret1', 'teacher');
  await pg.click('#wspgo2'); await pg.waitForTimeout(400);
  console.log(tag, 'cats', await pg.locator('.wspcat').count(), 'sheets', await pg.locator('.wspsh').count());
  if (tag === 'd') await pg.screenshot({ path: 'x_wsp.png', fullPage: false });
  const sizes = await pg.evaluate(() => [wsSheetHTML('sp', 1, 1, false).length, wsSheetHTML('wx', 5, 30, true).length, wsBundle('spell', 3, 1, 10, false).length, wsSheetHTML('sp',1,1,false) === wsSheetHTML('sp',1,1,false)]);
  console.log('sizes', sizes);
  fs.writeFileSync('x_sheet.html', await pg.evaluate(() => wsSheetHTML('sp', 2, 3, false)));
  await pg.click('#wspnext'); console.log('page2', await pg.locator('.wspsh b').first().innerText());
  await pg.click('[data-wpc="lib"]'); console.log('lib rows', await pg.locator('.wkrow').count());
  await pg.click('[data-wpg="read"]'); console.log('read cats', await pg.locator('.wspcat').count());
  // learner bank entry
  await pg.evaluate(() => go('tdash')); await pg.fill('#tdn', 'נועם'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { curId = Object.keys(P)[0]; SEC = 'write'; go('worksheets'); }); await pg.waitForTimeout(300);
  console.log('bank entry', await pg.locator('#wspgo').count());
  console.log('overflow', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
