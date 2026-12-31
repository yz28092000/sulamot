/* the personal area has tabs: details, messages with the admin, my institutions; no messages button in the header */
const { chromium } = require('playwright'), fs = require('fs'); eval(fs.readFileSync('t80.js', 'utf8').match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {}), errs = [], ok = (c, m) => { if (!c) errs.push(m); };
  for (const [w, h] of [[1366, 768], [390, 844]]) for (const [n, em, job] of [['אבי לוי', 'r@x.co', 'teacher'], ['משה כהן', 'ot@x.co', 'ot'], ['מנהל', 'yz28092000@gmail.com', 'teacher']]) {
    const adm = em[0] === 'y', pg = await b.newPage({ viewport: { width: w, height: h } }), T = w + ' ' + job + (adm ? ' admin ' : ' '); pg.on('pageerror', e => errs.push(T + String(e.stack || e).slice(0, 300)));
    await pg.addInitScript(() => { window.__ez = 1; window.__autoApprove = true; });
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route('https://fonts.googleapis.com/**', r => r.abort());
    await pg.goto('file://' + __dirname + '/supabase/_test.html'); await pg.waitForTimeout(700); if (!adm) { /* the admin's key exists first */ await mockUp(pg, 'מנהל', 'yz28092000@gmail.com', 'secret1', 'teacher'); await pg.evaluate(() => { teacherIn(sbTeacher()); SB.admTab = 'msg'; go('sbadmin'); }); await pg.waitForTimeout(900); await pg.fill('#sbtab input[type=password]', 'secret1'); await pg.click('#sbtab form .btn.primary'); await pg.waitForTimeout(2000); }
    await mockUp(pg, n, em, 'secret1', job);
    const E = (f, a) => pg.evaluate(f, a), S = ms => pg.waitForTimeout(ms || 400), cards = () => E(() => [...document.querySelectorAll('#main > *')].filter(x => x.checkVisibility()).map(x => (x.querySelector('h1,h2') || x).textContent.trim().slice(0, 24)));
    await E(j => { teacherIn(sbTeacher()); setMyJob(j); go('tdash'); }, job); await S(600);
    ok(!(await pg.$('#sbmsgb')), T + 'no header button');
    if (!adm) { await E(() => sbBadge(2)); ok(await pg.isVisible('#sbmb') && await pg.isVisible('#sbmb4'), T + 'number of new messages'); await pg.click('#sbmb'); await S(700); ok(await E(() => V.view === 'me' && ME.tab === 'msg'), T + 'the number opens the messages'); await E(() => go('tdash')); await S(); }
    else { await E(() => sbBadge(2)); ok((await pg.innerText('#sbadmb')) === '2', T + 'number on the admin button'); }
    await pg.click('#tdme'); await S(700);
    const tabs = await E(() => [...document.querySelectorAll('.mets button')].filter(x => x.checkVisibility()).map(x => x.firstChild.textContent.trim())); ok(tabs.join() === (adm ? 'פרטים והגדרות,המוסדות שלי' : 'פרטים והגדרות,הודעות,המוסדות שלי'), T + 'tabs ' + tabs);
    let c = await cards(); ok(c.length > 4 && !c.includes('המוסדות שלי'), T + 'details ' + c);
    if (!adm) { await pg.click('.mets [data-met="msg"]'); await S(900); c = await cards(); ok(c.length === 3 && await pg.isVisible('#memsg input[type=password], #memsg textarea'), T + 'messages ' + c); await pg.fill('#memsg input[type=password]', 'secret1'); await pg.click('#memsg button[type=submit], #memsg .btn.primary'); await S(2500); ok(await pg.isVisible('#sbmtx'), T + 'box ' + (await pg.innerText('#memsg')).slice(0, 120)); ok(await E(() => document.documentElement.scrollWidth <= innerWidth + 1), T + 'messages wide'); await pg.fill('#sbmtx', 'שלום, זו בדיקה'); await pg.click('#sbmgo'); await S(900); ok((await pg.innerText('#sbthread')).includes('זו בדיקה'), T + 'sent ' + (await pg.innerText('#sbmnote'))); if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT + '/' + w + job + '_msg.png' }); }
    await pg.click('.mets [data-met="inst"]'); await S(700); c = await cards(); ok(c.length === 3 && await pg.isVisible('#instaccf'), T + 'institutions ' + c); await pg.fill('#instaccn', 'ישיבה לדוגמה'); await pg.selectOption('#instaccr', 'staff'); await pg.click('#instaccf [type=submit]'); await S(700); ok((await pg.innerText('#instacc')).includes('ישיבה לדוגמה'), T + 'joined'); if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT + '/' + w + job + (adm ? 'A' : '') + '_inst.png' });
    ok(await E(() => document.documentElement.scrollWidth <= innerWidth + 1), T + 'wide');
    await pg.click('.mets [data-met="set"]'); await S(); await pg.click('[data-ui="con"][data-v="1"]'); await S(); ok(await E(() => ME.tab === 'set' && document.querySelectorAll('.mets').length === 1), T + 'settings');
    await E(() => go('tdash')); await S(500); ok(await E(() => !$('main').hasAttribute('data-met') && $('main').innerText.length > 80), T + 'dashboard again'); await pg.close();
  }
  console.log('ERRS', errs); await b.close();
})();
