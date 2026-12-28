// Takes a picture of every main screen (desktop + phone). Usage: node look.js <prefix> [d|m] [name filter]
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const out = process.argv[2] || 'b', only = process.argv[3] || '', flt = process.argv[4] ? new RegExp(process.argv[4]) : null;
const FD = '/home/claude/fnt/node_modules/@fontsource/'; let css = '';
if (fs.existsSync(FD)) for (const [f, n, ws] of [['fredoka', 'Fredoka', [400, 500, 600, 700]], ['assistant', 'Assistant', [400, 600, 700]], ['alef', 'Alef', [400, 700]], ['varela-round', 'Varela Round', [400]], ['rubik', 'Rubik', [400, 500, 700]], ['frank-ruhl-libre', 'Frank Ruhl Libre', [500, 700]]])
  for (const w of ws) for (const [sub, ur] of [['hebrew', 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F'], ['latin', 'U+0000-00FF,U+2000-206F,U+2122']]) { const p = `${FD}${f}/files/${f}-${sub}-${w}-normal.woff2`; if (fs.existsSync(p)) css += `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(p).toString('base64')});unicode-range:${ur}}`; }
(async () => { const b = await chromium.launch(), e = [], ov = [], CTR = {};
  for (const [t, vp] of [['d', { width: 1280, height: 860 }], ['m', { width: 390, height: 844 }]]) { if (only && only !== t) continue;
    const pg = await b.newPage({ viewport: vp, colorScheme: process.env.DARK ? 'dark' : 'light' }); pg.on('pageerror', x => e.push(t + ' ' + x.message));
    await pg.addInitScript(() => { window.__autoApprove = true; });
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
    await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: css, contentType: 'text/css' }));
    const snap = async (n, full = true) => { if (flt && !flt.test(n)) return; await pg.waitForTimeout(450);
      if (process.env.CT) { const r = await pg.evaluate(() => { const P = c => { const m = c.match(/[\d.]+/g); if (!m) return [0,0,0,0]; const v = m.map(Number); if (c.startsWith('color(')) return [v[0]*255, v[1]*255, v[2]*255, v[3] === undefined ? 1 : v[3]]; return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; }, L = c => { const f = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }; const out = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let nd;
        while (nd = w.nextNode()) { const t = nd.nodeValue.trim(); if (!t || /^[\p{Emoji_Presentation}\uFE0F\s]+$/u.test(t)) continue; const e = nd.parentElement; if (!e || e.closest('svg,script,style,[aria-disabled=true],:disabled') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const c = P(getComputedStyle(e).color); let b = null, k = e, skip = false; while (k) { const cs = getComputedStyle(k); if (cs.backgroundImage !== 'none' && !/--/.test('') && k !== document.body) { if (!/webp/.test(cs.backgroundImage)) { skip = true; break; } } const q = P(cs.backgroundColor); if (q[3] > .85) { b = q; break; } k = k.parentElement; } if (skip) continue; if (!b) b = [255, 255, 255, 1]; const a = L(c), z = L(b), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (r < 3.6) { const key = (e.tagName.toLowerCase() + '.' + String(e.className).split(' ').join('.')).slice(0, 50); out[key] = out[key] || r.toFixed(1) + ' ' + t.slice(0, 26); } } return out; }); for (const k in r) CTR[k] = CTR[k] || t + ':' + n + ' ' + r[k]; if (process.env.CT === 'only') return; }
      const o = await pg.evaluate(() => { document.querySelectorAll('.rv').forEach(x => x.classList.add('in')); return document.documentElement.scrollWidth - innerWidth; }); if (o > 1) ov.push(t + ':' + n + ' +' + o);
      await pg.waitForTimeout(150); await pg.screenshot({ path: `shot_${out}_${t}_${n}.png`, fullPage: full }); };
    const ev = (f, a) => pg.evaluate(f, a).catch(x => e.push(t + ' ev ' + String(x.message).slice(0, 160)));
    await pg.goto('file://' + process.cwd() + '/new.html'); await pg.waitForTimeout(700); await ev(() => go('intro')); await snap('01intro'); await ev(() => go('home')); await snap('02home');
    await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700); await snap('03welcome');
    await ev(() => { SB.mode = 'in'; render(); }); await snap('04login'); await ev(() => { SB.mode = 'up'; render(); }); await snap('05signup');
    await mockUp(pg, 'יצחק כהן', 'yz28092000@gmail.com', 'secret1', 'teacher'); await ev(() => go('role')); await snap('06role');
    await ev(() => { SL.t = sbTeacher(); SL.step = 'pc'; go('slogin'); }); await snap('07code');
    await ev(() => teacherIn(sbTeacher())); await pg.waitForTimeout(300);
    for (const n of ['דני', 'משה', 'נתן']) { const v = await pg.$('#tdn'); if (v) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(250); } }
    const id = await pg.evaluate(() => Object.keys(P)[0]);
    await ev(id => { const p = P[id], T0 = Date.now(); for (let i = 0; i < 12; i++) p.games.push({ g: ['detective', 'rhyme', 'flash', 'vtime'][i % 4], t: T0 - 864e5 * i, sc: 50 + i * 4, n: 10 }); (p.ws = p.ws || []).push({ c: 'comp', lv: 1, t: T0 - 36e5, sc: 80, n: 6 });
      const L = ST.filter(s => s.lvl === p.level).slice(0, 5); L.forEach((s, k) => s.q.slice(0, 5).forEach((q, i) => p.atts.push({ s: s.id, q: i, t: T0 - 864e5 * k - i * 6e4, p: planeOf(q.t), n: i === 2 ? 1 : 0, m: 20 }))); }, id);
    for (const k of ['stu', 'grp', 'att', 'msg', 'asm', 'code', 'acc']) { await ev(k => { TD.tab = k; go('tdash'); renderTDash(); }, k); await snap('1td_' + k); }
    await ev(id => planGo(id), id); await snap('20plan');
    for (const v of ['lmap', 'card', 'cardrep', 'rpt', 'lform', 'recs', 'wsfolder', 'wk', 'stats']) { await ev(v => go(v), v); await snap('21' + v); }
    await ev(() => { go('sbadmin'); }); await pg.waitForTimeout(500); await snap('30admin');
    await ev(() => { go('sbfb'); }); await snap('31feedback');
    await ev(id => { teacherIn(sbTeacher()); planGo(id); stuScreen(id); }, id); await snap('40library');
    await ev(() => { const s = ST.find(x => x.lvl === 1); startStory(s.id); }); await snap('41read');
    await ev(() => { go('ask'); }); await snap('42ask'); await ev(() => { const o = document.querySelector('.opt'); if (o) o.click(); }); await snap('43answered');
    await ev(() => go('games')); await snap('44games'); await ev(() => go('worksheets')); await snap('45ws');
    await ev(() => { const x = document.querySelector('#main .btn.primary'); if (x) x.click(); }); await snap('46wsdo');
    await ev(() => go('films')); await snap('47films'); await ev(() => go('me')); await snap('48me'); await ev(() => go('stats')); await snap('49stats');
    for (const g of (process.env.PLAY === 'all' ? await pg.evaluate(() => Object.keys(GAMES)) : ['detective', 'rhyme', 'rtree', 'strain', 'gjump', 'pizza', 'race', 'edn', 'psok', 'crane', 'flash'])) { const ok = await pg.evaluate(g => !!GAMES[g], g); if (!ok) { console.log('no game', g); continue; } await ev(g => { V.game = null; gmOpen(g); }, g); await snap('5g_' + g); if (process.env.PLAY) { await ev(() => { const b = document.getElementById('gstart'); if (b) b.click(); }); await pg.waitForTimeout(1200); await snap('5p_' + g, false); await ev(() => gmStop()); } }
    await ev(id => { P[id].sec = P[id].sec; SEC = 'write'; render(); }, id); await ev(() => go('wpick')); await snap('60wpick'); await ev(() => { const x = document.querySelector('#main .btn.primary'); if (x) x.click(); }); await snap('61wdo'); await ev(() => go('wstats')); await snap('62wstats'); await ev(() => go('wphoto')); await snap('63wphoto'); await ev(() => go('games')); await snap('64wgames');
    await pg.close(); }
  if (process.env.CT) console.log(Object.entries(CTR).map(x => x.join('  ')).join('\n')); console.log('ERRS', JSON.stringify([...new Set(e)]), 'OVERFLOW', JSON.stringify(ov)); await b.close(); })();
