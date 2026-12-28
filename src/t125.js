const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1280, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); go('films'); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => { STU2.old = true; go('studio'); }); await pg.waitForTimeout(300);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/st_home.png' });
  console.log(tag, 'assets', await pg.evaluate(() => { const c = {}; Object.values(STA).forEach(a => c[a.cat] = (c[a.cat] || 0) + 1); return JSON.stringify(c) + ' bgs ' + Object.keys(STBG).length; }));
  await pg.locator('[data-stnew]').first().click(); await pg.waitForTimeout(500);
  const m = await pg.evaluate(() => { const m = stProj(); return { t: m.t, n: m.sc.length, sc: m.sc.slice(0, 4).map(s => s.bg + '/' + s.tod + ' [' + s.it.map(i => i.a).join(',') + '] ' + s.cap.slice(0, 40)) }; });
  console.log(tag, JSON.stringify(m, null, 1));
  if (tag === 'd') await pg.screenshot({ path: '/tmp/st_edit0.png' });
  console.log('view', await pg.evaluate(() => V.view), errs); await pg.click('[data-stsc="1"]'); await pg.waitForTimeout(200);
  // add a character, a building, an animal, a speech bubble
  for (const [cat, key] of [['ch', 'c:chas2'], ['ch', 'c:bake'], ['bd', 'b:bakery'], ['an', 'e:🐕'], ['tx', 't:say']]) {
    await pg.click(`[data-stcat="${cat === 'bd' ? 'sh' : cat}"]`); await pg.waitForTimeout(100);
    await pg.locator(`[data-sta="${key}"]`).click(); await pg.waitForTimeout(150);
  }
  console.log('after add', await pg.evaluate(() => JSON.stringify(stScene().it.map(i => i.a)) + ' sel ' + STU2.sel + ' cat ' + STU2.cat), errs); await pg.fill('#sttxt', 'בוקר טוב! מה תרצה לקנות?'); await pg.waitForTimeout(100);
  // drag the selected bubble
  const sel = await pg.evaluate(() => STU2.sel);
  const bb = await pg.locator(`[data-sti="${sel}"]`).boundingBox();
  await pg.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await pg.mouse.down(); await pg.mouse.move(bb.x + bb.width / 2 + 60, bb.y + bb.height / 2 - 20, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(200);
  console.log(tag, 'moved bubble', await pg.evaluate(s => { const it = stScene().it.find(x => x.id === s); return it.x + ',' + it.y + ' txt ' + it.txt; }, sel));
  // select the baker and use tools
  const baker = await pg.evaluate(() => stScene().it.find(x => x.a === 'c:bake').id);
  const b2 = await pg.locator(`[data-sti="${baker}"]`).boundingBox(); await pg.mouse.click(b2.x + b2.width / 2, b2.y + b2.height / 2); await pg.waitForTimeout(200);
  await pg.click('[data-stt="flip"]'); await pg.selectOption('[data-stp="pose"]', 'wave'); await pg.selectOption('[data-stp="ex"]', 'happy'); await pg.click('[data-stt="big"]'); await pg.waitForTimeout(200);
  // resize via handle
  const h = await pg.locator('.sth-s').boundingBox(); await pg.mouse.move(h.x + 6, h.y + 6); await pg.mouse.down(); await pg.mouse.move(h.x + 30, h.y + 30, { steps: 5 }); await pg.mouse.up();
  console.log(tag, 'baker', await pg.evaluate(id => JSON.stringify(stScene().it.find(x => x.id === id)), baker));
  if (tag === 'd') await pg.screenshot({ path: '/tmp/st_edit1.png' });
  if (tag === 'm') await pg.screenshot({ path: '/tmp/st_edit_m.png', fullPage: true });
  // backgrounds tab
  await pg.click('[data-stcat="bg"]'); await pg.waitForTimeout(150); await pg.click('[data-stbg="market"]'); await pg.click('[data-sttod="evening"]'); await pg.waitForTimeout(150);
  // scenes: add, duplicate, move
  await pg.click('#stadd'); await pg.click('[data-stscd="1"]'); await pg.click('[data-stmv="-1"]'); await pg.waitForTimeout(150);
  console.log(tag, 'scenes now', await pg.evaluate(() => stProj().sc.length + ' current ' + STU2.sc));
  await pg.click('#stundo'); await pg.waitForTimeout(100);
  // the character gallery picture
  if (tag === 'd') { await pg.click('[data-stcat="ch"]'); await pg.waitForTimeout(150); await pg.locator('.stlib').screenshot({ path: '/tmp/st_chars.png' }); await pg.click('[data-stcat="sh"]'); await pg.waitForTimeout(150); await pg.locator('.stlib').screenshot({ path: '/tmp/st_shops.png' }); await pg.click('[data-stcat="bg"]'); await pg.waitForTimeout(150); await pg.locator('.stlib').screenshot({ path: '/tmp/st_bgs.png' }); }
  // play
  await pg.click('#stplay'); await pg.waitForTimeout(1500);
  if (tag === 'd') await pg.screenshot({ path: '/tmp/st_play.png' });
  await pg.click('#stplnext'); await pg.waitForTimeout(1300); if (tag === 'd') await pg.screenshot({ path: '/tmp/st_play2.png' });
  await pg.click('#stplx'); await pg.waitForTimeout(200);
  console.log(tag, 'player closed', await pg.locator('#stplay').count() === 0, 'saved films', await pg.evaluate(() => cur().mvs.length));
  await pg.evaluate(() => go('studio')); await pg.waitForTimeout(200); if (tag === 'd') await pg.screenshot({ path: '/tmp/st_home2.png' });
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
