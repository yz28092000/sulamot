const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1100, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'דוד'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); P[curId].level = 5; }); await pg.waitForTimeout(300);
  console.log(tag, 'pool sizes', await pg.evaluate(() => SSCF.map(c => ssPool(c.a, c.b).length).join(',')));
  for (const lv of (tag === 'd' ? [0, 3, 4] : [2])) {
    await pg.evaluate(lv => { gmOpen('ssent'); GM.ex.lv = lv; gmIntro(); }, lv); await pg.waitForTimeout(200);
    await pg.click('#gstart'); await pg.waitForTimeout(600);
    for (let s = 0; s < 2; s++) {
      const info = await pg.evaluate(() => ({ w: GM.items[GM.i].w, x: GM.items[GM.i].x, lab: document.querySelector('#cgcv').getAttribute('aria-label') }));
      const map = {}; info.lab.replace(/^.*?: /, '').replace(/\. מקישים.*$/, '').split(', ').forEach(p => { const m = p.match(/^(\d+): (.+)$/); if (m) map[m[2]] = m[1]; });
      if (s === 0) { // one wrong pass first
        const wrongWord = info.x || info.w[1]; await pg.keyboard.press(map[wrongWord]); await pg.waitForTimeout(3600);
        console.log(tag, 'lv', lv, 'after mistake: score', await pg.locator('#socsb').innerText());
        if (lv === 0 && tag === 'd') await pg.screenshot({ path: '/tmp/ss_miss.png' });
      }
      for (let k = 0; k < info.w.length; k++) { await pg.keyboard.press(map[info.w[k]]); await pg.waitForTimeout(900); if (k === 1 && lv === 3 && tag === 'd') await pg.screenshot({ path: '/tmp/ss_mid.png' }); }
      await pg.waitForTimeout(1400);
      console.log(tag, 'lv', lv, 'sentence', info.w.join(' '), info.x ? '(extra ' + info.x + ')' : '', '| score', await pg.locator('#socsb').innerText(), '| fb', (await pg.locator('#arfb').innerText()).replace(/\s+/g, ' ').slice(0, 80));
      if (lv === 0 && s === 0 && tag === 'd') await pg.screenshot({ path: '/tmp/ss_goal.png' });
      if (tag === 'm' && s === 0) await pg.screenshot({ path: '/tmp/ss_m.png' });
      await pg.locator('#arfb button').first().click(); await pg.waitForTimeout(500);
    }
    console.log(tag, 'lv', lv, 'sc so far', await pg.evaluate(() => GM.sc + '/' + GM.i));
  }
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
