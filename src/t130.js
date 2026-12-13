const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [vw, vh, tag, contacts] of [[1280, 800, 'd', false], [390, 844, 'm', true]]) {
  const pg = await b.newPage({ viewport: { width: vw, height: vh } }); pg.on('pageerror', e => errs.push(e.message));
  if (contacts) await pg.addInitScript(() => { window.ContactsManager = function () {}; navigator.contacts = { select: () => Promise.resolve([{ name: ['צבי וינגוט'], tel: ['054-123-4567'] }]) }; });
  await pg.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ path: 'supabase/mocksb.js', contentType: 'application/javascript' }));
  await pg.route(/fonts\.googleapis/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await pg.goto('file://' + process.cwd() + '/supabase/_test.html'); await pg.waitForTimeout(700);
  await pg.evaluate(() => { SB.cli.from = function () { var o = { update: () => o, eq: () => Promise.resolve({}) }; return o; };
    var A = { joins: [{ id: 'j1', name: 'צבי', email: 'a@b.com', status: 'approved', token: 'TOK', created_at: new Date().toISOString() }] };
    $("main").innerHTML = sbJoinHTML(A); sbJoinBind(A); });
  await pg.click('[data-sbwa]'); await pg.waitForTimeout(200);
  if (contacts) { await pg.click('#sbwapick'); await pg.waitForTimeout(200); } else { await pg.fill('#sbwaph', '050-7654321'); }
  console.log(tag, await pg.evaluate(() => $('sbwawho').textContent + ' | ' + $('sbwago').href.slice(0, 40)));
  await pg.screenshot({ path: '/tmp/wa_' + tag + '.png', fullPage: true }); await pg.close(); }
  console.log('ERRS', errs); await b.close(); })();
