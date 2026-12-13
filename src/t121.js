const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => { const b = await chromium.launch(); const errs = [];
  const pg = await b.newPage({ viewport: { width: 1000, height: 900 } }); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { window.__autoApprove = true;
    const log = window.__tlog = []; const F = { speaking: false, pending: false, paused: false, lose: false, mute: false, q: [],
      getVoices: () => [], addEventListener() {}, removeEventListener() {},
      cancel() { log.push('cancel'); F.q = []; F.speaking = false; clearTimeout(F.t); },
      pause() {}, resume() { F.paused = false; },
      speak(u) { log.push('speak:' + u.text.length + ':' + u.rate); F.q.push(u); if (!F.speaking) F.run(); },
      run() { const u = F.q.shift(); if (!u) { F.speaking = false; return; } if (F.mute) { F.speaking = false; return; } F.speaking = true;
        setTimeout(() => { u.dispatchEvent(new Event('start')); u.onstart && u.onstart({}); }, 20);
        F.t = setTimeout(() => { F.speaking = false; if (!F.lose) { u.onend && u.onend({}); } F.run(); }, 40 + u.text.length * 3); } };
    Object.defineProperty(window, 'speechSynthesis', { value: F, configurable: true }); window.__F = F; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  await pg.fill('#tdn', 'משה'); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300);
  await pg.evaluate(() => { stuScreen(Object.keys(P)[0]); delete cur().set.rate; __tlog.length = 0; CTTS.on = false; });
  // 1. rate missing used to throw before speaking
  await pg.evaluate(() => gmRead('שלום לכולם')); await pg.waitForTimeout(400);
  console.log('1 gmRead with no rate:', JSON.stringify(await pg.evaluate(() => __tlog)));
  // 2. cancel then speak at once: delayed, still spoken
  await pg.evaluate(() => { __tlog.length = 0; speechSynthesis.cancel(); gmRead('מילה'); gmRead('מילה שנייה'); }); await pg.waitForTimeout(500);
  console.log('2 quick repeat:', JSON.stringify(await pg.evaluate(() => __tlog)));
  // 3. long text split into parts, end reported once
  const long = 'זה משפט ארוך מאוד שבא לבדוק את החלוקה לחלקים קצרים. '.repeat(12);
  await pg.evaluate(t => { __tlog.length = 0; window.__end = 0; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.onend = () => window.__end++; speechSynthesis.speak(u); }, long); await pg.waitForTimeout(6000);
  console.log('3 long text parts:', await pg.evaluate(() => __tlog.filter(x => x.startsWith('speak')).length), 'end events', await pg.evaluate(() => __end));
  // 4. engine that never reports the end: reading a story still goes on
  await pg.evaluate(() => { __F.lose = true; __tlog.length = 0; window.__done = 0; speakList(['משפט אחד.', 'משפט שני.', 'משפט שלישי.'], 0, null, () => window.__done = 1); });
  await pg.waitForTimeout(14000);
  console.log('4 lost end events: spoken', await pg.evaluate(() => __tlog.filter(x => x.startsWith('speak')).length), 'finished', await pg.evaluate(() => __done));
  // 5. silent engine: retried once, then moves on
  await pg.evaluate(() => { __F.lose = false; __F.mute = true; __tlog.length = 0; window.__done = 0; speakList(['א ב ג.'], 0, null, () => window.__done = 1); });
  await pg.waitForTimeout(9000);
  console.log('5 silent engine:', JSON.stringify(await pg.evaluate(() => __tlog)), 'finished', await pg.evaluate(() => __done));
  // 6. server voice: sentence not prepared yet -> device voice quickly
  await pg.evaluate(() => { __F.mute = false; CTTS.on = true; CTTS.ready = true; __tlog.length = 0; window.__t0 = performance.now(); window.__st = 0; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance('משפט חדש לגמרי'); u.onstart = () => window.__st = performance.now() - __t0; speechSynthesis.speak(u); });
  await pg.waitForTimeout(2500);
  console.log('6 server voice miss -> device voice after ms', await pg.evaluate(() => Math.round(__st)), JSON.stringify(await pg.evaluate(() => __tlog)));
  console.log('ERRS', errs); await b.close(); })();
