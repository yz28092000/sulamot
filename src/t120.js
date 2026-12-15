const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  for (const [vw, vh, tag, game] of [[1100, 900, 'd', 'chase'], [390, 800, 'm', 'chase'], [1100, 900, 'd', 'rules']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh }, hasTouch: tag === 'm' }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(g => { stuScreen(Object.keys(P)[0]); gmOpen(g); }, game); await pg.waitForTimeout(300);
  await pg.click('#gstart'); await pg.waitForTimeout(1500);
  let tickets = 0;
  for (let s = 0; s < 400 && tickets < 2; s++) {
    if (await pg.locator('#arnext').count()) {
      tickets++; await pg.waitForTimeout(300);
      if (tag === 'm' && tickets === 1) await pg.screenshot({ path: '/tmp/chase_ticket_m.png' });
      const vis = await pg.locator('#arnext').isVisible(); const bar = await pg.locator('.gauto').count();
      console.log(tag, game, 'ticket', tickets, 'button visible', vis, 'auto bar', bar);
      if (vis) { try { await pg.locator('#arnext').click({ timeout: 4000 }); } catch (e) { console.log('  click failed:', e.message.split('\n')[0]); } } else await pg.waitForTimeout(2400);
      await pg.waitForTimeout(800);
      console.log('  overlay after click', await pg.locator('#chov').count(), 'view', await pg.evaluate(() => V.view + ' ' + GM.ph));
    }
    await pg.keyboard.press(String(1 + (s % 3))); await pg.waitForTimeout(150);
  }
  if (!tickets) console.log(tag, game, 'no ticket seen; ph', await pg.evaluate(() => GM.ph));
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
