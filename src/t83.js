const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) errs.push('CSP '+m.text().slice(0,160)); });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'מורה דנה', 'dana' + tag + '@t.com', 'secret1', 'teacher');
  await pg.fill('#tdn', 'נועם ב.'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400);
  await pg.fill('#tdn', 'שירה ל.'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400);
  // seed data for first learner
  await pg.evaluate(() => { var ids = Object.keys(P); var p = P[ids[0]], now = Date.now(); p.aloud = []; for (var i = 0; i < 5; i++) p.aloud.push({ t: now - (40 - i * 8) * PD, s: 'key', sc: -1, acc: .95, n: 40, wpm: 40 + i * 3, pr: i === 0 ? 1 : 0 }); p.reads.push({ t: now - PD, s: 'key', sc: 80 }); persist(ids[0]); });
  await pg.locator('[data-tdplan]').first().click(); await pg.waitForTimeout(500);
  console.log(tag, 'week', (await pg.locator('.weekcard').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  console.log('tools', await pg.locator('#xrpt').count(), await pg.locator('#xwk').count(), 'tasks wk', await pg.evaluate(() => cur().tasks.filter(t => t.wk).map(t => t.k)));
  await pg.click('#xcert'); await pg.fill('#xcertt', 'על קריאת עשרה סיפורים'); await pg.click('#xcertok'); await pg.waitForTimeout(300);
  console.log('certs', await pg.locator('.certlist li').count());
  await pg.click('#xrpt'); await pg.waitForTimeout(400);
  console.log('report', (await pg.locator('.rptbox').innerText()).replace(/\s+/g, ' ').slice(0, 300), '| mail', await pg.locator('#rptsend').count());
  if (tag === 'd') await pg.screenshot({ path: 'x_rpt.png', fullPage: true });
  await pg.click('#rptback'); await pg.waitForTimeout(300); await pg.click('#xwk'); await pg.waitForTimeout(300);
  console.log('lib rows', await pg.locator('.wkrow').count());
  const html = await pg.evaluate(() => wkHTML(STORY[Object.keys(STORY)[0]], 'dict', 3)); fs.writeFileSync('x_wk.html', html);
  await pg.click('#wspback'); await pg.waitForTimeout(300);
  await pg.evaluate(() => go('plan')); await pg.waitForTimeout(300);
  await pg.evaluate(() => go('tdash')); await pg.waitForTimeout(500);
  console.log('pace', (await pg.locator('.pacecard').innerText()).replace(/\s+/g, ' ').slice(0, 260));
  if (tag === 'd') await pg.locator('.pacecard').screenshot({ path: 'x_pace.png' });
  console.log('stickers', await pg.evaluate(() => { curId = Object.keys(P)[0]; return stickHTML(P[curId]).length > 100; }));
  console.log('overflow', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
