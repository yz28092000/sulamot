/* simple screens (EASY) and the taste without signing up */
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [], bad = [], OUT = process.env.OUT || '/tmp'; const ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1280, 850, 'd'], [390, 844, 'm']]) {
    const cx = await b.newContext({ viewport: { width: vw, height: vh } }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(tag + ' ' + e.message)); await pg.addInitScript(() => { window.__autoApprove = true; window.__ez = 1; /* the simple view; the other tests use the full one */ window.print = () => {}; });
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    const shot = n => pg.screenshot({ path: `${OUT}/ez_${tag}_${n}.png` }), full = n => pg.screenshot({ path: `${OUT}/ez_${tag}_${n}.png`, fullPage: true });
    const info = n => pg.evaluate(() => [(document.documentElement.scrollHeight / innerHeight).toFixed(1), [...document.querySelectorAll('button,a,select,input,textarea')].filter(e => e.offsetParent && !e.closest('details:not([open]) > :not(summary)')).length, document.documentElement.scrollWidth <= innerWidth + 1]).then(x => { console.log(tag, n, 'screens', x[0], 'controls', x[1]); ok(x[2], tag + ' wide ' + n); return x; });
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(900); await info('welcome'); await full('welcome');
    for (const k of ['story', 'game', 'ws', 'dash']) {
      await pg.locator('[data-sbm="try"]').first().click(); await pg.waitForTimeout(250); if (k === 'story') { await info('try'); await full('try'); }
      await pg.click('[data-try="' + k + '"]'); await pg.waitForTimeout(k === 'story' || k === 'game' ? 600 : 1500); const v = await pg.evaluate(() => V.view); console.log(tag, 'try', k, v); ok(v === { story: 'read', game: 'gplay', ws: 'wsprint', dash: 'tdash' }[k], tag + ' try ' + k + ' ' + v); await shot('try_' + k); await info('try ' + k);
      if (k === 'ws') { ok(/עוד 5 דפים/.test(await pg.locator('.tryleft').innerText()), 'left 5'); await pg.locator('[data-prp^="S"]').first().click(); await pg.waitForTimeout(700); ok(/עוד 4 דפים/.test(await pg.locator('.tryleft').innerText()), 'left 4'); }
      if (k === 'game') { await pg.click('#demoup'); await pg.waitForTimeout(900); ok(await pg.evaluate(() => SB.mode) === 'up', 'to sign up'); await pg.evaluate(() => { SB.mode = 'welcome'; render(); }); }
      else { await pg.click('#demoout'); await pg.waitForTimeout(900); ok(await pg.locator('.sbtry').count() === 1, 'back to the choice ' + k); await pg.click('[data-sbm="welcome"]'); }
    }
    await mockUp(pg, 'דוד מורה', 'dudi@example.com', 'abc12345', 'teacher'); await pg.waitForTimeout(600);
    await info('dash0'); await full('dash0'); ok(await pg.locator('.ezst li').count() === 3, 'steps');
    await pg.fill('#tdn', 'שמעון'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400); await info('dash1'); await full('dash1'); ok(await pg.locator('.orgtable').isVisible(), 'list');
    await pg.click('[data-ezs="place"]'); await pg.waitForTimeout(300); ok(await pg.evaluate(() => P[Object.keys(P)[0]].tasks[0].k === 'place'), 'mapping sent'); ok(await pg.locator('[data-ezs="open"]').count() === 1, 'open the screen'); console.log(await pg.locator('.ezst').innerText());
    await pg.evaluate(() => planGo(Object.keys(P)[0])); await pg.waitForTimeout(400); await info('plan'); await full('plan'); ok(await pg.locator('.ezpl').count() === 3 && !await pg.locator('#tsnap').isVisible(), 'plan is short');
    await pg.click('#ezplall > summary'); await pg.waitForTimeout(150); ok(await pg.locator('#tsnap').isVisible() && await pg.locator('.pltools').isVisible(), 'all tools'); await info('plan open'); await full('planopen');
    await pg.evaluate(() => { const p = cur(); dSet(p, { ph: 3, cp: 2 }); p.place = { t: Date.now(), d: { ph: { lv: 3, it: [] } } }; p.tasks = []; renderPlan(); }); await pg.waitForTimeout(300); ok(await pg.locator('#ezplall').evaluate(e => e.open), 'stays open'); await pg.click('[data-ezp="send"]'); await pg.waitForTimeout(300); ok(await pg.evaluate(() => cur().tasks.length > 0), 'material sent'); await full('plan2');
    await pg.click('[data-ezp="open"]'); await pg.waitForTimeout(400); ok(await pg.evaluate(() => V.view) === 'shome', 'learner screen');
    await pg.evaluate(() => startStory(ST.find(s => s.lvl === 1).id)); await pg.waitForTimeout(400); await info('read'); await full('read'); ok(!await pg.locator('.rd2bar').isVisible() && !await pg.locator('#thbox').isVisible() && await pg.locator('#toq').isVisible(), 'reading is clean');
    await pg.click('.ezbw'); ok(await pg.locator('#bwok').isVisible(), 'words open'); await pg.click('#ezrt'); ok(await pg.locator('.rd2bar').isVisible() && await pg.evaluate(() => cur().set.rdt) === '1', 'tools open'); await full('readopen');
    await pg.click('#toq'); await pg.waitForTimeout(300); ok(await pg.evaluate(() => V.view) === 'ask', 'questions'); await info('ask'); await full('ask');
    await pg.evaluate(() => stuScreenEnd()); await pg.waitForTimeout(300); await pg.click('[data-ezfull]'); await pg.waitForTimeout(300); ok(await pg.locator('.tdtiles').isVisible() && !await pg.locator('.ezst').count(), 'full view'); await pg.evaluate(() => planGo(Object.keys(P)[0])); await pg.waitForTimeout(300); ok(await pg.locator('#tsnap').isVisible(), 'full plan'); await cx.close();
  }
  console.log('BAD', bad, 'ERRS', errs); await b.close(); })();
