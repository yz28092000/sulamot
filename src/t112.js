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
  await pg.fill('#tdn', 'נועה'); await pg.fill('#tdl', 'כ'); await pg.fill('#tdf', 'נועה כהן');
  await pg.locator('#tdadd').screenshot({ path: 'nm_add_' + tag + '.png' });
  await pg.click('#tdadd button[type=submit]'); await pg.waitForTimeout(400);
  console.log(tag, 'msg', await pg.textContent('#tdmsg'), 'row', (await pg.locator('[data-tded]').first().textContent()));
  const id = await pg.evaluate(() => Object.keys(P)[0]);
  console.log(' rec', await pg.evaluate(id => P[id].name + ' | ' + P[id].full, id));
  await pg.click('[data-tded]'); await pg.waitForTimeout(300);
  console.log(' edit fields', await pg.inputValue('#tde_n'), await pg.inputValue('#tde_l'), await pg.inputValue('#tde_f'));
  await pg.fill('#tde_f', 'נועה כהנא'); await pg.click('#tde button[type=submit]'); await pg.waitForTimeout(300);
  console.log(' after edit', await pg.evaluate(id => P[id].name + ' | ' + P[id].full, id));
  console.log(' cert', await pg.evaluate(id => /נועה כהנא/.test(certHTML(P[id], { x: 'קראת 10 סיפורים', t: Date.now() })), id));
  console.log(' ws print', await pg.evaluate(id => { curId = id; WS = { sheet: wsGen('comp', 1, 1), ans: {} }; return wsPdfBlocks(false)[0].match(/שם: ([^<]*)/)[1]; }, id));
  console.log(' report private', await pg.evaluate(id => { curId = id; const h = rptHTML(P[id], 30, '', true); return /נועה כ\./.test(h) + ' full? ' + /כהנא/.test(h); }, id));
  await pg.close(); }
  console.log('ERRS', errs); await b.close();
})();
