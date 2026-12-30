/* the word-parts games (mtrain mfact mstreet), the map topics r26 r27 and the bank behind them */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), errs = [], bad = []; const OUT = process.env.OUT, ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1200, 900, 'd'], [375, 780, 'm']]) {
    const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
    await pg.goto('file://' + process.cwd() + '/new.html'); await pg.waitForTimeout(1000);
    if (tag === 'd') { const R = await pg.evaluate(() => { const o = [];
      MPT.forEach((g, l) => g.forEach(x => { if (new Set([x.m].concat(x.x)).size !== 3 || x.x.some(y => !y)) o.push('options ' + x.w); if (x.b < 0) o.push('base ' + x.w); if (x.w.length > 10) o.push('long ' + x.w); x.p.forEach((q, k) => { if (!mMean(x, k)) o.push('mean ' + x.w + ' ' + q); }); }));
      MRT.forEach(x => { if (x.w.length < 3 || new Set(x.w.map(w => w.w)).size !== x.w.length) o.push('root ' + x.n); x.w.forEach(w => { if (/[1-3=;]/.test(w.w) || !w.m) o.push('word ' + w.w); }); });
      P.zz = norm({ name: 'אבי', level: 3, sec: 'both' }); curId = 'zz';
      ['r26', 'r27'].forEach(id => { for (let l = 0; l < 5; l++) for (let i = 0; i < 300; i++) { const q = LMPG[id](l); if (!q || q.opts.length < (l ? 3 : 2) || new Set(q.opts).size !== q.opts.length || !(q.a >= 0) || /undefined/.test(JSON.stringify(q))) { o.push('map ' + id + l + ' ' + JSON.stringify(q)); break; } } });
      return { o, words: MRT.map(x => x.n + ': ' + x.w.map(w => w.w).join(' ')).join('\n') }; }); bad.push(...R.o); if (process.env.V) console.log(R.words); }
    await pg.evaluate(() => { gateOn = () => false; P.zz = norm({ name: 'אבי', level: 3, sec: 'both' }); curId = 'zz'; ROLE = 'student'; STU = { tid: 'x', tn: 'מורה', pid: 'zz', n: 'אבי' }; });
    const snap = async n => { if (OUT) { await pg.waitForTimeout(1600); await pg.screenshot({ path: `${OUT}/${n}_${tag}.png` }); } };
    for (const g of ['mtrain', 'mfact', 'mstreet']) for (let lv = 0; lv < 5; lv++) {
      await pg.evaluate(([g, lv]) => { V.game = null; gmOpen(g); GM.ex = { lv }; gmBegin(); }, [g, lv]); await pg.waitForTimeout(250);
      const n = await pg.evaluate(() => GM.n); let wrong = 0;
      for (let i = 0; i < n; i++) {
        for (let s = 0; s < 14; s++) {
          const st = await pg.evaluate(([g, w]) => { const it = GM.items[GM.i]; if (it.done) return 'done'; const c = q => { const e = document.querySelector(q); if (!e) throw new Error('missing ' + q); e.click(); };
            if (g === 'mtrain') { const l = it.need.filter(x => it.cut.indexOf(x) < 0); if (l.length) { if (w && !it.bad) { const bd = [...document.querySelectorAll('[data-mc]')].find(e => it.need.indexOf(+e.dataset.mc) < 0); if (bd) { bd.click(); return 'w'; } } c(`[data-mc="${l[0]}"]`); return 'cut'; } if (w && !it.tr.length) { c(`[data-mm="${(it.o.a + 1) % 3}"]`); return 'w'; } c(`[data-mm="${it.o.a}"]`); return ''; }
            if (g === 'mfact') { if (it.rq && !it.rok) { c(`[data-fr="${it.rq.indexOf(it.x)}"]`); return 'root'; } const a = it.o.indexOf(it.w); if (w && !it.tr.length) { c(`[data-fp="${a ? 0 : 1}"]`); return 'w'; } c(`[data-fp="${a}"]`); return ''; }
            const H = it.H.map(h => h.i); if (w && !it.bad) { c(`[data-sh="${H.find(h => h !== it.h)}"]`); return 'w'; } c(`[data-sh="${it.h}"]`); return ''; }, [g, i === 1]);
          if (i === 0 && s === 0 && st !== 'done' && lv % 4 === 0) await snap(g + lv + 'a');
          if (st === 'w') { wrong++; if (lv === 3 || lv === 0) await snap(g + lv + 'w'); }
          if (st === 'done') break;
        }
        if (i === 0) ok(await pg.evaluate(() => GM.items[GM.i].sc >= 0.99), `${tag} ${g}${lv} score`);
        ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag} ${g}${lv} wide`);
        if (i === 4) await snap(g + lv + 'e');
        await pg.click('#gnext'); await pg.waitForTimeout(30);
      }
      ok(await pg.evaluate(() => GM.ph === 'end'), `${tag} ${g}${lv} end`); ok(wrong > 0, `${tag} ${g}${lv} wrong`);
    }
    if (OUT) { await pg.evaluate(() => { wsOpen('qmorph', 2, 1); }); await snap('ws'); await pg.evaluate(() => { GM.ex = {}; gmOpen('lmp'); GM.ex.tid = 'r27'; gmBegin(); }); await snap('map'); await pg.evaluate(() => go('games')); await snap('hub'); }
    await pg.close(); }
  console.log('BAD', bad, 'ERRS', errs); await b.close(); })();
