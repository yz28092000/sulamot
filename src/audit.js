const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
const ONLY = process.argv[2] || '';
(async () => { const b = await chromium.launch(); const report = [];
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [375, 740, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); let cur = 'start'; const errs = [];
  pg.on('pageerror', e => errs.push(cur + ' :: ' + e.message.slice(0, 200)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::|favicon|fonts|supabase\.co/.test(m.text())) errs.push(cur + ' :: console ' + m.text().slice(0, 160)); });
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(800);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['דוד', 'משה']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  await pg.evaluate(() => { const ids = Object.keys(P); P[ids[1]].sec = 'both'; persist(ids[1]); });
  const check = async (name) => {
    cur = tag + ' ' + name; await pg.waitForTimeout(450);
    const r = await pg.evaluate(() => {
      const W = innerWidth, m = document.getElementById('main'); const out = {};
      out.ox = document.documentElement.scrollWidth - W;
      const t = m ? m.innerText : ''; const bad = t.match(/undefined|NaN|\[object Object\]|\bnull\b|Infinity/g); out.bad = bad ? [...new Set(bad)].join(',') + ' «' + (t.slice(Math.max(0, t.search(/undefined|NaN|\[object Object\]|\bnull\b|Infinity/) - 40), t.search(/undefined|NaN|\[object Object\]|\bnull\b|Infinity/) + 20)).replace(/\s+/g, ' ') + '»' : '';
      const nb = [...document.querySelectorAll('#main button, #main a[href]')].filter(e => e.offsetParent && !(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.getAttribute('title') && !e.querySelector('img[alt]')); out.noname = nb.length ? nb.length + ' e.g. ' + (nb[0].outerHTML.slice(0, 90)) : '';
      const wide = [...document.querySelectorAll('#main *')].filter(e => { if (!e.offsetParent) return false; const q = e.getBoundingClientRect(); if (q.width < 4 || q.height < 4) return false; let p = e.parentElement, clip = false; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { clip = true; break; } p = p.parentElement; } return !clip && (q.right > W + 2 || q.left < -2); });
      out.wide = wide.length ? wide.length + ' e.g. ' + wide.slice(0, 2).map(e => e.tagName + '.' + String(e.className).slice(0, 40) + ' w=' + Math.round(e.getBoundingClientRect().width)).join(' ; ') : '';
      const imgs = [...document.querySelectorAll('#main img')].filter(i => i.complete && i.naturalWidth === 0 && i.src && !/^data:/.test(i.src)); out.img = imgs.length ? imgs.length + ' ' + imgs[0].src.slice(0, 80) : '';
      out.view = V.view; return out;
    });
    const issues = []; if (r.ox > 1) issues.push('overflowX ' + r.ox); if (r.bad) issues.push('text ' + r.bad); if (r.noname) issues.push('noname ' + r.noname); if (r.wide) issues.push('wide ' + r.wide); if (r.img) issues.push('img ' + r.img);
    if (issues.length && process.env.SHOT) { await pg.screenshot({ path: '/tmp/aud_' + tag + '_' + name.replace(/[^a-z0-9]/gi, '_') + '.png', fullPage: true }); report.push('CHAIN ' + await pg.evaluate(() => { const W = innerWidth; const e = [...document.querySelectorAll('#main *')].find(e => e.offsetParent && e.getBoundingClientRect().right > W + 2); let o = [], p = e; while (p && p !== document.body) { const q = p.getBoundingClientRect(), cs = getComputedStyle(p); o.push(p.tagName + '.' + String(p.className).slice(0, 25) + ' L' + Math.round(q.left) + ' R' + Math.round(q.right) + ' pad' + cs.paddingLeft + '/' + cs.paddingRight + ' mrg' + cs.marginLeft + '/' + cs.marginRight); p = p.parentElement; } return o.join(' < '); })); }
    if (issues.length) report.push(tag + ' ' + name + ' [' + r.view + '] ' + issues.join(' | '));
  };
  // teacher tabs
  if (!ONLY || ONLY === 't') {
  for (const tb of await pg.evaluate(() => [...document.querySelectorAll('[data-tdt]')].map(b => b.getAttribute('data-tdt')))) { await pg.evaluate(t => { TD.tab = t; renderTDash(); }, tb); await check('tdash:' + tb); }
  for (const v of ['plan', 'stats', 'rpt', 'group', 'wk', 'rprobe', 'wprobe', 'lmap', 'me', 'wstats']) { await pg.evaluate(v => { curId = Object.keys(P)[1]; try { go(v); } catch (e) { console.error('go ' + v + ' ' + e.message); } }, v); await check('T:' + v); }
  }
  // learner
  await pg.evaluate(() => { stuScreen(Object.keys(P)[1]); }); await pg.waitForTimeout(500); await check('L:home');
  if (!ONLY || ONLY === 'l') {
  for (const v of ['library', 'games', 'worksheets', 'films', 'studio', 'wpick', 'wiz', 'lmap', 'lform', 'wsfolder', 'me', 'intro']) { await pg.evaluate(v => { try { go(v); } catch (e) { console.error('go ' + v + ' ' + e.message); } }, v); await check('L:' + v); }
  await pg.evaluate(() => startStory(Object.keys(STORY)[3])); await check('L:read');
  await pg.evaluate(() => { const b = document.getElementById('toq'); if (b) b.click(); }); await check('L:after-read');
  }
  if (!ONLY || ONLY === 'g') {
  const games = await pg.evaluate(() => Object.keys(GAMES).filter(k => !GAMES[k].hid || k === 'errs'));
  for (const g of games) {
    await pg.evaluate(g => { gmOpen(g); }, g); await check('G:' + g + ':intro');
    const has = await pg.locator('#gstart').count(); if (!has) continue;
    await pg.click('#gstart').catch(() => {}); await pg.waitForTimeout(900); await check('G:' + g + ':play');
    await pg.evaluate(() => { try { gmStop(); } catch (e) {} });
  }
  }
  if (!ONLY || ONLY === 'w') {
  const cats = await pg.evaluate(() => Object.keys(WSC));
  for (const c of cats) { await pg.evaluate(c => { try { wsOpen(c); } catch (e) { console.error('ws ' + c + ' ' + e.message); } }, c); await check('W:' + c); }
  }
  report.push(...errs.map(e => 'ERR ' + e));
  await pg.close(); }
  fs.writeFileSync('/tmp/audit.txt', report.join('\n')); console.log(report.length + ' findings'); await b.close(); })();
