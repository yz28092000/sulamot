const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) errs.push('CSP '+m.text().slice(0,160)); });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'מורה', 'f' + tag + '@t.com', 'secret1', 'teacher');
  await pg.fill('#tdn', 'נועם ב.'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(500);
  console.log(tag, 'toggles', await pg.locator('.cardtg').count(), 'foldbar', await pg.locator('#foldbar').count());
  await pg.click('[data-fall="1"]'); await pg.waitForTimeout(200);
  await pg.screenshot({ path: 'fold_all_' + tag + '.png', fullPage: true });
  await pg.locator('.cardtg').first().click(); await pg.waitForTimeout(200);
  console.log('first open', await pg.evaluate(() => document.querySelector('section.card[data-fk]').classList.contains('cfold')));
  await pg.reload(); await pg.waitForTimeout(1800);
  console.log('after reload folded', await pg.locator('section.card.cfold').count(), 'of', await pg.locator('section.card[data-fk]').count());
  await pg.click('[data-fall="0"]'); await pg.waitForTimeout(200);
  await pg.locator('[data-tdplan]').first().click(); await pg.waitForTimeout(500);
  console.log('plan toggles', await pg.locator('.cardtg').count());
  await pg.evaluate(() => go('tdash')); await pg.waitForTimeout(300);
  await pg.click('#stugo'); await pg.locator('.stucard').first().click(); await pg.waitForTimeout(400);
  console.log('student: sbbar visible', await pg.locator('.sbbar').isVisible().catch(() => false), 'library toggles', await pg.locator('.cardtg').count());
  await pg.click('#stupvout'); await pg.waitForTimeout(300); console.log('sbbar back', await pg.locator('.sbbar').isVisible());
  console.log('overflow', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
