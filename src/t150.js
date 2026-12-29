/* checks every hand-written worksheet: answers, doubles, model answers against the keys, printing, and the screen */
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), errs = []; const pg = await b.newPage({ viewport: { width: +(process.env.W || 1100), height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + process.cwd() + '/new.html'); await pg.waitForTimeout(1200);
  const R = await pg.evaluate(() => { gateOn = () => false; const bad = [], n = {}; const id = 'zz'; P.zz = norm({ name: 'אבי', level: 3, sec: 'both' }); curId = 'zz'; ROLE = 'student'; STU = { tid: 'x', tn: 'מורה', pid: 'zz', n: 'אבי' };
    const plain = x => String(x).replace(/<[^>]+>/g, '').trim(), titles = {};
    Object.keys(WSQ).forEach(c => { n[c] = []; for (let l = 1; l <= 5; l++) { n[c].push(WSQ[c][l].length); for (let i = 1; i <= WSQ[c][l].length; i++) { const at = c + l + '.' + i; let S; try { S = wsGen(c, l, i); } catch (e) { bad.push(at + ' ' + e.message); continue; }
      const tk = c + l + S.t; if (titles[tk]) bad.push(at + ' same title as ' + titles[tk]); titles[tk] = at;
      if (!S.t || !S.goal || S.tool.length < 3 || S.secs.length < 3) bad.push(at + ' shape');
      const ans = []; let k = 0; S.secs.forEach(s => s.items.forEach(it => { const w = at + ' «' + plain(it.q || s.h) + '» ';
        if (it.t === 'mc') { if (new Set(it.o).size !== it.o.length) bad.push(w + 'double option'); if (!(it.a >= 0 && it.a < it.o.length)) bad.push(w + 'no answer'); ans[k] = it.a; }
        if (it.t === 'multi') { if (!it.a.length || it.a.length === it.o.length && it.o.length > 2) bad.push(w + 'multi'); if (new Set(it.o).size !== it.o.length) bad.push(w + 'double'); ans[k] = it.a.slice(); }
        if (it.t === 'tag') { it.a.forEach(x => { if (!(x >= 0 && x < it.L.length)) bad.push(w + 'tag'); }); if (new Set(it.a).size < it.L.length) bad.push(w + 'label not used'); ans[k] = it.a.slice(); }
        if (it.t === 'match') { if (new Set(it.R).size !== it.R.length) bad.push(w + 'match'); ans[k] = it.a.slice(); }
        if (it.t === 'order') { if (new Set(it.o).size !== it.o.length) bad.push(w + 'order'); ans[k] = it.o.map((x, j) => j + 1); }
        if (it.t === 'fill') ans[k] = it.a[0];
        if (it.t === 'open') { const m = String(it.model || '').replace(/^(דוגמה לתשובה טובה|דוגמה): /, ''); if (!m) bad.push(w + 'no model'); if (!/^בודקים/.test(m)) { const g = wsGrade(it, m); if (g < 1) bad.push(w + 'model ' + g + ' words ' + wsWords(m) + ' min ' + it.min + ' max ' + it.max + ' keys ' + JSON.stringify(it.keys && wsKeyHits(it, m))); } ans[k] = /^בודקים/.test(m) ? '' : m; }
        else if (it.t !== 'read') { const g = wsGrade(it, ans[k]); if (g < 0.99) bad.push(w + it.t + ' grade ' + g); }
        k++; }));
      try { wsOpen(c, l, i); if (!document.querySelector('.wsgoal')) bad.push(at + ' no goal box'); if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(at + ' wide'); WS.ans = ans; WS.warned = true; $('wschk').click(); if (!WS.checked) bad.push(at + ' not checked'); if (wsPrintHTML(true).length < 500 || !wsPdfBlocks(false).length) bad.push(at + ' print'); } catch (e) { bad.push(at + ' screen ' + e.message); }
    } } });
    return { bad, n }; });
  console.log(JSON.stringify(R.n)); console.log('BAD', R.bad.length, R.bad.join('\n')); console.log('ERRS', errs);
  if (process.env.OUT) for (const [c, l, i] of [['qmain', 2, 4], ['qword', 4, 4], ['qsent', 5, 4], ['qtxt', 5, 3], ['qspl', 1, 3], ['qtxt', 1, 4]]) { await pg.evaluate(([c, l, i]) => { wsOpen(c, l, i); }, [c, l, i]); await pg.waitForTimeout(200); await pg.screenshot({ path: `${process.env.OUT}/ws_${c}${l}.png`, fullPage: true }); }
  await b.close(); })();
