const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; try { localStorage.setItem('slm_3d', '0'); } catch (e) {}
    window.webkitSpeechRecognition = function () { const me = this; window.__sr = me; me.start = () => setTimeout(() => me.onstart && me.onstart(), 30); me.stop = () => setTimeout(() => me.onend && me.onend(), 30); };
    window.SpeechRecognition = window.webkitSpeechRecognition;
    window.__say = (text, fin) => { const r = [{ transcript: text }]; r.isFinal = !!fin; window.__sr.onresult({ resultIndex: 0, results: [r] }); }; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.waitForSelector('#tdn', { timeout: 15000 }).catch(async () => { await pg.screenshot({ path: '/tmp/hs/t117.png' }); }); await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); }); await pg.waitForTimeout(300);
  for (let r = 0; r < 5; r++) {
    const lv = r % 3;
    await pg.evaluate(([r, lv]) => { const c = erCfg(); c.r = r; c.lv = lv; gmOpen('eroom'); }, [r, lv]); await pg.waitForTimeout(200);
    if (r === 0 && tag === 'd') { await pg.evaluate(() => { const c = erCfg(); c.st['0:0'] = 2; c.r = 0; gmIntro(); }); await pg.screenshot({ path: '/tmp/er_intro.png', fullPage: true }); }
    const dis = await pg.locator('.ermapc:disabled').count();
    await pg.click('#gstart'); await pg.waitForTimeout(200);
    if (tag === 'd' || r === 0) await pg.screenshot({ path: `/tmp/er_${r}_open_${tag}.png` });
    await pg.click('#ergo'); await pg.waitForTimeout(150);
    const kinds = await pg.evaluate(() => GM.items.map(x => x.k).join(','));
    console.log(tag, 'room', r, 'lv', lv, 'locked rooms', dis, kinds);
    for (let i = 0; i < 5; i++) {
      const it = await pg.evaluate(() => { const it = GM.items[GM.i]; return JSON.parse(JSON.stringify(it, (k, v) => k === 'st' ? { s: v.s, title: v.title } : v)); });
      let note = '';
      if (it.k === 'note') { note = it.txt; const tgt = it.o[it.a]; const wrong = (it.a + 1) % 8; await pg.evaluate(() => document.querySelector('.erscene').scrollIntoView({ block: 'center' })); await pg.click(`[data-eo="${wrong}"]`, { force: true }); await pg.evaluate(() => document.querySelector('.erscene').scrollIntoView({ block: 'center' })); await pg.click(`[data-eo="${it.a}"]`, { force: true }); note += ' | ' + ['ספר','שעון','קופסה','צנצנת'][tgt.t] + ' ' + ['אדום','כחול','ירוק','צהוב','סגול'][tgt.c] + ' sh' + tgt.sh + ' x' + tgt.x; }
      else if (it.k === 'word') { note = it.clue + ' → ' + it.w; for (let k = 0; k < it.wh.length; k++) { const w = it.wh[k]; let p = w.p; while (w.o[p] !== it.w[k]) { await pg.click(`[data-ewd="${k}"]`); p = (p + 1) % 4; } } if (r === 1 && tag==='d') await pg.screenshot({ path: '/tmp/er_word.png' }); await pg.click('#erwchk'); }
      else if (it.k === 'voice') { note = it.t; await pg.click('#ermic'); await pg.waitForTimeout(80); const ws = it.w; await pg.evaluate(t => __say(t, false), ws.slice(0, Math.ceil(ws.length / 2)).join(' ')); await pg.waitForTimeout(80); if (tag === 'd' && r === 0) await pg.screenshot({ path: '/tmp/er_voice.png' }); await pg.evaluate(t => __say(t, true), ws.join(' ')); await pg.waitForTimeout(150); }
      else if (it.k === 'num') { note = it.txt + ' → ' + it.d; for (const ch of it.d) await pg.click(`[data-ek="${ch}"]`); if (tag==='d' && r===2) await pg.screenshot({ path: '/tmp/er_num.png' }); await pg.click('[data-ek="ok"]'); }
      else if (it.k === 'quest') { note = it.q.q; await pg.click(`[data-eq="${(it.q.a + 1) % it.q.o.length}"]`); await pg.click(`[data-eq="${it.q.a}"]`); if (tag==='d' && r===3) await pg.screenshot({ path: '/tmp/er_quest.png', fullPage: true }); }
      else { const code = await pg.evaluate(() => erDoorCode(GM.items[GM.i])); note = it.txt + ' → ' + code + ' (digits ' + (await pg.evaluate(() => GM.ex.erD.join(''))) + ')'; if (tag === 'd' && r === 4) await pg.screenshot({ path: '/tmp/er_door.png', fullPage: true }); for (const ch of code) await pg.click(`[data-ek="${ch}"]`); await pg.click('[data-ek="ok"]'); await pg.waitForTimeout(1500); if (tag==='d' || r===4) await pg.screenshot({ path: `/tmp/er_${r}_out_${tag}.png`, fullPage: tag === 'm' }); }
      await pg.waitForTimeout(120);
      const st = await pg.evaluate(() => ({ ok: GM.items[GM.i].ok, sc: GM.items[GM.i].sc, msg: (GM.items[GM.i].msg || '').replace(/<[^>]+>/g, '') }));
      console.log('  ', it.k, JSON.stringify(st), '::', note);
      if (it.k === 'note' && r === 2 && tag === 'd') await pg.screenshot({ path: '/tmp/er_note.png', fullPage: true });
      await (async () => { const g = pg.locator('#gnext'); if (await g.isVisible().catch(() => false)) await g.click(); else await pg.waitForTimeout(2600); })(); await pg.waitForTimeout(150);
    }
    console.log('  ph', await pg.evaluate(() => GM.ph), 'stars', await pg.evaluate(() => JSON.stringify(erCfg().st)));
  }
  // voice fallback
  await pg.evaluate(() => { const c = erCfg(); c.r = 0; c.lv = 2; gmOpen('eroom'); }); await pg.click('#gstart'); await pg.click('#ergo');
  while (await pg.evaluate(() => GM.items[GM.i].k) !== 'voice') await pg.evaluate(() => { const it = GM.items[GM.i]; it.ok = 1; it.sc = 1; gmNext(1); });
  await pg.click('#eralt'); await pg.waitForTimeout(100);
  const alt = await pg.evaluate(() => GM.items[GM.i].alt); console.log(tag, 'alt opts', JSON.stringify(alt.o));
  await pg.click(`[data-eal="${alt.a}"]`); console.log('  alt ok', await pg.evaluate(() => GM.items[GM.i].ok));
  if (tag === 'd') await pg.screenshot({ path: '/tmp/er_alt.png', fullPage: true });
  }
  console.log('ERRS', errs); await b.close(); })();
