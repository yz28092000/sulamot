const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  // a teacher with two learners
  await mockUp(pg, 'משה', 'moshe@x.com', 'pass12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['אבי', 'בני']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  const tid = await pg.evaluate(() => SB.user.id), pids = await pg.evaluate(() => Object.keys(P));
  await pg.evaluate(() => sbFlush && sbFlush()); await pg.waitForTimeout(800);
  // turn MT on directly as data (admin would do it)
  await pg.evaluate(() => { var db = JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')); db.app_config = [{ key: 'mt', value: { on: true, items: [] } }]; Storage.prototype.setItem.call(localStorage, '__mockdb', JSON.stringify(db)); });
  await pg.evaluate(() => new Promise(r => mtLoad(r)));
  console.log('teacher no grant', await pg.evaluate(() => mtCan()));
  // admin
  await pg.evaluate(() => SB.cli.auth.signOut()); await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(500);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { SB.admTab = 'mt'; go('sbadmin'); }); await pg.waitForTimeout(1200);
  await pg.screenshot({ path: '/tmp/mt_adm.png', fullPage: true });
  await pg.check(`[data-mtacc="${tid}"]`); await pg.waitForTimeout(500);
  await pg.click(`[data-mtopen="${tid}"]`); await pg.waitForTimeout(300);
  await pg.check(`[data-mtlrn="${tid}:${pids[0]}"]`); await pg.waitForTimeout(500);
  await pg.screenshot({ path: '/tmp/mt_adm2.png', fullPage: true });
  console.log('cfg', await pg.evaluate(() => JSON.stringify({ acc: MT.cfg.acc, lrn: MT.cfg.lrn, on: MT.cfg.on })));
  // back to the teacher
  await pg.evaluate(() => { var db = JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')); db.sess = db.users.find(u => u.email === 'moshe@x.com').id; Storage.prototype.setItem.call(localStorage, '__mockdb', JSON.stringify(db)); });
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(1500);
  await pg.evaluate(() => new Promise(r => mtLoad(r)));
  console.log('teacher granted', await pg.evaluate(() => mtCan()), await pg.evaluate(() => SB.admin));
  for (const id of pids) { const r = await pg.evaluate(id => { var o = { R: ROLE, S: STU, c: curId }; ROLE = 'student'; STU = { pid: id }; curId = id; var v = mtCan(); ROLE = o.R; STU = o.S; curId = o.c; return v; }, id); console.log('learner', id, r); }
  console.log('ERRS', errs); await b.close();
})();
