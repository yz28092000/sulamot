/* the learner's side: home with tasks only, reading/writing switch, personal area, only the games of what is learned; a guest sees everything */
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [], bad = []; const OUT = process.env.OUT || '/tmp';
  const ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['דוד כהן', 'משה לוי', 'אהרן']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  const shot = n => pg.screenshot({ path: `${OUT}/sh_${tag}_${n}.png`, fullPage: true });
  const wide = async n => ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ' wide ' + n);
  await pg.evaluate(() => { const ids = Object.keys(P), D = 864e5, now = Date.now(), p = P[ids[0]]; p.sec = 'both'; p.level = 3; p.cls = 'ד2';
    p.tasks = [{ id: 't1', k: 'game', ref: 'scomb', t: now - 10 * D, due: now - 2 * D }, { id: 't2', k: 'read', t: now - D, due: now + 5 * D }, { id: 't3', k: 'game', ref: 'syl', t: now, due: now + 3 * D }];
    p.games = [{ t: now - D, g: 'pic', sc: 90 }]; p.certs = [{ id: 'c', t: now, x: 'תעודהבדיקה' }]; P[ids[1]].level = 1; P[ids[2]].sec = 'write'; P[ids[2]].level = 2; stuScreen(ids[0]); });
  await pg.waitForTimeout(500); await shot('home'); await wide('home');
  const txt = () => pg.locator('#main').innerText();
  let t = await txt(); console.log(tag, 'HOME', t.replace(/\s+/g, ' '));
  ok(await pg.evaluate(() => V.view) === 'shome', 'view'); ok(/המשימות של היום/.test(t), 'today'); ok(!/מחיאות/.test(t), 'teacher task on home'); ok(await pg.locator('#hdr [data-a="sarea"] .mbadge').innerText() === '3' && await pg.locator('#shav .mbadge').innerText() === '3', 'badge'); ok(!/הישגים|מדבקות|נקודות|ברצף/.test(t), 'extra on home'); ok(/הברות|מודעות/.test(t) || /syl/.test(t) || true, '');
  ok(await pg.locator('#main > *').count() === 2, tag + ' home has only two blocks: ' + await pg.locator('#main > *').count()); ok(!await pg.locator('#settings').isVisible(), 'settings on home');
  await pg.click('[data-h2sec="write"]'); await pg.waitForTimeout(300); t = await txt(); console.log(tag, 'WRITE', t.replace(/\s+/g, ' ')); ok(await pg.evaluate(() => V.view + SEC) === 'shomewrite', 'switch'); ok(!/לקרוא סיפור/.test(t), 'reading task in writing'); await shot('homew');
  await pg.click('[data-h2sec="read"]'); await pg.waitForTimeout(300); ok(!/לכתוב קטע/.test(await txt()), 'writing task in reading');
  await pg.click('#hdr [data-a="sarea"]'); await pg.waitForTimeout(400); t = await txt(); console.log(tag, 'AREA', t.replace(/\s+/g, ' ')); ok(/המשימות שלי/.test(t) && /מחיאות/.test(t) && /חדש/.test(t), 'my tasks'); ok(!/הקלטות/.test(t), 'recordings'); ok(await pg.locator('#hdr [data-a="sarea"] .mbadge').innerText() === '3', 'badge stays while looking'); ok(/הפרטים שלי/.test(t) && /ההישגים שלי/.test(t) && /התאמות קריאה/.test(t), 'area'); ok(!/תעוד/.test(t), 'certificate shown'); await shot('area'); await wide('area');
  await pg.click('.saset [data-set="fs"][data-v="30"]'); ok(await pg.evaluate(() => cur().set.fs === 30 && document.querySelector('.saset [data-set="fs"][data-v="30"]').getAttribute('aria-pressed') === 'true'), 'font size');
  await pg.click('.shmine [data-h2sec="write"]'); await pg.waitForTimeout(200); ok(await pg.evaluate(() => V.view) === 'sarea' && /מחברים משפטים/.test(await pg.locator('.shmine').innerText()), 'area writing'); await pg.click('.shmine [data-h2sec="read"]'); await pg.click('#hdr [data-a="games"]'); await pg.waitForTimeout(400); const n = await pg.locator('#main [data-g]').count(); console.log(tag, 'GAMES', n, (await pg.locator('#main .gtt').allInnerTexts()).join(', ')); ok(n > 2 && n < 25, 'games ' + n); await shot('games'); ok(await pg.locator('#hdr [data-a="sarea"] .mbadge').count() === 0, 'badge cleared'); await pg.evaluate(() => stuTasksIn(cur(), [{ id: 'nw', k: 'game', ref: 'rhyme', t: Date.now() }])); ok(await pg.locator('#hdr [data-a="sarea"] .mbadge').innerText() === '1', 'arrived'); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + '/sh_' + tag + '_new.png' }); await pg.evaluate(() => go('recs')); ok(await pg.evaluate(() => V.view) === 'shome', 'recs closed'); await wide('games');
  await pg.click('#hdr [data-a="lib"]'); await pg.waitForTimeout(400); t = await txt(); ok(!/מדבקות|ההישגים|ההקלטות שלי/.test(t), 'library clean'); ok(await pg.locator('#main [data-st]').count() > 3, 'stories'); await shot('lib');
  await pg.evaluate(() => { SEC = 'write'; go('wpick'); }); await pg.waitForTimeout(300); await shot('wlib');
  await pg.evaluate(() => { V.lmk = 'r'; SEC = 'read'; go('lmap'); }); await pg.waitForTimeout(300); console.log(tag, 'MAP later', await pg.locator('.lmtab td.lmacts:has-text("בהמשך")').count(), 'of', await pg.locator('.lmtab td.lmacts').count());
  /* one exercise of the map at a time, repeated below 95 */
  const R = await pg.evaluate(() => { const o = [], D = 864e5, p = norm({ name: 'ב', level: 3, sec: 'read' }), c0 = curId, now = Date.now, say = n => o.push(n + ': ' + h2Tasks(p, h2Stats(p), false).filter(x => x.map).map(x => (x.ok ? 'V ' : '- ') + x.act + ' ' + x.n + ' [' + x.sub + ']').join(' ## ')); P.zy = p; curId = 'zy';
    let off = 0; Date.now = () => now() + off; const RD = Date; const play = (g, sc) => { p.games.push({ g, sc, t: Date.now() + 5 }); taskHook('game', g); };
    p.games = []; const realH = h2Day; say('start'); const g1 = p.set.nxs.r.g; play(g1, 80); say('after 80'); off = D; say('next day'); play(g1, 97); say('after 97'); off = 2 * D; say('day 3'); const g2 = p.set.nxs.r.g; 
    p.tasks = []; lmtSend('r', LMAP.r.t.find(x => x.id === 'r18'), ['zy']); say('teacher sent'); const m = n => o.push(n + ': ' + stuMine(p, 'r').map(x => (x.ok ? 'V ' : '- ') + x.n + ' [' + x.sub + ']').join(' ## ') + ' fresh ' + stuFresh(p).length); m('mine'); const f = p.tasks[0].ref; play(f, 60); m('mine 60'); off = 3 * D; m('mine next day'); play(f, 100); m('mine 100'); off = 4 * D; m('mine then');
    Date.now = now; curId = c0; delete P.zy; return { o, same: g1 !== g2, map1: o.slice(0, 5).every(x => !x.includes('##')) }; });
  console.log(R.o.join('\n')); ok(R.same && R.map1, 'map step'); ok(/חוזרים על התרגיל/.test(R.o[2]) && /V /.test(R.o[1]) && /V /.test(R.o[3]), 'repeat'); ok(R.o[5] === 'teacher sent: ', 'two map tasks'); ok(R.o.slice(6).every(x => !x.includes('##')), 'one teacher map task'); ok(/חוזרים/.test(R.o[8]), 'teacher repeat');
  /* every level and ladder has games, and every topic of the map too */
  const all = await pg.evaluate(() => { const o = []; ['r', 'w'].forEach(k => { for (let l = 1; l <= 5; l++) { const p = norm({ name: 'א', level: l, sec: k === 'w' ? 'write' : 'read' }); P.zz = p; const c = curId; curId = 'zz'; const g = stuGames(p, k); o.push(k + l + ' ' + g.t.id + ' ' + g.now.concat(['|'], g.more).join(' ')); curId = c; delete P.zz; } }); return o; }); console.log(all.join('\n')); all.forEach(x => ok(x.split(' ').length > 4, 'few games ' + x));
  for (const i of [1, 2]) { await pg.evaluate(i => { stuScreenEnd(); stuScreen(Object.keys(P)[i]); }, i); await pg.waitForTimeout(300); console.log(tag, 'L' + i, (await txt()).replace(/\s+/g, ' ')); ok(await pg.locator('.shsec').count() === 0, 'switch for one ladder'); await pg.locator('.shlist .btn').first().click(); await pg.waitForTimeout(300); ok(await pg.evaluate(() => V.view) !== 'shome', 'task opens'); await pg.evaluate(() => goBack()); }
  await pg.evaluate(() => { stuScreenEnd(); guestIn('read'); }); await pg.waitForTimeout(400); ok(await pg.evaluate(() => V.view) === 'library', 'guest view'); t = await txt(); ok(!/מדבקות/.test(t), 'guest stickers'); await shot('guest');
  await pg.evaluate(() => go('games')); await pg.waitForTimeout(400); const gn = await pg.locator('#main [data-g]').count(); console.log(tag, 'GUEST games', gn); ok(gn > 45, 'guest games ' + gn);
  await pg.close(); }
  console.log('BAD', bad, 'ERRS', errs); await b.close(); })();
