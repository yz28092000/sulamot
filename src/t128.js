const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'משה', 'moshe@x.com', 'pass12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'אבי'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400);
  await pg.evaluate(() => { sbFlush && sbFlush(); }); await pg.waitForTimeout(600);
  const before = await pg.evaluate(() => JSON.stringify(JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')).user_data.map(r => r.k)));
  await pg.evaluate(() => { teacherOut(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => go('slogin')); await pg.waitForTimeout(300);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/gst1.png' }); else await pg.screenshot({ path: '/tmp/gst1m.png', fullPage: true });
  await pg.click('[data-gst="read"]'); await pg.waitForTimeout(600);
  console.log(tag, 'view', await pg.evaluate(() => V.view + ' ' + ROLE + ' ' + curId + ' ' + cur().name));
  // do something that saves
  await pg.evaluate(() => { cur().reads.push({ t: Date.now(), id: 'x', sc: 90 }); persist(curId); lsWrite(); }); await pg.waitForTimeout(900);
  await pg.evaluate(() => { sbFlush && sbFlush(); }); await pg.waitForTimeout(600);
  const after = await pg.evaluate(() => JSON.stringify(JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')).user_data.map(r => r.k)));
  const lsHasGuest = await pg.evaluate(() => Object.keys(localStorage).some(k => /gst/.test(localStorage.getItem(k) || '')));
  console.log(tag, 'db', before, after, after.indexOf('gst') < 0, 'ls guest', lsHasGuest, 'stu saved', await pg.evaluate(() => lsGet('slm_stu')));
  await pg.click('[data-a="switch"]'); await pg.waitForTimeout(400);
  console.log(tag, 'after exit', await pg.evaluate(() => V.view + ' guests ' + Object.keys(P).filter(isGuest).length));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
