/* the weekly timetable and the reminder that jumps up when a learner's hour comes (block SCHED). SHOT=dir keeps pictures */
const { chromium } = require('playwright'); const fs = require('fs'); const SHOT = process.env.SHOT;
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [], bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1200, 860, 'd'], [390, 800, 'm']]) {
    const cx = await b.newContext({ viewport: { width: vw, height: vh }, timezoneId: 'Asia/Jerusalem' }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    const at = async (d, h) => { await pg.clock.setSystemTime(new Date(`2027-01-0${3 + d}T${h}:00+02:00`)); await pg.evaluate(() => schTick()); await pg.waitForTimeout(500); };
    const pop = () => pg.evaluate(() => { const e = document.getElementById('schpop'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; }); const shot = async n => { if (SHOT) await pg.screenshot({ path: `${SHOT}/sch_${tag}_${n}.png` }); };
    await pg.clock.setSystemTime(new Date('2027-01-03T08:00:00+02:00'));
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(900); await mockUp(pg, 'יצחק', 't@x.co', 'admin12', 'teacher'); await pg.waitForSelector('#tdn');
    for (const n of ['משה', 'דוד']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400); }
    const ids = await pg.evaluate(() => { const o = {}; Object.keys(P).forEach(k => { o[P[k].name] = k; }); P[o['דוד']].days = [2]; persist(o['דוד']); return o; });
    await pg.click('[data-tdt="att"]'); await pg.waitForTimeout(300); await pg.click('#schbox > summary');
    const add = async (d, h, p, n) => { await pg.selectOption('#schd', String(d)); await pg.fill('#schh', h); await pg.selectOption('#schp', p); if (n) await pg.fill('#schnm', n); await pg.click('#schf button[type=submit]'); await pg.waitForTimeout(200); };
    await pg.click('#schf button[type=submit]'); ok(/חסרה שעה/.test(await pg.innerText('#schm')), 'no word about a missing hour');
    await add(0, '10:00', ids['דוד']); await add(0, '09:30', ids['משה']); await add(0, '11:00', '*', 'הדרכה <b>'); await add(2, '09:30', ids['משה']);
    ok(await pg.locator('.schd li').count() === 4, 'list'); ok(/09:30/.test(await pg.locator('.schd li').first().innerText()), 'order'); ok(await pg.locator('.schoff').count() === 1, 'study day note'); await pg.locator('#schbox').scrollIntoViewIfNeeded(); await shot('edit');
    await pg.click('[data-schd]'); await pg.waitForTimeout(300); ok(await pg.locator('.schoff').count() === 0, 'day not added');
    await pg.click('#schtry'); ok(/אמור להיכנס/.test(await pop()), 'no sample'); await pg.click('#schok');
    await at(0, '09:29'); ok(!(await pop()), 'too early'); await at(0, '09:30'); let t = await pop(); ok(/09:30 עכשיו אמור להיכנס: משה/.test(t) && /בשעה 10:00: דוד/.test(t), 'first: ' + t); await shot('pop');
    await at(0, '09:33'); ok(/עברו 3 דקות/.test(await pop()), 'late words'); await pg.click('#schzz'); ok(!(await pop()), 'snooze'); await at(0, '09:35'); ok(!(await pop()), 'snooze too short'); await at(0, '09:39'); ok(/משה/.test(await pop()), 'snooze did not come back');
    await pg.click('#schgo'); await pg.waitForTimeout(500); ok(await pg.evaluate(id => ROLE === 'student' && curId === id, ids['משה']), 'the learner was not opened'); await at(0, '09:41'); ok(!(await pop()), 'came again');
    await at(0, '10:00'); t = await pop(); ok(/דוד/.test(t), 'on the learner screen: ' + t); await shot('stu'); await at(0, '10:21'); ok(!(await pop()), 'did not go away');
    await pg.evaluate(() => { gmOpen('root'); }); await pg.click('#gstart'); await at(0, '11:00'); t = await pop(); ok(/11:00 עכשיו: הדרכה <b>/.test(t), 'words: ' + t); await pg.click('#schok'); await at(0, '11:02'); ok(!(await pop()), 'answered, came again');
    /* the learner who is already in is not announced */ await pg.evaluate(id => { if (GM.id) gmStop(); stuScreen(id); }, ids['משה']); await at(2, '09:30'); ok(!(await pop()), 'announced a learner who is in');
    /* kept on the server and back after a refresh; also at the entrance */ await pg.waitForTimeout(1800); const row = await pg.evaluate(() => (JSON.parse(Storage.prototype.getItem.call(localStorage, '__mockdb')).user_data || []).filter(x => /^slm_sch_/.test(x.k)).length); ok(row === 1, 'not saved on the server');
    await pg.reload(); await pg.waitForTimeout(1500); await at(2, '09:31'); ok(/משה/.test(await pop()), 'after a refresh: ' + await pop()); await pg.evaluate(() => { schHide(); doorGo(); }); await at(2, '09:32'); ok(/משה/.test(await pop()), 'at the entrance: ' + await pop()); await shot('door'); await pg.click('#schok');
    await pg.evaluate(() => { teacherIn(sbTeacher()); }); await pg.waitForTimeout(500); await pg.click('[data-tdt="att"]'); await pg.waitForTimeout(200); await pg.click('#schbox > summary'); await pg.click('#schon'); await at(0, '10:01'); ok(!(await pop()), 'off, but came'); await pg.click('#schon');
    await pg.locator('[data-schx]').first().click(); await pg.locator('[data-schx]').first().click(); await pg.waitForTimeout(200); ok(await pg.locator('.schd li').count() === 3, 'delete'); await cx.close();
  }
  console.log('BAD', JSON.stringify(bad), 'ERRS', JSON.stringify(errs)); await b.close(); })();
