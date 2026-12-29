const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1100, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  // add three learners: reading, writing, both
  for (const [n, s] of [['רון', 'read'], ['דן', 'write'], ['משה', 'both']]) {
    await pg.fill('#tdn', n); await pg.click(`[data-tds="${s}"]`); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(250);
  }
  const L = await pg.evaluate(() => Object.values(P).map(p => p.name + ':' + p.sec + ':' + secLabel(p)));
  console.log('learners', L.join(' | '));
  await pg.screenshot({ path: '/tmp/both_add.png' });
  console.log('tile', (await pg.locator('.tdtiles .tile').first().innerText()).replace(/\s+/g, ' '));
  // learner with both: screen
  const id = await pg.evaluate(() => Object.keys(P).find(k => P[k].sec === 'both'));
  await pg.evaluate(id => { stuScreen(id); }, id); await pg.waitForTimeout(400);
  console.log('view', await pg.evaluate(() => V.view + ' SEC ' + SEC), 'nav switch', await pg.locator('[data-a="swsec"]').textContent(), 'hero switch', await pg.locator('.h2sec button').count());
  console.log('tasks', (await pg.locator('.shlist li').allInnerTexts()).map(x => x.replace(/\s+/g, ' ')).join(' / '));
  await pg.screenshot({ path: '/tmp/both_read.png' });
  await pg.click('[data-h2sec="write"]'); await pg.waitForTimeout(300);
  console.log('after switch', await pg.evaluate(() => V.view + ' SEC ' + SEC + ' last ' + cur().set.lastSec), 'nav', await pg.locator('[data-a="swsec"]').textContent());
  await pg.screenshot({ path: '/tmp/both_write.png' });
  await pg.click('[data-h2sec="read"]'); await pg.waitForTimeout(300);
  console.log('hero switch back', await pg.evaluate(() => V.view + ' SEC ' + SEC));
  // games list in both modes
  await pg.evaluate(() => go('games')); await pg.waitForTimeout(200); const gr = await pg.locator('.gcard, [data-g]').count();
  // name login: learner appears in both ladders
  console.log('read users', await pg.evaluate(() => secUsers('read').map(i => P[i].name).join(',')), 'write users', await pg.evaluate(() => secUsers('write').map(i => P[i].name).join(',')));
  // plan screen label and games
  await pg.evaluate(id => { stuScreenEnd && stuScreenEnd(); planGo(id); }, id); await pg.waitForTimeout(300);
  console.log('plan', (await pg.locator('.adm-head p.small').first().innerText()).slice(0, 60));
  // edit: change a reader to both
  await pg.evaluate(() => { curId = null; SEC = null; go('tdash'); }); await pg.waitForTimeout(300);
  const rid = await pg.evaluate(() => Object.keys(P).find(k => P[k].name === 'רון'));
  await pg.click(`[data-tded="${rid}"]`); await pg.waitForTimeout(200); await pg.click('[data-tdes="both"]'); await pg.click('#tde button[type=submit]'); await pg.waitForTimeout(200);
  console.log('edited', await pg.evaluate(rid => P[rid].sec, rid));
  console.log('ERRS', errs); await b.close(); })();
