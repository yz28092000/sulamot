const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync('t80.js', 'utf8'); eval(src.match(/async function mockUp[^\n]*/)[0].replace('async function mockUp', 'global.mockUp = async function'));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'd'], [390, 'm']]) {
  const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(e.message)); pg.on('dialog', d => d.accept());
  await pg.addInitScript(() => { window.__autoApprove = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route('https://fonts.googleapis.com/**', r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await mockUp(pg, 'יצחק', 'yz28092000@gmail.com', 'admin12', 'teacher'); await pg.waitForTimeout(800);
  for (const n of ['משה', 'דוד', 'יעקב']) { await pg.fill('#tdn', n); await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(300); }
  console.log(tag, 'msg', await pg.textContent('#tdmsg'), 'tags', await pg.locator('.pctag').allTextContents());
  await pg.click('[data-tdt="code"]'); await pg.waitForTimeout(400);
  console.log(' table', (await pg.locator('.pctab tbody tr').allInnerTexts()).map(x => x.replace(/\s+/g, ' ')).join(' | '));
  await pg.screenshot({ path: 'pc_tab_' + tag + '.png', fullPage: true });
  const codes = await pg.evaluate(() => Object.keys(P).map(id => [P[id].name, P[id].pc]));
  await pg.evaluate(() => go('role')); await pg.waitForTimeout(400);
  await pg.click('#rstu'); await pg.waitForTimeout(800);
  await pg.screenshot({ path: 'pc_login_' + tag + '.png', fullPage: true });
  console.log(' step', await pg.evaluate(() => SL.step), 'names shown', await pg.locator('.slname').count());
  await pg.fill('#pcin', 'ק99'); await pg.click('#pcform button[type=submit]'); await pg.waitForTimeout(600);
  console.log(' wrong', await pg.textContent('#pcmsg2'));
  const eng = { 'ק': 'e', 'ר': 'r', 'א': 't', 'ט': 'y', 'ו': 'u', 'פ': 'p', 'ש': 'a', 'ד': 's', 'ג': 'd', 'כ': 'f', 'ע': 'g', 'י': 'h', 'ח': 'j', 'ל': 'k', 'ז': 'z', 'ס': 'x', 'ב': 'c', 'ה': 'v', 'נ': 'b', 'מ': 'n', 'צ': 'm', 'ת': ',' };
  const [nm, code] = codes[1]; await pg.fill('#pcin', ''); await pg.type('#pcin', eng[code[0]] + code.slice(1)); console.log(' typed', await pg.inputValue('#pcin'), 'expect', code);
  await pg.click('#pcform button[type=submit]'); await pg.waitForTimeout(1200);
  console.log(' in as', await pg.evaluate(() => ROLE + ' ' + (cur() && cur().name) + ' view ' + V.view), 'expect', nm);
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
