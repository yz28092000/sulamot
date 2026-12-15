const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag] of [[1200, 900, 'd'], [390, 844, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  const cat = await pg.evaluate(() => { const it = cttsLibItems(); const g = {}; it.forEach(x => g[x.g] = (g[x.g] || 0) + 1); return { n: it.length, g, withSay: it.filter(x => x.s).length, chars: it.reduce((a, x) => a + (x.s || x.t).length, 0), ex: it.slice(1, 3) }; });
  console.log(tag, 'catalog', JSON.stringify(cat).slice(0, 400));
  // speaking a story sentence sends text without nikud + say with nikud
  await pg.evaluate(() => { window.__tts = []; CTTS.ready = true; CTTSX.direct = true; const u = new SpeechSynthesisUtterance(ST[0].s[0]); speechSynthesis.speak(u); });
  await pg.waitForTimeout(400);
  console.log(tag, 'sent', JSON.stringify(await pg.evaluate(() => (window.__tts || []).filter(x => x.text).slice(-1)[0])));
  // voice panel quick choice
  await pg.evaluate(() => ttsPanel()); await pg.waitForTimeout(600);
  console.log(tag, 'quick', await pg.locator('.cttsq').count() ? (await pg.locator('.cttsq').innerText()).replace(/\s+/g, ' ') : 'none');
  if (await pg.locator('[data-cttsq="Kore"]').count()) { await pg.click('[data-cttsq="Kore"]'); await pg.waitForTimeout(300); console.log(tag, 'voice now', await pg.evaluate(() => CTTS.voice)); }
  if (tag === 'd') await pg.locator('#ttsdlg .ttsbox').screenshot({ path: '/tmp/tts_panel.png' }).catch(() => {});
  await pg.evaluate(() => { const x = document.getElementById('ttsx'); if (x) x.click(); });
  // admin tab
  await pg.evaluate(() => { SB.admTab = 'tts'; go('sbadmin'); }); await pg.waitForTimeout(1200);
  console.log(tag, 'admin tab', await pg.locator('[data-sbt="tts"]').count(), (await pg.locator('#sbtab').innerText().catch(() => 'none')).replace(/\s+/g, ' ').slice(0, 200));
  if (await pg.locator('#ttslibgo').count()) { await pg.click('#ttslibgo'); await pg.waitForTimeout(1500); console.log(tag, 'msg', await pg.locator('#ttslibmsg').innerText()); }
  if (tag === 'd') await pg.screenshot({ path: '/tmp/tts_admin.png', fullPage: true });
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
