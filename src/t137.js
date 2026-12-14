const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1100, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'דוד'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); go('wpick'); }); await pg.waitForTimeout(500);
  await pg.locator('[data-wizgo]').scrollIntoViewIfNeeded(); if (tag === 'd') await pg.screenshot({ path: '/tmp/wz_link.png' });
  await pg.click('[data-wizgo]'); await pg.waitForTimeout(300);
  await pg.click('[data-wizt="טיול שהייתי בו"]'); await pg.click('#wiznext'); await pg.waitForTimeout(200);
  const P1 = { who: 'אני ואבא', where: 'בגליל', when: 'בחופש', what: 'הלכנו בנחל', prob: 'ירד גשם', how: 'חזרנו רטובים', feel: 'שמחתי מאוד' };
  for (const k in P1) await pg.fill(`[data-wizp="${k}"]`, P1[k]);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/wz_plan.png', fullPage: true });
  await pg.click('#wiznext'); await pg.waitForTimeout(200);
  await pg.click('[data-wizg="s5"]'); await pg.click('[data-wizg="conn"]'); await pg.click('#wiznext'); await pg.waitForTimeout(200);
  await pg.fill('#wiztext', 'בחופש הלכתי עם אבא לטיול בגליל. הלכנו בנחל ושמענו ציפורים. פתאום ירד גשם חזק. רצנו מהר אבל נרטבנו. חזרנו הביתה רטובים. שמחתי מאוד כי היה טיול מיוחד.'); await pg.waitForTimeout(300);
  console.log(tag, 'goals', await pg.locator('#wizgl').innerText().then(t => t.replace(/\n/g, ' | ')), '|', await pg.locator('#wizcnt').innerText());
  await pg.screenshot({ path: `/tmp/wz_write_${tag}.png`, fullPage: true });
  await pg.click('#wiznext'); await pg.waitForTimeout(200);
  for (const c of ['start', 'mid', 'end', 'reread', 'g_s5']) await pg.check(`[data-wizc="${c}"]`);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/wz_check.png', fullPage: true });
  await pg.click('#wizsend'); await pg.waitForTimeout(300);
  console.log(tag, 'done:', (await pg.locator('.wizdone h2').innerText()), 'writes', await pg.evaluate(() => P[curId].writes.length + ' ' + P[curId].writes.slice(-1)[0].man));
  // teacher review
  await pg.evaluate(() => { const id = curId, w = P[id].writes.slice(-1)[0]; wrevOpen(id, w.t); }); await pg.waitForTimeout(500);
  console.log(tag, 'review has wiz', await pg.locator('.wizrev').count());
  if (tag === 'd') await pg.screenshot({ path: '/tmp/wz_rev.png', fullPage: true });
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
