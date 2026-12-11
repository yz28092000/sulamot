const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.addInitScript(() => {
    window.__autoApprove = true;
    window.webkitSpeechRecognition = function () { const me = this; window.__sr = me; me.start = () => setTimeout(() => me.onstart && me.onstart(), 30); me.stop = () => setTimeout(() => me.onend && me.onend(), 30); me.abort = me.stop; };
    window.SpeechRecognition = window.webkitSpeechRecognition;
    window.__say = (text, fin) => { const r = [{ transcript: text }]; r.isFinal = !!fin; const ev = { resultIndex: 0, results: [r] }; window.__sr.onresult(ev); };
  });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  await pg.evaluate(id => stuScreen(id), id); await pg.waitForTimeout(400);
  await pg.evaluate(() => startStory(ST[0].id)); await pg.waitForTimeout(600);
  console.log(tag, 'view', await pg.evaluate(() => V.view), 'mic', await pg.locator('#micgo').isVisible());
  await pg.click('#micgo'); await pg.waitForTimeout(400); console.log(' dbg', await pg.evaluate(() => RD.st + ' cd ' + !!RDX.cd + ' err ' + RD.err), errs);
  console.log(' countdown', await pg.locator('.rdxnum').textContent(), 'status', await pg.textContent('#micst'));
  await pg.screenshot({ path: 'rx_cd_' + tag + '.png' });
  await pg.evaluate(() => __say('אני כבר')); /* starts early: must not count */
  await pg.waitForTimeout(3700);
  console.log(' after cd overlay', await pg.locator('.rdxcd').count(), 'cur word', await pg.evaluate(() => (document.querySelector('.rdx-cur') || {}).textContent));
  const words = await pg.evaluate(() => STORY[G.sid].s.map(s => wtok(s)));
  const per = 400; let sent = 0; let n = 0;
  for (const sw of words) { let acc = []; for (const w of sw) { acc.push(w); n++; await pg.evaluate(t => __say(t, false), acc.join(' ')); await pg.waitForTimeout(per); if (n === 12) { console.log(' live cur at 12:', await pg.evaluate(() => [...document.querySelectorAll('#passage .karw')].findIndex(e => e.classList.contains('rdx-cur'))), 'done', await pg.locator('#passage .rdx-done').count(), 'pace', await pg.textContent('.paceval')); await pg.screenshot({ path: 'rx_live_' + tag + '.png' }); } }
    await pg.evaluate(t => __say(t, true), acc.join(' ')); sent++; if (n > 40) break; }
  await pg.click('#micstop'); await pg.waitForTimeout(800);
  console.log(' words', n, 'expected wpm', Math.round(60000 / per), 'result', await pg.evaluate(() => JSON.stringify({ wpm: RD.res && RD.res.wpm, wcpm: RD.res && RD.res.wcpm, exact: RD.res && RD.res.exact, acc: RD.res && RD.res.acc })), 'saved', await pg.evaluate(id => JSON.stringify(P[id].aloud.slice(-1)), id));
  /* manual mode */
  await pg.click('#rdxmango'); await pg.waitForTimeout(3700);
  for (let k = 0; k < 20; k++) { await pg.keyboard.press('Space'); await pg.waitForTimeout(300); }
  await pg.screenshot({ path: 'rx_man_' + tag + '.png' }); console.log(' classes', await pg.evaluate(() => [...document.querySelectorAll('#passage .karw')].slice(5,12).map(e => e.textContent + ':' + e.className + ':' + getComputedStyle(e).textDecorationLine + '/' + (e.parentElement.className)).join(' | ')));
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(100);
  console.log(' manual live', await pg.textContent('.rdxst'));
  await pg.click('#rdxend'); await pg.waitForTimeout(300);
  console.log(' manual result', await pg.evaluate(() => JSON.stringify(RDX.man && RDX.man.res)), 'expect ~200 wpm', await pg.evaluate(id => JSON.stringify(P[id].pace), id));
  await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
