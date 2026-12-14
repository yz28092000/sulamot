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
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); startStory('key'); }); await pg.waitForTimeout(600);
  console.log(tag, 'keys', await pg.evaluate(() => thKeys(STORY.key).map(k => k.show).join(',')), '|', await pg.evaluate(() => STORY.key.s.join(' ').slice(0, 160)));
  await pg.fill('#thin', 'אני חושב שהילד יאבד משהו'); await pg.click('[data-thsave]'); await pg.waitForTimeout(200);
  await pg.fill('#thin', 'הכול ברור'); await pg.click('[data-thsave]'); await pg.waitForTimeout(200);
  await pg.click('[data-thw="למה"]'); await pg.type('#thin', 'יוסי שכח את המפתח?'); await pg.click('[data-thsave]'); await pg.waitForTimeout(200);
  await pg.fill('#thin', 'יוסי חיפש את המפתח ובסוף מצא אותו'); await pg.click('[data-thsave]'); await pg.waitForTimeout(300);
  await pg.click('[data-thok="part"]'); await pg.waitForTimeout(200);
  console.log(tag, (await pg.locator('#thbox .thfb').innerText()).replace(/\s+/g, ' '));
  console.log(tag, 'saved', await pg.evaluate(() => JSON.stringify(P[curId].think.key)));
  await pg.locator('#thbox').scrollIntoViewIfNeeded(); await pg.locator('#thbox').screenshot({ path: `/tmp/th_${tag}.png` });
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
