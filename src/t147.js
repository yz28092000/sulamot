// הסרטים שלי: start page, theme suggestions, every catalog item, drag, actions, weather, lines, dubbing, scenes, undo, cinema, saving, norm
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const D = process.argv[2] || '/tmp/t147', modes = (process.argv[3] || 'd,m').split(','); fs.mkdirSync(D, { recursive: true });
(async () => {
  const errs = [], bad = [];
  for (const mode of modes) {
    const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
    const cx = await b.newContext({ viewport: mode === 'm' ? { width: 390, height: 844 } : { width: 1280, height: 900 }, permissions: ['microphone'], hasTouch: mode === 'm' }), pg = await cx.newPage(); pg.setDefaultTimeout(60000); pg.on('pageerror', e => console.log(mode, e.message, (e.stack || '').split('\n').slice(1, 4).join(' '))); pg.on('pageerror', e => errs.push(mode + ' ' + e.message + (e.stack || '').split('\n')[1]));

    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700); await mockUp(pg, 'משה', 'm@t.com', 'secret1', 'teacher');
    await pg.evaluate(() => teacherIn(sbTeacher())); await pg.waitForTimeout(300); await pg.fill('#tdn', 'דני'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
    await pg.evaluate(() => { const id = Object.keys(P)[0]; planGo(id); stuScreen(id); cur().mvs = [{ id: 'old', sc: [] }]; go('films'); }); await pg.waitForTimeout(400); await pg.screenshot({ path: `${D}/${mode}_room.png`, fullPage: true }); await pg.click('[data-flk=my]'); await pg.waitForSelector('[data-mgo]'); await pg.waitForTimeout(500);
    const shot = (n, f) => pg.screenshot({ path: `${D}/${mode}_${n}.png`, fullPage: f !== false }), F = fn => pg.evaluate(fn), film = () => F(() => JSON.parse(JSON.stringify(Film3D.studio.at.film)));
    await pg.click('[data-idea="חיפוש אוצר במדבר"]'); await pg.fill('[data-mpl="0"]', 'בבוקר יוסי הלך עם גמל. הוא היה שמח. דני רץ אל יוסי ואמר: "מצאתי מפה!"'); await pg.fill('[data-mpl="1"]', 'פתאום התחילה סערה. דני רעד. יוסי היה עצוב.'); await pg.fill('[data-mpl="2"]', 'הרועה בא ונתן ליוסי מפתח. דני רקד. יוסי אמר: תודה!'); await shot('start');
    await pg.click('[data-mgo]'); await pg.waitForSelector('.mkgrid [data-as]'); await pg.waitForTimeout(3500); await shot('empty');
    let f = await film(); if (f.parts.length !== 3 || f.parts[0].p !== 'desert') bad.push(mode + ' start ' + f.parts.map(p => p.p));
    console.log(f.parts.map(p => p.p + '/' + p.t + '/' + p.wx + ': ' + p.it.map(i => [i.n || i.k, i.act, i.emo, i.an, i.to ? 'to' : '', i.hold].filter(Boolean).join(' ')).join(' ; ') + ' || ' + p.l.map(l => (l.c === '_n' ? 'N' : 'C') + ':' + l.x).join(' | ')).join('\n'));
    if (f.parts.some(p => !p.it.length || !p.l.length)) bad.push(mode + ' story not built'); for (const n of [1, 2]) { await pg.click(`[data-msc="${n}"]`); await pg.waitForTimeout(500); await shot('built' + n, false); } await pg.click('[data-msc="0"]');
    await pg.click('.s3tabs [data-tab=story]'); await pg.click('[data-build]'); await pg.waitForTimeout(500); await shot('story'); await pg.click('.s3tabs [data-tab=lib]');
    await F(() => { const p = Film3D.studio.at.film.parts[0]; p.it = []; p.l = []; }); await pg.click('[data-msc="1"]'); await pg.click('[data-msc="0"]');
    const add = async (q, k) => { await pg.fill('[data-mq]', q); await pg.waitForTimeout(100); await pg.click(`[data-as="${k}"]`); await pg.waitForTimeout(200); };
    await add('יוסי', 'c:yossi'); await add('רועה', 'c:shepherd'); await add('גמל', 'e:🐪'); await add('כותרת', 't:title'); await add('בית כנסת', 'b:shul'); await pg.fill('[data-mq]', '');
    f = await film(); if (f.parts[0].it.length !== 5) bad.push(mode + ' items ' + f.parts[0].it.length);
    // drag on the stage
    const id = f.parts[0].it[0].id; await pg.waitForTimeout(1500);
    await F(() => { document.querySelector('.s3cv').scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(300);
    const box = await pg.locator('.s3cv').boundingBox(), pos = await F(id => { const D = Film3D.Dir; for (let v = .05; v < 1; v += .02) for (let u = .05; u < 1; u += .02) if (D.free.pick(u, v) === id) return [u, v + .06]; return null; }, id) || await pg.evaluate(id => { const D = Film3D.Dir; for (let v = .05; v < 1; v += .02) for (let u = .05; u < 1; u += .02) if (D.free.pick(u, v) === id) return [u, v + .06]; return null; }, id);
    if (!pos) bad.push(mode + ' cannot pick'); else { const x0 = f.parts[0].it[0].x, X = box.x + pos[0] * box.width, Y = box.y + pos[1] * box.height; await pg.mouse.move(X, Y); await pg.mouse.down(); await pg.mouse.move(X + 30, Y + 4, { steps: 3 }); await pg.mouse.move(X + 70, Y + 8, { steps: 4 }); await pg.mouse.up(); f = await film(); const x1 = f.parts[0].it[0].x; const z1 = f.parts[0].it[0].z; if (!(x1 > x0 + .3) || Math.abs(z1 - .5) > 1.2) bad.push(mode + ' drag ' + x0 + '>' + x1); console.log('drag', x0, x1, z1); }
    if (!(await pg.locator(`[data-sel="${id}"][aria-pressed=true]`).count())) await pg.click(`[data-sel="${id}"]`);
    pg.setDefaultTimeout(9000);
    await pg.selectOption('[data-mf=act]', 'wave'); await pg.selectOption('[data-mf=emo]', 'happy'); await pg.selectOption('[data-mf=an]', 'left'); await pg.selectOption('[data-mf=to]', f.parts[0].it[1].id); await pg.selectOption('[data-mf=w]', 'e'); await pg.selectOption('[data-mf=hold]', '🗺️'); await pg.fill('[data-mnm]', 'אורי');
    for (const t of ['big', 'small', 'turn', 'up', 'down', 'dup', 'del']) { await pg.click(`[data-mt=${t}]`); await pg.waitForTimeout(60); }
    f = await film(); if (f.parts[0].it.length !== 5 || f.parts[0].it[0].n !== 'אורי') bad.push(mode + ' tools');
    await pg.click('[data-undo]'); if ((await film()).parts[0].it.length !== 6) bad.push(mode + ' undo'); await pg.click('[data-undo]');
    await pg.click(`[data-sel="${id}"]`); await pg.waitForTimeout(500); await shot('edit');
    // weather
    await pg.click('[data-cat=wx]'); await pg.click('[data-wx=wind]'); await pg.click('[data-tm=evening]'); await pg.waitForTimeout(700); await shot('wx'); await pg.click('[data-cat=bg]'); await pg.waitForTimeout(4000); await shot('bg'); await pg.click('[data-cat=an]'); await pg.waitForTimeout(1200); await shot('animals');
    // lines
    await pg.click('[data-mt=say]'); await pg.fill('[data-lx] >> nth=0', 'שלום! איפה האוצר?'); await pg.click('[data-ladd=_n]'); await pg.fill('[data-lx] >> nth=1', 'פעם אחת יצא אורי לדרך.'); await pg.click('[data-j="1"] [data-lmv="-1"]'); await pg.waitForTimeout(200); await shot('say');
    await pg.click('.s3tabs [data-tab=voice]'); await pg.waitForTimeout(400); await pg.locator('[data-rec]').first().click(); await pg.waitForTimeout(1500); await pg.locator('[data-rec]').first().click(); await pg.waitForTimeout(900); await pg.selectOption('.s3vx [data-vx] >> nth=1', 'tiny'); await shot('voice'); f = await film(); if (!f.parts[0].l[0].r) bad.push(mode + ' no recording'); if (!Object.values(f.vs).includes('tiny')) bad.push(mode + ' voice');
    // scenes
    await pg.click('[data-mscdup]'); await pg.click('[data-mscdel]'); await pg.click('[data-mscdel]'); await pg.click('[data-msc="1"]'); await pg.click('[data-mscadd]'); f = await film(); if (f.parts.length !== 4) bad.push(mode + ' scenes ' + f.parts.length); await pg.click('[data-msc="0"]');
    const w2 = await F(() => document.documentElement.scrollWidth - innerWidth); if (w2 > 1) bad.push(mode + ' wide edit ' + w2);
    // cinema
    await pg.click('[data-playall]'); await pg.waitForFunction(() => Film3D.Dir.playing); await F(() => Film3D.hold(true)); let k = 0; for (const n of [80, 80, 110, 120, 130]) { await F(n => 0, 0); await pg.evaluate(n => { for (let i = 0; i < n; i++) Film3D.Dir.tick(1 / 20); Film3D.Dir.render(); }, n); await pg.waitForTimeout(500); await shot('cin' + (++k), false); }
    await F(() => Film3D.hold(false)); await pg.click('.s3ctl [data-exit]'); await pg.waitForTimeout(400);
    // whole film to the end
    const end = await F(async () => { const D = Film3D.Dir, f = Film3D.studio.at.film; Film3D.hold(true); let t = 0; D.play({ t: f.t, free: 1, cast: [], parts: f.parts }, null); while (D.playing && t < 400) { D.tick(1 / 20); t += 1 / 20; } Film3D.hold(false); return Math.round(t); }); console.log('film s', end); if (end >= 400) bad.push(mode + ' long');
    await pg.waitForTimeout(700); const sv = await F(() => { const n = norm(JSON.parse(JSON.stringify(cur()))); return [n.f3s.length, 'mvs' in n]; }); if (sv[0] !== 1 || sv[1]) bad.push(mode + ' save ' + sv);
    if (mode === 'd') {
      // every catalog item, every action, every background and weather
      const r = await F(async () => { const L = Film3D.lib, D = Film3D.Dir, out = []; Film3D.hold(true); const K = Object.keys(L.CATA), P0 = Object.keys(L.PLACES), W = ['clear', 'clouds', 'rain', 'storm', 'snow', 'wind', 'fog', 'rainbow'], T = ['morning', 'noon', 'evening', 'night'], A = ['stand', 'sit', 'wave', 'point', 'jump', 'dance', 'clap', 'laugh', 'cry', 'shiver', 'think', 'read', 'write', 'pray', 'sing', 'eat', 'drink', 'phone', 'build', 'sweep', 'water', 'sow', 'search', 'give', 'reach', 'cover', 'pet', 'fall', 'sleep'], O = ['still', 'sway', 'float', 'hop', 'spin', 'shake', 'pulse'], N = ['', 'left', 'right', 'pop', 'drop']; let n = 0;
        for (let i = 0; i < K.length; i += 8) { const it = K.slice(i, i + 8).map((k, j) => ({ id: 'x' + String.fromCharCode(97 + j) + i, k, x: j - 4, z: 0, y: 0, s: 1, act: k[0] === 'c' ? A[(i + j) % A.length] : O[j % 7], an: N[j % 5], to: j % 3 === 0 ? 'R' : j % 3 === 1 ? 'x' + String.fromCharCode(97 + (j + 1) % 8) + i : '', w: j % 2 ? 'e' : '' })), sc = { p: P0[n % P0.length], t: T[n % 4], wx: W[n % 8], it, l: [{ c: '_n', x: 'שלום לכם.' }, { c: it[0].id, x: 'אני כאן.', m: 'say', e: 'sad' }, { c: it[1] ? it[1].id : it[0].id, x: 'מה עכשיו?', m: 'think', e: '' }] }; n++;
          try { D.free.load(sc, true); for (let q = 0; q < 10; q++) D.tick(1 / 20); let t = 0; D.play({ t: 'x', free: 1, cast: [], parts: [sc] }, 0); while (D.playing && t < 90) { D.tick(1 / 20); t += 1 / 20; } if (t >= 90) out.push('LONG ' + i + ' ' + sc.p); } catch (e) { out.push('ERR ' + i + ' ' + sc.p + ' ' + e.stack.slice(0, 260)); } }
        Film3D.hold(false); return { out, n: K.length, sc: n }; }); console.log('catalog', r.n, 'items in', r.sc, 'scenes'); bad.push(...r.out);
    }
    await pg.click('[data-home]'); await pg.waitForTimeout(2500); await shot('home2'); const wd = await F(() => document.documentElement.scrollWidth - innerWidth); if (wd > 1) bad.push(mode + ' wide ' + wd);
    await b.close();
  }
  console.log('BAD', bad, 'ERRS', JSON.stringify([...new Set(errs)]));
})();
