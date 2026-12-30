// the 3D films: every level from the first scene to the end screen, pause, back, thumbnails, and the picture fallback without WebGL
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const D = process.argv[2] || '/tmp/t145'; fs.mkdirSync(D, { recursive: true });
(async () => {
  const errs = [], bad = [];
  for (const mode of ['d', 'm', 'nogl']) {
    const b = await chromium.launch({ args: mode === 'nogl' ? ['--disable-gpu', '--disable-3d-apis'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const pg = await b.newPage({ viewport: mode === 'm' ? { width: 390, height: 844 } : { width: 1100, height: 900 } }); pg.on('pageerror', e => errs.push(mode + ' ' + e.message)); pg.on('requestfailed', r => { if (/film3d|fm\d/.test(r.url())) errs.push('missing ' + r.url()); });
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700); await mockUp(pg, 'משה', 'm@t.com', 'secret1', 'teacher');
    await pg.evaluate(() => teacherIn(sbTeacher())); await pg.waitForTimeout(300); await pg.fill('#tdn', 'דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { const id = Object.keys(P)[0]; planGo(id); stuScreen(id); go('films'); }); await pg.waitForTimeout(500); await pg.screenshot({ path: `${D}/${mode}_room.png`, fullPage: true });
    // the scenes run at 8x here
    await pg.evaluate(() => { window.__spd = () => { if (window.Film3D && !Film3D.x) { Film3D.x = 1; const t = Film3D.Dir.tick; Film3D.Dir.tick = d => { for (let i = 0; i < 8; i++) t(1 / 30); }; } }; setInterval(__spd, 20); });
    for (let lv = 0; lv < 5; lv++) {
      await pg.evaluate(lv => { gmOpen('film'); GM.ex.lv = lv; gmIntro(); }, lv); await pg.waitForTimeout(150); await pg.click('#gstart'); await pg.evaluate(lv => { clearTimeout(GM.timer); GM.ex.lv = lv; flInit(); GM.ex.rs = true; gmFilm(); }, lv); await pg.waitForTimeout(900);
      if (mode === 'nogl') { if (await pg.locator('.f3-stage canvas').count()) bad.push('canvas without gl'); if (!(await pg.locator('.fl-scene img').count())) bad.push('no picture'); }
      else {
        if (!(await pg.locator('.f3-stage canvas').count())) bad.push(mode + lv + ' no canvas');
        if (lv === 0) { await pg.click('#flplay'); const a = await pg.evaluate(() => Film3D.Dir.dbg().clock); await pg.waitForTimeout(400); const c = await pg.evaluate(() => Film3D.Dir.dbg().clock); if (c > a + .3) bad.push('pause moved ' + a + ' ' + c); await pg.click('#flplay'); await pg.waitForTimeout(300); if (await pg.evaluate(() => Film3D.Dir.dbg().clock) <= c) bad.push('no resume'); }
        await pg.screenshot({ path: `${D}/${mode}_w${lv}.png` });
        await pg.evaluate(() => { window.__seen = {}; clearInterval(window.__sv); window.__sv = setInterval(() => { if (Film3D.at) __seen[Film3D.at.scene] = 1; }, 15); }); const t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await pg.evaluate(() => GM.ex.done))) await pg.waitForTimeout(200); if (!(await pg.evaluate(() => GM.ex.done))) bad.push(mode + lv + ' film did not end');
        { const n = await pg.evaluate(() => Object.keys(__seen).length); if (n !== 5) bad.push(mode + lv + ' scenes seen ' + n); }
        if (lv === 1) { if (await pg.evaluate(() => { document.getElementById('flprev').click(); return GM.ex.cur; }) !== 2) bad.push('prev'); }
      }
      await pg.click('#flbuild'); await pg.waitForTimeout(300); if (lv === 3) await pg.screenshot({ path: `${D}/${mode}_b.png`, fullPage: true });
      await pg.evaluate(() => { const e = GM.ex; e.scenes.forEach((s, i) => { e.slot[i] = e.bank.findIndex(b => b.k === i); e.lab[i] = s.r; if (i === e.L.own) { e.slot[i] = null; e.own = 'אבא ומשה תיקנו את הסוכה'; } }); gmFilm(); }); await pg.click('#flchk'); await pg.waitForTimeout(1800); await pg.screenshot({ path: `${D}/${mode}_s${lv}.png` });
      if (lv === 0 && mode !== 'nogl') { const t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await pg.locator('#flfin').count())) await pg.waitForTimeout(200); if (!(await pg.locator('#flfin').count())) bad.push(mode + ' premiere did not end'); await pg.screenshot({ path: `${D}/${mode}_end.png` }); }
      await pg.evaluate(() => { gmStop(); go('games'); }); await pg.waitForTimeout(150);
      if (mode !== 'nogl' && await pg.evaluate(() => !!(window.Film3D && Film3D.at))) bad.push(mode + ' film still running after leaving');
    }
    await b.close();
  }
  console.log('BAD', bad, 'ERRS', JSON.stringify([...new Set(errs)]));
})();
