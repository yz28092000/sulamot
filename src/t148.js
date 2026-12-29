// what every user did and where they stopped: recording on a teacher and a student, privacy of labels, and the admin screens
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const D = '/tmp/t148'; fs.mkdirSync(D, { recursive: true }); const b = await chromium.launch(), errs = [], bad = [];
  for (const [vw, vh, tag] of [[1200, 900, 'd'], [390, 844, 'm']]) {
    const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => { if (!/boom/.test(e.message)) errs.push(tag + ' ' + e.message + (e.stack || '').split('\n')[1]); });
    await pg.addInitScript(() => { window.__autoApprove = true; window.__ulgNoKeep = 1; });
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(1500);
    await mockUp(pg, 'רבקה לוי', 'm@t.com', 'secret1', 'teacher'); await pg.evaluate(() => teacherIn(sbTeacher())); await pg.waitForTimeout(700);
    await pg.fill('#tdn', 'אביגדור'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(900);
    for (const t of ['grp', 'stu']) { await pg.click(`[data-tdt=${t}]`); await pg.waitForTimeout(700); }
    await pg.getByText('אביגדור', { exact: false }).first().click().catch(() => {}); await pg.waitForTimeout(600);
    // the learner's own screen
    await pg.evaluate(() => { const id = Object.keys(P)[0]; planGo(id); stuScreen(id); }); await pg.waitForTimeout(900);
    await pg.evaluate(() => { startStory(ST.find(x => x.lvl === 1).id); }); await pg.waitForTimeout(900); await pg.evaluate(() => go('ask')); await pg.waitForTimeout(800); await pg.locator('.opt').first().click(); await pg.waitForTimeout(600);
    await pg.evaluate(() => go('games')); await pg.waitForTimeout(700); await pg.evaluate(() => { gmOpen('detective'); gmIntro(); }); await pg.waitForTimeout(800); await pg.click('#gstart'); await pg.waitForTimeout(900);
    await pg.evaluate(() => { setTimeout(() => { throw new Error('boom test'); }, 0); }); await pg.waitForTimeout(200);
    await pg.evaluate(() => go('games')); await pg.waitForTimeout(700); await pg.evaluate(() => { ulgEnd(true); return ulgFlush(); }); await pg.waitForTimeout(400);
    const rows = await pg.evaluate(() => JSON.parse(LSO.get.call(localStorage, '__mockdb')).usage_log || []);
    console.log(tag, rows.length, rows.map(r => [r.role, r.view, r.detail, r.pos, r.ms, r.n, r.done ? 'done' : '', (r.acts || []).map(a => a.e ? 'ERR ' + a.e : a.l + (a.c ? 'x' + a.c : '')).join('>')].filter(Boolean).join(' ')).join('\n   '));
    const j = JSON.stringify(rows); if (/אביגדור|רבקה|m@t/.test(j)) bad.push(tag + ' a name was recorded'); if (!rows.some(r => r.view === 'gplay' && /שלב/.test(r.pos || ''))) bad.push(tag + ' no position'); if (!/boom/.test(j)) bad.push(tag + ' no error row'); if (!rows.some(r => r.lr)) bad.push(tag + ' no learner');
    // many sessions, then the admin
    await pg.evaluate(() => { const db = JSON.parse(LSO.get.call(localStorage, '__mockdb')), R = db.usage_log.slice(); for (let k = 1; k < 6; k++) R.forEach(r => db.usage_log.push(Object.assign({}, r, { sid: 'copy00' + k, ct: new Date(+new Date(r.ct) - k * 864e5).toISOString() }))); LSO.set.call(localStorage, '__mockdb', JSON.stringify(db)); });
    await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.evaluate(() => { SB.admTab = 'use'; go('sbadmin'); }); await pg.waitForTimeout(1800);
    if (await pg.locator('[data-ula]').count() !== 3) bad.push(tag + ' sub tabs'); await pg.screenshot({ path: `${D}/${tag}_ov.png`, fullPage: true });
    await pg.click('[data-ula=stop]'); await pg.waitForTimeout(900); await pg.screenshot({ path: `${D}/${tag}_stop.png`, fullPage: true }); console.log((await pg.locator('.ulafind').innerText().catch(() => 'none')).replace(/\n+/g, ' / '));
    await pg.click('[data-ula=who]'); await pg.waitForTimeout(500); await pg.screenshot({ path: `${D}/${tag}_who.png`, fullPage: true }); await pg.locator('[data-ulaw]').first().click(); await pg.waitForTimeout(500); if (!(await pg.locator('.ulapath li').count())) bad.push(tag + ' no path'); await pg.screenshot({ path: `${D}/${tag}_one.png`, fullPage: true });
    const w = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) bad.push(tag + ' wide ' + w); await pg.click('[data-ula=ov]'); await pg.close(); }
  console.log('BAD', bad, 'ERRS', JSON.stringify(errs)); await b.close(); })();
