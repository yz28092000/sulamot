/* the mapping test: one test for a ladder, a different level in every subject; the tasks, library, games and worksheets follow it */
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [], bad = [], OUT = process.env.OUT || '/tmp'; const ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['דוד כהן', 'משה לוי']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  const shot = n => pg.screenshot({ path: `${OUT}/pd_${tag}_${n}.png`, fullPage: true });
  const wide = async n => ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ' wide ' + n);
  /* every question of the bank: distinct options, a right answer */
  if (tag === 'd') { const B = await pg.evaluate(() => { const o = []; const p = P[Object.keys(P)[0]]; curId = Object.keys(P)[0]; for (const lad of ['r', 'w']) for (const d of PDL[lad]) for (let l = 1; l <= 5; l++) for (let k = 0; k < 12; k++) { GM.ex.pls = { used: {} }; let a; try { a = PLB[d](l); } catch (e) { o.push(d + l + ' ' + e.message); continue; } if (d !== 'fl' && a.length < 3) o.push(d + l + ' only ' + a.length); a.forEach(([tp, x]) => { if (tDom(tp) !== d && !(d === 'cp')) o.push(d + l + ' topic ' + tp); if (x.k === 'type') return; if (new Set(x.opts).size !== x.opts.length || !(x.a >= 0)) o.push(d + l + ' ' + JSON.stringify(x.opts)); }); } curId = null; return [...new Set(o)]; }); console.log('BANK', B); ok(!B.length, 'bank'); }
  /* a pretend learner that knows each subject up to its own level. The answers are clicked on the screen */
  const run = async (lad, T, stopAt) => { let n = 0; await pg.waitForTimeout(100);
    if (await pg.locator('#gstart').count()) await pg.click('#gstart');
    for (; n < 60; n++) { await pg.waitForTimeout(15); const st = await pg.evaluate(() => ({ v: V.view, ph: GM.ph, d: GM.ex.pls && GM.ex.pls.d, done: cur().place && cur().place.run ? cur().place.run.done.length : 9 })); if (st.ph === 'end' || st.v !== 'gplay') break; if (stopAt && st.done >= stopAt) return n;
      await pg.evaluate(T => { const it = GM.items[GM.i], know = it.l <= T[it.d]; it.t0 = Date.now() - 1500; const c = s => document.querySelector(s).click();
        if (it.k === 'flu') { it.t0 = Date.now() - Math.round(it.text.split(/\s+/).length / (know ? it.nm * 1.4 : it.nm * 0.8) * 60000); c('#plread'); c('[data-po="' + it.a + '"]'); }
        else if (it.k === 'type') { document.querySelector('#plin').value = know ? it.w.replace(/[\u0591-\u05c7]/g, '') : 'אאא'; c('#plok'); }
        else if (it.k === 'free') { document.querySelector('#plfree').value = 'היום הלכתי לגן עם אבא. אחר כך שיחקנו בכדור כי היה נעים. בסוף חזרנו הביתה ושתינו מים קרים.'; c('#plok'); }
        else c('[data-po="' + (know ? it.a : (it.a + 1) % it.opts.length) + '"]'); }, T); }
    return n; };
  const go = async (i, T, sec) => { await pg.evaluate(([i, sec]) => { if (STUPV) stuScreenEnd(); const id = Object.keys(P)[i]; P[id].sec = sec; stuScreen(id); }, [i, sec]); };
  await go(0, 0, 'both');
  const R = { ph: 5, wd: 3, fl: 1, cp: 4 }; await pg.evaluate(() => plOpen('r', true)); await pg.waitForTimeout(200); if (tag === 'd') await shot('intro');
  let n = await run('r', R, 2); console.log(tag, 'left after', n, await pg.evaluate(() => JSON.stringify(cur().place.run.done)));
  await pg.evaluate(() => go_('sarea')).catch(() => pg.evaluate(() => { window.go('sarea'); })); await pg.waitForTimeout(200); ok(/ממשיכים/.test(await pg.locator('#main').innerText()), 'resume card'); await shot('area');
  await pg.evaluate(() => plOpen('r', true)); n += await run('r', R); await pg.waitForTimeout(200); await shot('end'); await wide('end');
  let L = await pg.evaluate(() => ({ dl: cur().dl, lv: cur().level, d: Object.keys(cur().place.d), run: cur().place.run })); console.log(tag, 'READ', n, 'questions', JSON.stringify(L)); ok(L.dl.ph === 6 && L.dl.wd === 4 && L.dl.fl === 2 && L.dl.cp === 4 || L.dl.cp === 5, 'levels r ' + JSON.stringify(L.dl)); ok(!L.run && L.d.length === 4, 'finished'); ok(n < 34, 'too long ' + n);
  const W = { sp: 2, sn: 5, tx: 3 }; await pg.click('[data-plgo="w"]'); n = await run('w', W); L = await pg.evaluate(() => ({ dl: cur().dl, lv: cur().level, r: cur().place.d.tx.txt.length })); console.log(tag, 'WRITE', n, JSON.stringify(L)); ok(L.dl.sp === 3 && L.dl.sn === 6 && L.dl.wd === 4, 'levels w ' + JSON.stringify(L.dl)); await shot('endw');
  /* everything follows */
  const F = await pg.evaluate(() => { const p = cur(), o = {}; SEC = 'read'; go('library'); o.lib = [...new Set([...document.querySelectorAll('#main .grid [data-st]')].map(b => STORY[b.dataset.st].lvl))]; o.ws = {}; ['qword', 'qcomp', 'qspl', 'qsent', 'qtxt'].forEach(c => o.ws[c] = wsLevel(p, c).lv); o.g = { flash: gLv('flash'), root: gLv('root'), rq: gLv('rq') }; o.nk = nkMode(p); o.today = stuToday(p, 'r').map(x => x.n + ' [' + x.sub + ']'); o.todayw = stuToday(p, 'w').map(x => x.n); const G2 = stuGames(p, 'r'); o.games = G2.t.n + ': ' + G2.now + ' // ' + G2.subs.map(x => x.t.n + ': ' + x.g).join(' // ') + ' // more ' + G2.more; o.al = stuAloud(p).lvl; return o; }); console.log(tag, JSON.stringify(F, null, 1)); ok(F.al === L.dl.fl && F.lib[0] === L.dl.cp && F.ws.qcomp === L.dl.cp && F.ws.qword === L.dl.wd && F.g.flash === 2 && F.nk === '1' && F.today.some(x => /בקול/.test(x)), 'follow');
  /* several days: the exercises go through the subjects */
  const days = await pg.evaluate(() => { const p = cur(), now = Date.now, o = []; let off = 0; Date.now = () => now() + off; for (let i = 0; i < 6; i++) { const s = stuStep(p, 'r'), w = stuWs(p, 'r'); o.push(PDOM[tDom(s.t.id)].n + '/' + s.t.n + '/' + s.g + ' + ' + w.c); p.games.push({ g: s.g, sc: 100, t: Date.now() + 1 }); off += 864e5; } Date.now = now; p.games = []; delete p.set.nxs; return o; }); console.log(tag, days.join('\n')); ok(new Set(days.map(x => x.split('/')[0])).size > 1, 'subjects turn');
  await pg.evaluate(() => { go('games'); }); await pg.waitForTimeout(200); await shot('games'); await wide('games'); await pg.evaluate(() => { const s = taskStory(cur()); startStory(s.id); }); await pg.waitForTimeout(200); ok(await pg.locator('.rdlis').count() <= 1, 'listen'); await shot('read'); await pg.evaluate(() => { V.lmk = 'r'; go('lmap'); }); await pg.waitForTimeout(200); await shot('map');
  /* the teacher */
  await pg.evaluate(() => { const id = curId; stuScreenEnd(); planGo(id); }); await pg.waitForTimeout(300); const t = (await pg.locator('.plplan').innerText()).replace(/\s+/g, ' '); console.log(tag, 'PLAN', t); await pg.locator('.plplan').screenshot({ path: `${OUT}/pd_${tag}_plan.png` }); await wide('plan');
  await pg.click('[data-pdd="fl"][data-pdv="3"]'); await pg.waitForTimeout(150); ok(await pg.evaluate(() => cur().dl.fl === 3 && cur().dl.cp >= 4 && document.querySelector('[data-pdd="fl"][data-pdv="3"]').getAttribute('aria-pressed') === 'true'), 'manual'); ok(/שונתה ידנית/.test(await pg.locator('.plplan').innerText()), 'manual text');
  await pg.evaluate(() => { TD.tab = 'stu'; curId = null; SEC = null; go('tdash'); }); await pg.waitForTimeout(200); if (tag === 'd') await shot('dash');
  /* one learner, one ladder, a new level written elsewhere, and a beginner */
  await go(1, 0, 'read'); await pg.evaluate(() => plOpen('r', true)); n = await run('r', { ph: 0, wd: 0, fl: 0, cp: 0 }); L = await pg.evaluate(() => ({ dl: cur().dl, lv: cur().level })); console.log(tag, 'BEGINNER', n, JSON.stringify(L)); ok(L.dl.ph === 1 && L.dl.wd === 1 && L.lv === 1, 'beginner'); await pg.evaluate(() => { cur().level = 3; }); ok(await pg.evaluate(() => dLv(cur(), 'cp') === 3 && dLv(cur(), 'fl') === 3), 'general level');
  await pg.evaluate(() => { cur().level = 1; go('shome'); }); await pg.waitForTimeout(150); console.log(tag, 'BEG HOME', (await pg.locator('#main').innerText()).replace(/\s+/g, ' '));
  await pg.close(); }
  console.log('BAD', bad, 'ERRS', errs); await b.close(); })();
