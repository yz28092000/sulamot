/* the escape room in 3D: every room and level is played to the end by pressing on the picture itself. SHOT=dir keeps pictures, SLOW=1 with the real movements */
const { chromium } = require('playwright'); const SHOT = process.env.SHOT, SLOW = !!process.env.SLOW;
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); const errs = [], bad = [];
  for (const [vw, vh, tag, rooms] of (process.env.ONE ? [JSON.parse(process.env.ONE)] : [[1280, 860, 'd', [0, 1, 2, 3, 4]], [390, 800, 'm', [2, 4]]])) {
    const pg = await b.newPage({ viewport: { width: vw, height: vh }, hasTouch: tag === 'm' }); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.webkitSpeechRecognition = window.SpeechRecognition = function () { window.__sr = this; this.start = () => {}; this.stop = this.abort = () => {}; };
      window.__say = t => { const r = [{ transcript: t }]; r.isFinal = true; window.__sr.onresult({ resultIndex: 0, results: [r] }); }; });
    await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    await pg.goto('file://' + process.cwd() + '/new.html'); await pg.waitForTimeout(700); await pg.click('[data-door="try"]'); await pg.waitForTimeout(300);
    const settle = async () => { for (let i = 0; i < 80; i++) { await pg.waitForTimeout(SLOW ? 200 : 90); if (!(await pg.evaluate(() => Room3D.busy))) break; } await pg.waitForTimeout(SLOW ? 1300 : 260); };
    const shot = async n => { if (SHOT) await pg.screenshot({ path: `${SHOT}/${tag}_${n}.png` }); };
    /* press on the thing itself, where it is seen */
    const press = async (id, must = true) => { await settle(); const q = await pg.evaluate(id => { const e = document.querySelector(`[data-hs="${id}"]`); document.querySelector('.er3-stage').scrollIntoView({ block: 'start' }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, off: e.classList.contains('off') }; }, id);
      if (!q || q.off) { if (must) bad.push(`${tag} ${id} not seen`); await pg.evaluate(id => er3Tap(id), id); return; }
      const under = await pg.evaluate(([x, y]) => (document.elementFromPoint(x, y) || {}).tagName, [q.x, q.y]); if (under !== 'CANVAS') bad.push(`${tag} ${id} is covered by ${under}`);
      await pg.evaluate(() => { window.__tap = null; if (!window.__w) { window.__w = 1; const o = er3Tap; er3Tap = id => { window.__tap = id; o(id); }; } }); await pg.mouse.click(q.x, q.y);
      const got = await pg.evaluate(() => window.__tap); if (got !== id) { bad.push(`${tag} pressed ${id}, got ${got}`); await shot('bad_' + id.replace(':', '_')); await pg.evaluate(id => er3Tap(id), id); } };
    for (const r of rooms) { const lv = r % 3;
      await pg.evaluate(([r, lv, SLOW]) => { const c = erCfg(); c.r = r; c.lv = lv; for (let i = 0; i < 4; i++) c.st[lv + ':' + i] = c.st[lv + ':' + i] || 1; gmOpen('eroom'); c.r = r; if (window.Room3D) Room3D.fast = !SLOW; }, [r, lv, SLOW]);
      await pg.click('#gstart'); await pg.waitForFunction(() => window.Room3D && document.querySelector('#er3box canvas'), null, { timeout: 60000 }); await pg.evaluate(s => { Room3D.fast = !s; }, SLOW); await pg.waitForTimeout(600); await shot(r + '_start');
      /* tap handler is passed by reference at mount: go through the global */
      await pg.click('#ergo'); await settle(); await shot(r + '_dark'); await press('lamp'); await settle(); await shot(r + '_lit');
      let guard = 0;
      while (await pg.evaluate(() => GM.i < 4) && guard++ < 9) {
        const S = await pg.evaluate(() => ({ n: er3Next(), its: GM.items.map(x => [x.k, x.no, !!x.free, !!x.ok]) })); const k = S.n.slice(3);
        if (guard === 1) { const L = S.its.find(x => !x[2]); await pg.evaluate(k => er3Go(k), L[0]); await settle(); await shot(r + '_locked'); await press('lock:' + L[0]); await settle(); if (await pg.evaluate(k => GM.items.find(x => x.k === k).free, L[0])) bad.push('opened without a key'); await pg.locator('#er3back:visible, .er3-back2:visible').first().click(); await settle(); }
        await pg.click('#er3help'); await settle(); await press('st:' + k); await settle();
        if (await pg.evaluate(k => !GM.items.find(x => x.k === k).free, k)) { await press('lock:' + k); await settle(); if (await pg.evaluate(k => !GM.items.find(x => x.k === k).free, k)) bad.push('key did not open ' + k); }
        await shot(`${r}_${k}_find`); await press('cover:' + k); await settle(); await shot(`${r}_${k}`);
        const it = await pg.evaluate(() => { const it = GM.items[GM.i]; return JSON.parse(JSON.stringify(it, (k, v) => k === 'st' ? { t: v.title } : v)); }); if (it.k !== k || !it.found) bad.push(`current is ${it.k}, wanted ${k}`);
        if (k === 'note') { await press('obj:' + (it.a + 1) % 8); await settle(); await press('obj:' + it.a); }
        if (k === 'word') { await press('latch'); await settle(); for (let i = 0; i < it.wh.length; i++) { const w = it.wh[i]; let p = w.p; while (w.o[p] !== it.w[i]) { await press('die:' + i); p = (p + 1) % 4; } } await settle(); await shot(`${r}_word2`); await press('latch'); }
        if (k === 'num') { const no = String(it.d).split('').reverse().join('') + ''; if (no !== it.d) { for (const c of no) await press('key:' + c); await press('wheel'); await settle(); } await press('key:1'); await press('key:x'); for (const c of it.d) await press('key:' + c); await settle(); await shot(`${r}_num2`); await press('wheel'); }
        if (k === 'quest') { await press('lev:' + (it.q.a + 1) % it.q.o.length); await settle(); await press('lev:' + it.q.a); }
        if (k === 'voice') { if (r % 2) { await pg.click('#eralt'); await settle(); const alt = await pg.evaluate(() => GM.items[GM.i].alt); await shot(`${r}_alt`); await press('alt:' + (alt.a + 1) % 3); await settle(); await press('alt:' + alt.a); }
          else { await pg.click('#ermic'); await pg.waitForTimeout(80); await pg.evaluate(t => __say(t), it.w.slice(0, Math.ceil(it.w.length / 2)).join(' ')); await settle(); await shot(`${r}_voice2`); await pg.evaluate(t => __say(t), it.w.join(' ')); } }
        if (SLOW) { await pg.waitForTimeout(1900); await shot(`${r}_${k}_open`); }
        await settle(); await shot(`${r}_${k}_done`); if (!(await pg.evaluate(k => GM.items.find(x => x.k === k).ok, k))) bad.push(`${tag} ${r} ${k} not opened`);
        const m = await pg.evaluate(k => GM.items.find(x => x.k === k).msg, k); console.log(tag, r, k, '::', m); if (!m) bad.push(tag + ' ' + r + ' ' + k + ' no words'); /* the game goes on by itself after two seconds (GAUTO) */ await pg.waitForFunction(() => !document.querySelector('#gnext'), null, { timeout: 9000 }).catch(() => bad.push('did not go on')); await settle();
      }
      const code = await pg.evaluate(() => { const S = GM.ex.e3, c = erDoorCode(GM.items[4]), used = []; return c.split('').map(d => { const i = [0, 1, 2, 3].find(n => String(S.D[n]) === d && used.indexOf(n) < 0); used.push(i); return i; }); });
      if (await pg.evaluate(() => GM.ex.e3.view) !== 'door') bad.push('not at the door'); await shot(r + '_door');
      const wrong = code.slice().reverse(), D = await pg.evaluate(() => GM.ex.e3.D); if (wrong.map(i => D[i]).join() !== code.map(i => D[i]).join()) { for (const i of wrong) await press('tile:' + i); await press('handle'); await settle(); if (await pg.evaluate(() => GM.items[4].ok)) bad.push('door opened with a wrong order'); }
      await press('tile:' + code[1]); await press('back:' + code[1]); for (const i of code) await press('tile:' + i); await settle(); await shot(r + '_door2'); await press('handle'); if (SLOW) { await pg.waitForTimeout(1500); await shot(r + '_exit1'); } await settle(); await shot(r + '_exit');
      const sc = await pg.evaluate(() => GM.items.map(x => x.sc)); await pg.waitForFunction(() => GM.ph === 'end', null, { timeout: 12000 }).catch(() => {}); console.log('  scores', sc.join(), 'end', await pg.evaluate(() => GM.ph), 'stars', await pg.evaluate(() => JSON.stringify(erCfg().st)));
      if (await pg.evaluate(() => GM.ph) !== 'end') bad.push('no end');
    }
    /* going out in the middle and coming back; losing the picture: the drawn room goes on */
    await pg.evaluate(() => { gmOpen('eroom'); }); await pg.click('#gstart'); await pg.waitForTimeout(500); await pg.click('#ergo'); await settle(); await press('lamp'); await settle(); await pg.evaluate(() => { renderGPlay(); er3Go('note'); }); await settle(); await pg.evaluate(() => { er3Fail(); }); await pg.waitForTimeout(200);
    if (!(await pg.locator('svg.erscene').count())) bad.push('no drawn room after failing'); await pg.close();
  }
  console.log('BAD', JSON.stringify(bad), 'ERRS', JSON.stringify(errs)); await b.close(); })();
