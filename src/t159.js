/* the entrance board and Google: the button only when Google is on; a known person goes in, a new one gets the registration form, waits, is approved by the admin and goes in */
const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
let css = ''; const R = process.env.FONTS; if (R) for (const F of ['Fredoka', 'Assistant']) for (const w of [400, 500, 600, 700]) for (const [s, u] of [['hebrew', 'U+0590-05FF,U+200C-2010,U+25CC'], ['latin', 'U+0000-00FF,U+2000-206F']]) { const l = F.toLowerCase(); css += `@font-face{font-family:${F};font-weight:${w};unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(`${R}/x_fontsource-${l}-6.0.0.tgz/package/files/${l}-${s}-${w}-normal.woff2`).toString('base64')})}`; }
(async () => { const b = await chromium.launch(), errs = [], bad = [], OUT = process.env.OUT || '/tmp', ok = (c, m) => { if (!c) bad.push(m); };
  for (const [vw, vh, tag] of [[1280, 860, 'd'], [390, 844, 'm']]) {
    const cx = await b.newContext({ viewport: { width: vw, height: vh } }), pg = await cx.newPage(); pg.setDefaultTimeout(8000); pg.on('pageerror', e => errs.push(tag + ' ' + e.message)); let on = false;
    await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' })); await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: css, contentType: 'text/css' }));
    await pg.route(/auth\/v1\/settings/, r => r.fulfill({ json: { external: { google: on } }, headers: { 'access-control-allow-origin': '*' } }));
    const w = ms => pg.waitForTimeout(ms), view = () => pg.evaluate(() => V.view + '/' + (SB.mode || '')), shot = n => pg.screenshot({ path: `${OUT}/gg_${tag}_${n}.png`, fullPage: vw < 500 || n !== 'door' }), wide = async n => ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ' wide ' + n);
    const load = async () => { await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await w(2600); };
    await load(); ok(await pg.locator('.ggbtn:visible').count() === 0, tag + ' button while Google is off'); ok(await pg.locator('.dr-reg').isVisible(), tag + ' sign up'); await shot('off');
    on = true; await load(); ok(await pg.locator('.ggbtn:visible').count() === 1, tag + ' no button'); await shot('door'); await wide('door');
    await pg.click('[data-door=tea]'); await w(300); ok(await pg.locator('.ggbtn:visible').count() === 1, 'in form'); await shot('in'); await wide('in'); await pg.click('[data-frhome]'); await w(200); await pg.click('.dr-reg'); await w(200); await shot('up'); await wide('up'); await pg.click('[data-frhome]'); await w(200);
    // the Google window was closed
    await pg.click('.ggbtn'); await w(1800); ok(/לא הושלמה/.test(await pg.locator('#sbmsg').innerText()), tag + ' cancelled'); ok(!/error/.test(pg.url()), 'address ' + pg.url());
    // a new person
    await pg.evaluate(() => localStorage.setItem('__gmail', 'yosef@gmail.com')); await pg.click('.ggbtn'); await w(1800); ok(await view() === 'sbauth/gjoin', tag + ' form: ' + await view()); ok(await pg.inputValue('#gjn') === 'יוסף מגוגל', 'name'); await shot('form'); await wide('form');
    await pg.click('#gjgo'); ok(/תפקיד/.test(await pg.locator('#gjmsg').innerText()), 'role needed'); await pg.selectOption('#gjj', 'teacher'); await pg.click('#gjgo'); ok(/תקנון/.test(await pg.locator('#gjmsg').innerText()), 'terms needed'); await pg.check('#gjagr'); await pg.click('#gjgo'); await w(600); ok(await pg.evaluate(() => V.view) === 'sbwait', tag + ' waits: ' + await view()); await shot('wait');
    await pg.click('#sbwout'); await w(300);
    // the admin approves
    await load(); await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await w(600); await pg.evaluate(() => { SB.admTab = 'acc'; go('sbadmin'); }); await w(700); ok(await pg.locator('.sbpend').first().innerText().then(t => /yosef@gmail\.com/.test(t) && /Google/.test(t)), tag + ' request at the admin'); await pg.locator('[data-sbst=approved]').first().click(); await w(400); ok(await pg.evaluate(() => !!window.__gappr), 'approved with a mail'); await pg.evaluate(() => sbLogout()); await w(600);
    // now he is known
    await pg.evaluate(() => sessionStorage.clear()); await load(); await pg.locator('.ggbtn:visible').first().click(); await w(2200); ok(await pg.evaluate(() => SB.on && V.view) === 'tdash', tag + ' goes in: ' + await view());
    // a new one who gives up
    await pg.evaluate(() => sbLogout()); await w(500); await pg.evaluate(() => localStorage.setItem('__gmail', 'other@gmail.com')); await load(); await pg.locator('.ggbtn:visible').first().click(); await w(1800); await pg.click('#gjx'); await w(300); ok(/^door/.test(await view()), tag + ' not now: ' + await view()); await cx.close(); }
  console.log('BAD', bad, 'ERRS', errs); await b.close(); })();
