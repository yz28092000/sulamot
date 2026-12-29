const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1200, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['דוד', 'משה', 'אהרן']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  await pg.evaluate(() => { const ids = Object.keys(P); P[ids[1]].sec = 'write'; P[ids[2]].sec = 'both'; ids.forEach(id => persist(id)); renderTDash(); }); await pg.waitForTimeout(300);
  console.log(tag, 'tabs', await pg.locator('[data-tdt]').allInnerTexts().then(a => a.join(' | ')));
  await pg.click('[data-tdt="lmt"]'); await pg.waitForTimeout(300);
  console.log(tag, 'rows', await pg.locator('.lmtrow').count(), 'levels', await pg.locator('.lmtlv').count());
  if (tag === 'd') await pg.screenshot({ path: '/tmp/lmt_list.png' });
  await pg.locator('[data-lmto]').nth(3).click(); await pg.waitForTimeout(300);
  console.log(tag, 'items', (await pg.locator('.lmtitems').innerText()).replace(/\n/g, ' | '), '| learners', await pg.locator('[data-lmts]').count());
  await pg.click('[data-lmtall]'); await pg.waitForTimeout(200);
  await pg.locator('.lmtrow.open').screenshot({ path: `/tmp/lmt_open_${tag}.png` });
  await pg.click('[data-lmtsend]'); await pg.waitForTimeout(300);
  console.log(tag, 'msg', await pg.locator('.lmtmsg').innerText());
  // write map
  await pg.click('[data-lmtk="w"]'); await pg.waitForTimeout(200);
  await pg.locator('[data-lmto]').nth(5).click(); await pg.waitForTimeout(200);
  console.log(tag, 'w learners', await pg.locator('[data-lmts]').count(), '| items', (await pg.locator('.lmtitems').innerText()).replace(/\n/g, ' | '));
  await pg.click('[data-lmtall]'); await pg.click('[data-lmtsend]'); await pg.waitForTimeout(300);
  console.log(tag, 'msg2', await pg.locator('.lmtmsg').innerText());
  await pg.click('[data-lmto]'); await pg.waitForTimeout(100);
  console.log(tag, 'tasks', await pg.evaluate(() => Object.keys(P).map(id => P[id].name + ':' + P[id].tasks.length).join(' ')));
  // learner side
  await pg.evaluate(() => { stuScreen(Object.keys(P)[2]); go('sarea'); }); await pg.waitForTimeout(500);
  const strip = await pg.locator('.shmine').count() ? (await pg.locator('.shmine').innerText()).replace(/\s+/g, ' ').slice(0, 300) : 'none';
  console.log(tag, 'learner strip', strip);
  if (tag === 'd') { await pg.locator('.shmine').scrollIntoViewIfNeeded(); await pg.locator('.shmine').screenshot({ path: '/tmp/lmt_strip.png' }); }
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
