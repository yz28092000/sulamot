// the 3D film studio: home, a written story, the library, every ready story and library film played to the end, casting, dubbing, video, saving
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const D = process.argv[2] || '/tmp/t146', modes = (process.argv[3] || 'd,m').split(','); fs.mkdirSync(D, { recursive: true });
(async () => {
  const errs = [], bad = [];
  for (const mode of modes) {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
    const cx = await b.newContext({ viewport: mode === 'm' ? { width: 390, height: 844 } : { width: 1280, height: 900 }, permissions: ['microphone'] }), pg = await cx.newPage(); pg.on('pageerror', e => errs.push(mode + ' ' + e.message + (e.stack || '').split('\n')[1]));
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700); await mockUp(pg, 'משה', 'm@t.com', 'secret1', 'teacher');
    await pg.evaluate(() => teacherIn(sbTeacher())); await pg.waitForTimeout(300); await pg.fill('#tdn', 'דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { const id = Object.keys(P)[0]; planGo(id); stuScreen(id); go('films'); }); await pg.waitForTimeout(400); await pg.click('#gostudio'); await pg.waitForSelector('.s3hero', { timeout: 20000 }); await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${D}/${mode}_home.png`, fullPage: true });
    // a written story
    await pg.click('[data-new=blank]'); await pg.waitForTimeout(500); await pg.screenshot({ path: `${D}/${mode}_blank.png`, fullPage: true });
    await pg.fill('[data-txt="0"]', 'בבוקר יוסי הלך אל העץ בגינה. הוא היה עצוב. דני רץ אל יוסי ואמר: "למה אתה עצוב?"'); await pg.click('[data-make="0"]');
    await pg.fill('[data-txt="1"]', 'אבא הגיע והצביע על הספסל. יוסי ישב על הספסל. אבא נתן ליוסי מתנה.'); await pg.click('[data-make="1"]');
    await pg.fill('[data-txt="2"]', 'יוסי קפץ והיה שמח. דני מחא כפיים. אבא אמר: כל הכבוד!'); await pg.click('[data-make="2"]'); await pg.waitForTimeout(1500);
    await pg.screenshot({ path: `${D}/${mode}_story.png`, fullPage: true });
    console.log(await pg.evaluate(() => Film3D.studio.at.film.parts.map(p => p.p + '/' + p.t + ': ' + p.l.filter(l => l.c !== '_n').map(l => [l.c, l.a, l.t, l.i, l.e, l.x].filter(Boolean).join(' ')).join(' ; ')).join('\n')));
    for (const t of ['cast', 'script', 'voice']) { await pg.click(`.s3tabs [data-tab=${t}]`); await pg.waitForTimeout(1200); if (t === 'script') { await pg.locator('[data-open="1"]').click(); await pg.waitForTimeout(300); } await pg.screenshot({ path: `${D}/${mode}_${t}.png`, fullPage: true }); }
    // dubbing
    await pg.locator('[data-rec]').first().click(); await pg.waitForTimeout(1500); await pg.locator('[data-rec]').first().click(); await pg.waitForTimeout(900);
    if (!(await pg.evaluate(() => Film3D.studio.at.film.parts.some(p => p.l.some(l => l.r))))) bad.push(mode + ' no recording kept');
    if (await pg.locator('[data-rf]').count()) { await pg.selectOption('[data-rf]', '5'); await pg.waitForTimeout(500); }
    console.log('msg', await pg.textContent('.s3msg'));
    // the film in the cinema, at normal speed
    await pg.click('[data-playall]'); await pg.waitForTimeout(6500); await pg.screenshot({ path: `${D}/${mode}_cin1.png` }); await pg.waitForTimeout(5000); await pg.screenshot({ path: `${D}/${mode}_cin2.png` });
    await pg.click('.s3ctl [data-pause]'); await pg.waitForTimeout(100); await pg.click('.s3ctl [data-exit]'); await pg.waitForTimeout(300);
    // saved on the learner
    await pg.waitForTimeout(700); if (await pg.evaluate(() => (norm(JSON.parse(JSON.stringify(cur()))).f3s || []).length) !== 1) bad.push(mode + ' not saved');
    if (mode === 'd') {
      // everything played to the end without drawing
      const r = await pg.evaluate(async () => { const S = Film3D.studio._t, Dv = Film3D.Dir, out = []; Film3D.hold(true); const run = (f, n) => { f.id = 'x'; S.edit(f, 'script'); let t = 0; f.mute = 1; try { Dv.play({ t: f.t, cast: f.cast, parts: f.parts }, null); while (Dv.playing && t < 400) { Dv.tick(1 / 20); t += 1 / 20; } } catch (e) { out.push('ERR ' + n + ' ' + e.stack.slice(0, 300)); } if (t >= 400) out.push('LONG ' + n); return Math.round(t); };
        const L = S.library(), T = []; for (const s of L) { const f = S.fromText(s.t, s.g || S.splitStory(s.s)); T.push(s.t + ' ' + run(f, s.t) + 's/' + S.actsIn(f)); }
        for (const b of document.querySelectorAll('x')) b; return { out, n: L.length, T }; });
      console.log('library', r.n, r.T.join(' | ')); bad.push(...r.out);
      const q = await pg.evaluate(async () => { const S = Film3D.studio._t, Dv = Film3D.Dir, out = [], ids = ['n106', 'key', 'n204', 'n105', 'mar', 'n206', 'fm0', 'fm1', 'fm2', 'fm3', 'fm4', 'n101'], T = []; for (const id of ids) { S.create(id); const f = Film3D.studio.at.film; f.mute = 1; let t = 0; try { Dv.play({ t: f.t, cast: f.cast, parts: f.parts }, null); while (Dv.playing && t < 400) { Dv.tick(1 / 20); t += 1 / 20; } } catch (e) { out.push('ERR ' + id + ' ' + e.stack.slice(0, 300)); } if (t >= 400) out.push('LONG ' + id); T.push(id + ' ' + Math.round(t)); } Film3D.hold(false); return { out, T }; });
      console.log('ready', q.T.join(' | ')); bad.push(...q.out);
    }
    await pg.evaluate(() => go('games')); await pg.waitForTimeout(500); if (await pg.evaluate(() => !!Film3D.studio.at)) bad.push(mode + ' studio still open');
    await b.close();
  }
  console.log('BAD', bad, 'ERRS', JSON.stringify([...new Set(errs)]));
})();
