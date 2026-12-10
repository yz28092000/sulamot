const { chromium } = require('playwright'); const fs = require('fs');
async function mockUp(pg, n, e, p, j) { await pg.evaluate(([n, e, p, j]) => { var db = JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb') || 'null') || { users: [], profiles: [], user_data: [], messages: [], invites: [], sess: null }; var id = 'u-' + Math.random().toString(36).slice(2, 10); db.users.push({ id, email: e, pw: p, meta: { full_name: n, job: j } }); db.profiles.push({ id, email: e, full_name: n, job: j, created_at: new Date().toISOString(), status: 'approved', provider: 'email' }); db.sess = id; Storage.prototype.setItem.call(localStorage, '__mockdb', JSON.stringify(db)); }, [n, e, p, j]); await pg.reload(); await pg.waitForTimeout(1500); }
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8').replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1').replace(/ integrity="sha384-[^"]*"/, ''));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher');
  await pg.waitForTimeout(900); await pg.click('#sbadm'); await pg.waitForTimeout(900); await pg.click('[data-sbt="bk"]'); await pg.waitForTimeout(900);
  console.log('wa card', await pg.locator('#wacard').count(), await pg.locator('[data-wak]').count());
  await pg.uncheck('[data-wak="login"]'); await pg.click('#waf button[type=submit]'); await pg.waitForTimeout(600);
  console.log('msg', await pg.locator('#wamsg').innerText(), await pg.evaluate(() => JSON.stringify(SBX.wa)));
  await pg.locator('#wacard').screenshot({ path: 'wacard.png' });
  console.log('ERRS', errs); await b.close();
})();
