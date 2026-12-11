const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1280, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  const open = async () => { await pg.evaluate(id => planGo(id), id); await pg.waitForTimeout(400); };
  await open(); await pg.screenshot({ path: 'po_' + tag + '.png' });
  console.log(tag, 'cats', (await pg.locator('.plcat').allTextContents()).join(' | '), 'sections', await pg.locator('[data-plsec]').count());
  for (const [label, expect] of [['דוח להורים', 'rpt'], ['תיקיית דפי עבודה', 'wsfolder'], ['מפת הלמידה', 'lmap'], ['עיצוב אותיות', 'lform'], ['הדוח המלא', null], ['דפי עבודה להדפסה', null], ['מטרות', 'plan'], ['הצוות', 'plan']]) {
    await open(); await pg.locator('.pltools [data-pltool]', { hasText: label }).first().click(); await pg.waitForTimeout(500);
    console.log(' ', label, '→', await pg.evaluate(() => V.view + (document.activeElement && document.activeElement.tagName === 'H2' ? ' focus:' + document.activeElement.textContent.slice(0, 20) : '')), expect ? '' : '');
  }
  await open(); console.log(' header keys→steps', await pg.evaluate(() => document.querySelector('header').innerText.replace(/\s+/g, ' ').match(/\d+ שלבים/)));
  await pg.evaluate(id => stuScreen(id), id); await pg.waitForTimeout(400);
  console.log(' student nav', await pg.evaluate(() => [...document.querySelectorAll('header .nav button')].map(x => x.innerText.trim()).join(' | ')));
  await pg.evaluate(() => { go('games'); }); await pg.waitForTimeout(300);
  console.log(' read games', (await pg.locator('.gribbon').allTextContents()).join(' | '));
  await pg.evaluate(() => { SEC = 'write'; go('games'); }); await pg.waitForTimeout(300);
  console.log(' write games', (await pg.locator('.gribbon').allTextContents()).join(' | '));
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
