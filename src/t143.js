const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['דוד כהן', 'משה לוי', 'אהרן']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  await pg.evaluate(() => {
    const ids = Object.keys(P), D = 864e5, now = Date.now(), y0 = cdYear(now);
    const p = P[ids[0]]; p.sec = 'both'; p.level = 3;
    p.aloud = [{ t: y0 + 5 * D, s: 'key', acc: 0.91, n: 40, wpm: 59, pr: 1 }, { t: now - 50 * D, s: 'key', acc: 0.93, n: 40, wpm: 63 }, { t: now - 10 * D, s: 'key', acc: 0.94, n: 42, wpm: 68, pr: 1 }];
    p.atts = []; ['key', 'rain', 'cat', 'bus', 'tree', 'ball'].forEach((s, i) => { for (let q = 0; q < 4; q++) p.atts.push({ t: (i < 2 ? y0 + (10 + i) * D : now - (20 - i) * D), s, q, p: 'find', n: q === 3 ? 1 : 0 }); });
    p.writes = [{ t: y0 + 12 * D, m: 'dict', acc: 78, n: 20 }, { t: now - 8 * D, m: 'dict', acc: 81, n: 20, rv: { st: 'כתב מסודר', wk: 'ת/ט מתחלפות' } }, { t: now - 3 * D, m: 'free', nb: 1, man: 'wait', n: 0 }];
    p.goals = [{ id: 'g1', m: 'spell', base: 78, target: 90, start: now - 40 * D, by: now + 40 * D, pts: [] }, { id: 'g2', m: 'wcpm', base: 59, target: 75, start: now - 60 * D, by: now + 90 * D, pts: [] }];
    p.tasks = [{ id: 't1', k: 'game', ref: 'scomb', t: now - 10 * D, due: now - 2 * D }, { id: 't2', k: 'read', t: now - 1 * D, due: now + 5 * D }];
    p.reads = [{ t: now - 2 * D, s: 'key', w: 40, ms: 40000 }, { t: now - 100 * D, s: 'rain', w: 30, ms: 30000 }]; p.games = [{ t: now - 1 * D, g: 'scomb', sc: 0.8 }, { t: now - 120 * D, g: 'meteor', sc: 0.5 }];
    const q = P[ids[2]]; q.reads = [{ t: now - 9 * D, s: 'key', w: 30, ms: 30000 }];
    ids.forEach(id => persist(id)); TD.tab = 'stu'; renderTDash();
  });
  await pg.waitForTimeout(500);
  console.log(tag, 'INBOX', (await pg.locator('#ibcard').innerText()).replace(/\s+/g, ' ').slice(0, 900));
  if (tag === 'd') await pg.locator('#ibcard').screenshot({ path: '/tmp/ib.png' });
  await pg.click('[data-ibf="review"]'); await pg.waitForTimeout(200); console.log(tag, 'review rows', await pg.locator('.ibrow').count());
  await pg.click('[data-ibf="all"]'); await pg.waitForTimeout(200);
  // open card from table
  await pg.locator('[data-tdcard]').first().click(); await pg.waitForTimeout(400);
  console.log(tag, 'CARD', (await pg.locator('#main').innerText()).replace(/\s+/g, ' ').slice(0, 700));
  await pg.screenshot({ path: `/tmp/card_${tag}.png`, fullPage: true });
  for (const t of ['read', 'write', 'goals', 'hist']) { await pg.click(`[data-cdt="${t}"]`); await pg.waitForTimeout(250); console.log(tag, t, (await pg.locator('.cdbody').innerText()).replace(/\s+/g, ' ').slice(0, 260)); if (tag === 'd' && t === 'read') await pg.locator('.cdbody').screenshot({ path: '/tmp/card_read.png' }); }
  await pg.click('[data-cdrep="parent"]'); await pg.waitForTimeout(300); console.log(tag, 'PARENT', (await pg.locator('.cdrep').innerText()).replace(/\s+/g, ' '));
  await pg.click('#crback'); await pg.click('[data-cdrep="staff"]'); await pg.waitForTimeout(300); console.log(tag, 'STAFF', (await pg.locator('.cdrep').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  await pg.click('#crback'); await pg.click('#cdback'); await pg.waitForTimeout(300);
  // inbox action: review
  await pg.click('[data-ibf="review"]'); await pg.locator('[data-ibgo]').first().click(); await pg.waitForTimeout(400); console.log(tag, 'after review click view', await pg.evaluate(() => V.view));
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
