const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'מורה', 'l5' + tag + '@t.com', 'secret1', 'teacher');
  console.log('level chips', await pg.locator('[data-tdl]').count());
  await pg.fill('#tdn', 'אליהו'); await pg.click('[data-tdl="5"]'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  console.log('level', await pg.evaluate(id => P[id].level, id), 'stories', await pg.evaluate(() => [4, 5].map(l => ST.filter(s => s.lvl === l).length)));
  await pg.evaluate(id => stuScreen(id), id); await pg.waitForTimeout(500);
  console.log('lib cards', await pg.evaluate(() => Array.from(document.querySelectorAll('#main h3, #main .storycard h3')).slice(0, 6).map(x => x.textContent).join(' | ')));
  await pg.screenshot({ path: 'l5_lib_' + tag + '.png' });
  // read a level-5 passage and answer
  await pg.evaluate(() => { var s = STORY.h501; openStory ? openStory('h501') : null; }).catch(() => {});
  await pg.evaluate(() => { G.sid = 'h501'; G.qi = 0; go('read'); }).catch(e => console.log('go read', e.message));
  await pg.waitForTimeout(400); await pg.screenshot({ path: 'l5_read_' + tag + '.png' });
  await pg.evaluate(() => { G.sid = 'h501'; G.qi = 1; G.ev = 0; go('ask'); }).catch(e => console.log('go ask', e.message));
  await pg.waitForTimeout(400); console.log('ask text', (await pg.textContent('#main')).slice(0, 160).replace(/\s+/g, ' '));
  await pg.screenshot({ path: 'l5_ask_' + tag + '.png' });
  await pg.evaluate(() => go('games')); await pg.waitForTimeout(400);
  for (const g of ['blon', 'arch', 'flash', 'title', 'infer']) {
    const r = await pg.evaluate(g => { try { if (!GAMES[g]) return 'nogame'; GM.id = g; GM.ex = { lv: 4 }; if (window.ARI && ARI[g]) { ARI[g](); } else if (G5INIT[g]) { G5INIT[g](); } return (GM.items || []).length + ' items, lv ' + JSON.stringify((GM.items || []).slice(0, 3).map(x => x.st ? x.st.lvl : (x.lvl || ''))); } catch (e) { return 'ERR ' + e.message; } }, g);
    console.log('game', g, r);
  }
  await pg.evaluate(() => go('worksheets')); await pg.waitForTimeout(400);
  console.log('ws first level', await pg.evaluate(() => document.querySelector('[data-wsc]') && document.querySelector('[data-wsc]').textContent));
  await pg.click('[data-wsc]'); await pg.waitForTimeout(500); await pg.screenshot({ path: 'l5_ws_' + tag + '.png', fullPage: false });
  await pg.click('#stupvout'); await pg.waitForTimeout(300);
  await pg.evaluate(id => { curId = id; SEC = 'read'; go('stats'); }, id); await pg.waitForTimeout(500);
  console.log('stats ok', (await pg.textContent('#main')).includes('דרגה'));
  console.log('overflow', await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
