const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const as = async (pg, email) => { await pg.evaluate(e => { const db = JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')); db.sess = db.users.find(u => u.email === e).id; Storage.prototype.setItem.call(localStorage, '__mockdb', JSON.stringify(db)); Object.keys(localStorage).filter(k => /^(kx-|slm_)/.test(k)).forEach(k => Storage.prototype.removeItem.call(localStorage, k)); }, email); await pg.reload(); await pg.waitForTimeout(1500); };
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1200, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  // the admin account exists first
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher');
  // a teacher with two learners joins the institution
  await mockUp(pg, 'משה כהן', 'moshe@example.com', 'pass1234', 'teacher'); await pg.waitForTimeout(500);
  for (const n of ['דוד', 'אהרן']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  await pg.evaluate(() => { const ids = Object.keys(P); P[ids[0]].cls = 'ג׳1'; P[ids[0]].reads = [{ t: Date.now() - 864e5, s: ST[0].id, ms: 60000, w: 40 }]; P[ids[0]].att = [{ t: Date.now() - 864e5, s: 'r' }, { t: Date.now(), s: 'r' }]; P[ids[1]].cls = 'ג׳2'; ids.forEach(i => persist(i)); });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { meTab('inst'); }); await pg.waitForTimeout(800);
  console.log('acc view', await pg.evaluate(() => V.view + ' ' + TD.tab + ' ' + !!document.getElementById('instacc') + ' SB.on=' + SB.on + ' user=' + !!SB.user), errs); await pg.fill('#instaccn', 'תלמוד תורה אור'); await pg.selectOption('#instaccr', 'staff'); await pg.click('#instaccf button[type=submit]'); await pg.waitForTimeout(600);
  console.log('teacher institutions:', (await pg.locator('.instlist').innerText()).replace(/\s+/g, ' '));
  console.log('teacher has no institution tab:', await pg.locator('[data-tdt="inst"]').count() === 0);
  // a principal registers the same institution and a second one
  await mockUp(pg, 'הרב שמעון', 'rav@example.com', 'pass1234', 'principal'); await pg.waitForTimeout(500);
  console.log('principal tab first:', await pg.evaluate(() => TD.tab), await pg.locator('[data-tdt="inst"]').count());
  await pg.evaluate(() => { meTab('inst'); }); await pg.waitForTimeout(800);
  for (const n of ['תלמוד תורה אור', 'ישיבת הנוער']) { await pg.fill('#instaccn', n); await pg.selectOption('#instaccr', 'principal'); await pg.click('#instaccf button[type=submit]'); await pg.waitForTimeout(600); }
  console.log('principal institutions:', (await pg.locator('.instlist').innerText()).replace(/\s+/g, ' '));
  await pg.evaluate(() => { TD.tab = 'inst'; renderTDash(); }); await pg.waitForTimeout(500);
  console.log('waiting text:', (await pg.locator('#admbody').innerText()).replace(/\s+/g, ' ').slice(0, 120));
  // the admin approves
  await as(pg, 'yz28092000@gmail.com'); await pg.evaluate(() => { SB.admTab = 'ov'; go('sbadmin'); }); await pg.waitForTimeout(1500);
  console.log('admin sees:', (await pg.locator('.instadm').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  await pg.locator('.instadm').screenshot({ path: '/tmp/inst_admin.png' });
  await pg.locator('[data-instyes]').first().click(); await pg.waitForTimeout(1200);
  console.log('after approve:', (await pg.locator('.instadm').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  // the principal sees the institution
  await as(pg, 'rav@example.com'); await pg.evaluate(() => { go('tdash'); }); await pg.waitForTimeout(1500);
  console.log('principal tab now:', await pg.evaluate(() => TD.tab));
  console.log('overview:', (await pg.locator('#admbody').innerText()).replace(/\s+/g, ' ').slice(0, 400));
  await pg.screenshot({ path: '/tmp/inst_ov.png', fullPage: true });
  for (const t of ['staff', 'lrn', 'att', 'rep']) { await pg.click(`[data-instt="${t}"]`); await pg.waitForTimeout(400); console.log(t, (await pg.locator('#admbody').innerText()).replace(/\s+/g, ' ').slice(0, 260)); if (t === 'lrn') await pg.screenshot({ path: '/tmp/inst_lrn.png', fullPage: true }); }
  // the learners report, read only, and back
  await pg.click('[data-instt="lrn"]'); await pg.waitForTimeout(300); await pg.locator('[data-instv]').first().click(); await pg.waitForTimeout(600);
  console.log('report view:', await pg.evaluate(() => V.view + ' ro=' + SB.ro + ' ' + SB.roWho));
  await pg.evaluate(() => sbViewEnd()); await pg.waitForTimeout(600);
  console.log('back:', await pg.evaluate(() => V.view + ' ' + TD.tab), 'own learners intact', await pg.evaluate(() => Object.keys(P).length));
  // a principal still has the ladders: can add own learner
  await pg.click('[data-tdt="stu"]'); await pg.waitForTimeout(300); console.log('own learners tab ok:', await pg.locator('#tdn').count());
  // CSV
  await pg.click('[data-tdt="inst"]'); await pg.waitForTimeout(300); await pg.click('[data-instt="rep"]'); await pg.evaluate(() => { window.__saved = []; saveFile = (n, d) => window.__saved.push(n + ' ' + String(d).slice(0, 120)); });
  await pg.click('#instcsv'); await pg.click('#instattcsv'); await pg.click('#insthtml'); console.log('saved', JSON.stringify(await pg.evaluate(() => window.__saved)).slice(0, 500));
  // the join form fields
  await pg.evaluate(() => { const d = document.createElement('div'); d.id = 'tj'; document.body.appendChild(d); d.innerHTML = instFieldsHTML(true, ['']); instFieldsBind(d, () => true); });
  await pg.click('#tj #instadd'); await pg.fill('#tj .instin >> nth=0', 'תלמוד תורה אור'); await pg.fill('#tj .instin >> nth=1', 'בית יעקב'); console.log('join form reads', JSON.stringify(await pg.evaluate(() => instFieldsRead(document.getElementById('tj')))));
  console.log('ERRS', errs); await b.close(); })();
