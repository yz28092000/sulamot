/* =====================================================================
   Site only: subscriptions and plans, demo mode, weekly emails, backups,
   statistics, and sending a report by email. All managed from the admin panel.
   ===================================================================== */
var FEATS = [["probes", "מבדקים ומעקב אוטומטי בתוכנית האישית"], ["reports", "דוחות התקדמות להורים"], ["worksheets", "דפי עבודה מהספרייה"], ["wsprint", "מאגר דפי עבודה להדפסה"], ["ai", "בדיקה אוטומטית של צילום דף"], ["assess", "טופס הערכת קריאה וכתיבה"], ["mail", "מיילים שבועיים"]];
var SUBD = { enforce: false, lock: "soft", trial_days: 30, warn_days: 14, msg: "תקופת הניסיון או המנוי הסתיימו. כדי להמשיך להשתמש בכל הכלים, פונים אלינו.", contact_email: "", contact_phone: "", show_plans: true };
var DEMOD = { on: false, label: "כניסה להדגמה", title: "הדגמה של סולמאות", intro: "מורה לדוגמה עם תלמידים לדוגמה. אפשר ללחוץ על הכול, ושום דבר לא נשמר.", banner: "מצב הדגמה: הנתונים לדוגמה ולא נשמרים.", minutes: 30, weeks: 8, teacher: "מורה להדגמה", start: "tdash", feats: FEATS.map(function (f) { return f[0]; }),
  learners: [{ name: "נועם כ.", sec: "read", level: 1, prof: "up" }, { name: "שירה ל.", sec: "read", level: 2, prof: "flat" }, { name: "יוסי מ.", sec: "write", level: 2, prof: "up" }, { name: "מרים ד.", sec: "write", level: 1, prof: "down" }] };
var MAILD = { on: false, day: 5, parents: true, staff: true, subject: "סולמאות: סיכום השבוע", footer: "", backup_day: 0, backup_keep: 8 };
var PROFN = { up: "מתקדם יפה", flat: "בלי שינוי", down: "בנסיגה", mixed: "עליות וירידות" };
var SUBS = { cfg: null, me: null, plans: null, rows: null, edit: null, pedit: null, msg: "", q: "", st: "" };
var DEMO = { cfg: null, on: false, t0: 0, tm: null };
var SBX = { mail: null, bk: null, bkmsg: "" };
function sbCfgGet(k) { return SB.cli.from("app_config").select("value").eq("key", k).then(function (r) { return r && !r.error && r.data && r.data[0] ? r.data[0].value : null; }, function () { return null; }); }
function sbCfgPut(k, v) { return SB.cli.from("app_config").upsert({ key: k, value: v, updated_at: new Date().toISOString() }, { onConflict: "key" }); }
function sbToday() { return new Date().toISOString().slice(0, 10); }
function sbMerge(d, v) { return Object.assign(JSON.parse(JSON.stringify(d)), v || {}); }

/* ---------- loading the settings and the user's own subscription ---------- */
function sbXLoad() {
  if (!SB.cli) return Promise.resolve();
  return Promise.all([sbCfgGet("subs"), sbCfgGet("demo"), sbCfgGet("mail")]).then(function (r) {
    SUBS.cfg = sbMerge(SUBD, r[0]); DEMO.cfg = sbMerge(DEMOD, r[1]); SBX.mail = sbMerge(MAILD, r[2]);
    if (SB.user && SB.on) return SB.cli.rpc("my_subscription").then(function (x) { SUBS.me = x && !x.error ? x.data : null; }, function () { SUBS.me = null; });
  }).then(function () { if (V.view === "sbauth" && !SB.user) render(); else if (SB.on) render(true); });
}
(function () { var o = sbCfgLoad; sbCfgLoad = function () { var a = o.apply(this, arguments); sbXLoad(); return a; }; })();
(function () { var o = sbShareLoad; sbShareLoad = function () { var a = o.apply(this, arguments); sbXLoad(); return a; }; })();

function subTrialLeft() {
  var c = SUBS.cfg || SUBD, made = SB.user && SB.user.created_at ? Date.parse(SB.user.created_at) : Date.now();
  return Math.ceil((made + (c.trial_days || 0) * 864e5 - Date.now()) / 864e5);
}
function subActive() { var s = SUBS.me; return !!(s && (s.status === "active" || s.status === "trial") && (!s.ends || s.ends >= sbToday())); }
function subBlocked() { var c = SUBS.cfg; return !!(SB.on && !SB.admin && !DEMO.on && c && c.enforce && !subActive() && subTrialLeft() <= 0); }
FEAT = function (k) {
  if (DEMO.on) return ((DEMO.cfg && DEMO.cfg.feats) || []).indexOf(k) >= 0;
  var c = SUBS.cfg; if (!SB.on || SB.admin || !c || !c.enforce) return true;
  if (subActive()) return (SUBS.me.features || []).indexOf(k) >= 0;
  return subTrialLeft() > 0;
};
(function () { var o = sbAiCall; sbAiCall = function () { if (!FEAT("ai")) return Promise.reject({ code: "not_granted" }); return o.apply(this, arguments); }; })();

/* ---------- report by email ---------- */
function sbSendReport(to, subject, html, cc) {
  return SB.cli.functions.invoke("mailer", { body: { action: "report", to: to, cc: cc || [], subject: subject, html: html } }).then(function (r) { return !!(r && r.data && r.data.ok); }, function () { return false; });
}

/* ---------- what users see: trial and subscription notices, the blocked screen ---------- */
function subNoticeHTML() {
  var c = SUBS.cfg; if (!SB.on || SB.admin || DEMO.on || !c || !c.enforce) return "";
  if (subActive()) {
    var s = SUBS.me; if (!s.ends) return ""; var left = Math.ceil((Date.parse(s.ends) - Date.now()) / 864e5) + 1;
    return left <= (c.warn_days || 14) ? '<div class="subnote" role="status">המנוי של ' + esc(s.org || "") + ' מסתיים בעוד ' + left + ' ימים, ב־' + esc(new Date(s.ends).toLocaleDateString("he-IL")) + '. לחידוש פונים להנהלה.</div>' : "";
  }
  var t = subTrialLeft();
  if (t > 0) return t <= (c.warn_days || 14) ? '<div class="subnote" role="status">נשארו ' + t + ' ימים בתקופת הניסיון. ' + subContact(c) + '</div>' : "";
  return '<div class="subnote bad" role="status">' + esc(c.msg) + ' ' + subContact(c) + '</div>';
}
function subContact(c) { var a = []; if (c.contact_email) a.push('<a href="mailto:' + esc(c.contact_email) + '" dir="ltr">' + esc(c.contact_email) + '</a>'); if (c.contact_phone) a.push('<a href="tel:' + esc(c.contact_phone.replace(/[^0-9+]/g, "")) + '" dir="ltr">' + esc(c.contact_phone) + '</a>'); return a.length ? "לפרטים: " + a.join(" · ") : ""; }
function renderSbSub() {
  var c = SUBS.cfg || SUBD;
  var h = '<section class="card sbauth"><div class="sbauth-logos">' + slmLogo("full") + '</div><h1>אין כרגע מנוי פעיל</h1><p>' + esc(c.msg) + '</p><p>' + subContact(c) + '</p>';
  if (c.show_plans && SUBS.plans && SUBS.plans.length) h += '<div class="subplans">' + SUBS.plans.filter(function (p) { return p.active && p.public_show; }).map(subPlanCard).join("") + '</div>';
  h += '<div class="nav-row"><button class="btn" id="subme">האזור האישי</button><button class="btn quiet" id="subout">יציאה</button></div></section>';
  $("main").innerHTML = h;
  $("subout").addEventListener("click", function () { sbLogout(); });
  $("subme").addEventListener("click", function () { go("me"); });
}
var PERN = { month: "לחודש", year: "לשנה", once: "תשלום חד־פעמי", free: "חינם" };
function subPlanCard(p) {
  return '<article class="subplan"><h3>' + esc(p.name) + '</h3><p class="subprice"><b>' + (p.period === "free" ? "חינם" : Number(p.price).toLocaleString("he-IL") + ' ' + (p.currency === "ILS" ? "₪" : esc(p.currency))) + '</b> <span class="small">' + (p.period === "free" ? "" : PERN[p.period]) + '</span></p>' +
    (p.descr ? '<p class="small">' + esc(p.descr) + '</p>' : '') + '<ul class="small"><li>עד ' + p.seats + ' אנשי צוות</li><li>עד ' + p.learners_max + ' תלמידים</li>' + (p.trial_days ? '<li>' + p.trial_days + ' ימי ניסיון</li>' : '') +
    FEATS.filter(function (f) { return (p.features || []).indexOf(f[0]) >= 0; }).map(function (f) { return '<li>' + f[1] + '</li>'; }).join("") + '</ul></article>';
}
(function () {
  var o = render;
  render = function () {
    if (SB.on && subBlocked() && (SUBS.cfg.lock === "hard") && ["sbsub", "me", "sbmsg", "sbfb", "sbauth", "load"].indexOf(V.view) < 0) {
      if (!SUBS.plans) SB.cli.from("plans").select("*").order("sort").then(function (r) { SUBS.plans = r && !r.error ? r.data : []; if (V.view === "sbsub") renderSbSub(); });
      V.view = "sbsub";
    }
    if (V.view === "sbsub") { $("main").className = "page"; renderSbSub(); return; }
    o.apply(this, arguments);
    try {
      var m = $("main"); if (!m) return;
      if (SB.on && V.view === "tdash" && !m.querySelector(".subnote")) { var n = subNoticeHTML(); if (n) m.insertAdjacentHTML("afterbegin", n); }
      if (V.view === "tdash" && !FEAT("assess")) { var t = m.querySelector('[data-tdt="asm"]'); if (t) t.hidden = true; }
      if (DEMO.on) demoBar();
    } catch (e) {}
  };
})();

/* ---------- demo mode: sample learners in this browser only ---------- */
function demoSeed(spec, weeks, i) {
  var lv = Math.max(1, Math.min(3, +spec.level || 1)), p = newProfile(spec.name, lv), now = Date.now(), D = 864e5, W = 7 * D;
  p.sec = spec.sec === "write" ? "write" : "read";
  var slope = { up: 2.2, flat: 0.3, down: -1.4, mixed: 0.8 }[spec.prof] || 1, base = 26 + lv * 14 + i * 3, wbase = 58 + lv * 6;
  var stories = ST.filter(function (s) { return s.lvl === lv; });
  for (var w = weeks; w >= 0; w--) {
    var t = now - w * W - (i * 3600000), k = weeks - w, jig = spec.prof === "mixed" ? (k % 2 ? -4 : 4) : ((k * 7 + i) % 5) - 2;
    p.aloud.push({ t: t, s: stories[k % stories.length].id, sc: -1, acc: Math.min(0.99, 0.9 + k * 0.006 * Math.sign(slope + 0.01)), n: 45, wpm: Math.max(10, Math.round(base + slope * k + jig)), pr: k === 0 ? 1 : 0 });
    p.writes.push({ t: t + 3600000, sid: stories[(k + 1) % stories.length].id, ti: stories[(k + 1) % stories.length].title, m: "dict", nb: 1, n: 24, w: 24, ms: 0, acc: Math.max(20, Math.min(99, Math.round(wbase + slope * 1.3 * k + jig))), sp: 3, va: 0, mi: 1, ex: 0, rl: [], rn: 0, hw: [], gp: "", kpm: null, fix: 0, ps: 0, cf: { "ט/ת": 1 }, ec: [], pr: k === 0 ? 1 : 0 });
    for (var r = 0; r < 3; r++) p.reads.push({ t: t - r * D, s: stories[(k + r) % stories.length].id, sc: 60 + ((k * 13 + r * 7) % 40) });
    p.games.push({ g: Object.keys(GAMES)[(k + i) % Object.keys(GAMES).length], t: t - 2 * D, sc: 55 + ((k * 11) % 45) });
  }
  ["ספר", "שולחן", "תפוח", "מחברת"].forEach(function (x, j) { if (j <= i) try { (p.errs = p.errs || {})[x] = { n: 2, t: now - j * D, ok: 0 }; } catch (e) {} });
  p.created = now - (weeks + 1) * W;
  return p;
}
function demoStart() {
  var c = DEMO.cfg || DEMOD; try { sbClearLocal(); } catch (e) {}
  DEMO.on = true; DEMO.t0 = Date.now(); mode = "local"; SB.job = "teacher"; try { LSO.set.call(localStorage, "slm_job", "teacher"); } catch (e) {} P = {}; PA = P; SEC = null; curId = null;
  teacherIn({ id: "demo", n: c.teacher || "מורה להדגמה", code: "DEMO01" });
  var tries = 0, iv = setInterval(function () {
    if (V.view !== "tdash" && ++tries < 40) return; clearInterval(iv);
    var weeks = Math.max(2, Math.min(20, +c.weeks || 8)), first = null;
    (c.learners || []).slice(0, 12).forEach(function (spec, i) {
      var id = "demo" + i; P[id] = demoSeed(spec, weeks, i); persist(id); if (!first) first = id;
      try { apRun(id); var p = P[id]; (p.goals || []).forEach(function (g) { if (g.auto && !g.closed) { g.start = p.created + 7 * 864e5; g.la = g.start; g.by = g.start + 16 * 7 * 864e5; g.target = g.m === "spell" ? Math.min(98, g.base + 24) : g.base + 30; g.adj = [{ t: g.start, x: "התוכנית נבנתה לפי מבדק הפתיחה." }]; } }); apRun(id); persist(id); } catch (e) {}
    });
    if (c.start === "plan" && first) planGo(first); else go("tdash");
    DEMO.tm = setTimeout(demoEnd, Math.max(5, +c.minutes || 30) * 60000);
  }, 100);
}
function demoEnd() { clearTimeout(DEMO.tm); DEMO.on = false; try { sbClearLocal(); sessionStorage.clear(); } catch (e) {} location.reload(); }
function demoBar() {
  if ($("demobar")) { demoTick(); return; }
  var c = DEMO.cfg || DEMOD, d = document.createElement("div"); d.id = "demobar"; d.setAttribute("role", "status");
  d.innerHTML = '<span>' + esc(c.banner) + ' <b id="demot"></b></span><button class="btn sm" id="demoout">יציאה מההדגמה</button>';
  document.body.insertBefore(d, document.body.firstChild); $("demoout").addEventListener("click", demoEnd); demoTick();
  if (!DEMO.iv) DEMO.iv = setInterval(demoTick, 30000);
}
function demoTick() { var e = $("demot"); if (!e || !DEMO.on) return; var c = DEMO.cfg || DEMOD, left = Math.max(0, Math.ceil(((+c.minutes || 30) * 60000 - (Date.now() - DEMO.t0)) / 60000)); e.textContent = "נשארו " + left + " דקות."; }
(function () {
  var o = renderSbWelcome;
  renderSbWelcome = function () {
    o.apply(this, arguments);
    var c = DEMO.cfg; if (!c || !c.on) return;
    var btns = document.querySelector(".sbwel-btns"); if (!btns) return;
    var b = document.createElement("button"); b.className = "sbwel-btn demo"; b.id = "demogo";
    b.innerHTML = '<b>' + esc(c.label || "כניסה להדגמה") + '</b><span>' + esc(c.intro || "") + '</span>';
    btns.appendChild(b); b.addEventListener("click", demoStart);
  };
})();
(function () { var o = persist; persist = function (id) { if (DEMO.on && SB.on) return; return o.apply(this, arguments); }; })();

/* ---------- personal area: weekly email preference ---------- */
(function () {
  var oh = sbMeSecurityHTML, ob = sbMeBind;
  sbMeSecurityHTML = function () { return oh.apply(this, arguments) + '<h3>מיילים</h3><label class="small"><input type="checkbox" id="mewm"> לקבל פעם בשבוע מייל עם סיכום ההתקדמות של התלמידים שלי</label><p class="small" id="mewmm" role="status"></p>'; };
  sbMeBind = function () {
    ob.apply(this, arguments); var cb = $("mewm"); if (!cb || !SB.user) return;
    SB.cli.from("profiles").select("weekly_mail").eq("id", SB.user.id).then(function (r) { if (r && !r.error && r.data && r.data[0]) cb.checked = r.data[0].weekly_mail !== false; });
    cb.addEventListener("change", function () { SB.cli.from("profiles").update({ weekly_mail: cb.checked }).eq("id", SB.user.id).then(function (r) { $("mewmm").textContent = r && r.error ? "השינוי לא נשמר." : (cb.checked ? "נשמר. המייל יגיע פעם בשבוע." : "נשמר. לא יישלחו מיילים שבועיים."); }); });
  };
})();

/* ---------- admin tabs ---------- */
(function () {
  var oT = sbAdmTabs;
  sbAdmTabs = function () { return oT().replace('</div>', '<button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === "subs") + '" data-sbt="subs">מנויים</button><button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === "demo") + '" data-sbt="demo">הדגמה</button><button class="adm-tab" role="tab" aria-selected="' + (SB.admTab === "bk") + '" data-sbt="bk">מיילים, גיבוי ומדדים</button></div>'); };
  var oR = renderSbAdmin;
  renderSbAdmin = function () {
    var t = SB.admTab;
    if ((t === "subs" || t === "demo" || t === "bk") && SB.adm && !SB.adm.loading && !SB.adm.err) {
      SB.admTab = "__x"; oR.apply(this, arguments); SB.admTab = t;
      var m = $("main"), tabs = m.querySelector(".adm-tabs"); if (!tabs) return;
      tabs.outerHTML = sbAdmTabs();
      each("[data-sbt]", function (b) { b.addEventListener("click", function () { SB.admTab = b.getAttribute("data-sbt"); renderSbAdmin(); }); });
      var after = m.querySelector(".adm-tabs"); while (after.nextSibling) after.nextSibling.remove();
      after.insertAdjacentHTML("afterend", '<div id="sbtab"></div>');
      if (!SUBS.cfg) { $("sbtab").innerHTML = '<section class="card"><p>טוען…</p></section>'; sbXLoad().then(function () { renderSbAdmin(); }); return; }
      (t === "subs" ? sbAdmSubs : (t === "demo" ? sbAdmDemo : sbAdmBk))(SB.adm);
      return;
    }
    oR.apply(this, arguments);
  };
})();

/* subscriptions tab */
function subPlanName(id) { var p = (SUBS.plans || []).filter(function (x) { return x.id === id; })[0]; return p ? p.name : "—"; }
var SUBSTN = { trial: "ניסיון", active: "פעיל", paused: "מושהה", expired: "פג תוקף", cancelled: "בוטל" };
function sbAdmSubs(A) {
  var host = $("sbtab");
  if (!SUBS.plans || !SUBS.rows) {
    host.innerHTML = '<section class="card"><p>טוען את המנויים…</p></section>';
    Promise.all([SB.cli.from("plans").select("*").order("sort"), SB.cli.from("subscriptions").select("*").order("created_at", { ascending: false })]).then(function (r) {
      SUBS.plans = r[0] && !r[0].error ? r[0].data : []; SUBS.rows = r[1] && !r[1].error ? r[1].data : [];
      if (r[0].error || r[1].error) SUBS.msg = "שגיאה בטעינה: " + ((r[0].error || r[1].error).message || "");
      if (SB.admTab === "subs") sbAdmSubs(A);
    }); return;
  }
  var c = SUBS.cfg, today = sbToday(), rows = SUBS.rows, in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  var isAct = function (s) { return (s.status === "active" || s.status === "trial") && (!s.ends || s.ends >= today); };
  var act = rows.filter(isAct), soon = act.filter(function (s) { return s.ends && s.ends <= in30; }), unpaid = rows.filter(function (s) { return isAct(s) && !s.paid; });
  var mrr = 0; act.forEach(function (s) { var p = (SUBS.plans || []).filter(function (x) { return x.id === s.plan_id; })[0]; var amt = s.amount != null ? +s.amount : (p ? +p.price : 0); var per = p ? p.period : "month"; mrr += per === "year" ? amt / 12 : (per === "month" ? amt : 0); });
  var covered = {}; act.forEach(function (s) { (s.members || []).forEach(function (e) { covered[String(e).toLowerCase()] = 1; }); });
  var uncovered = (A.users || []).filter(function (u) { return u.status === "approved" && !covered[String(u.email).toLowerCase()] && String(u.email).toLowerCase() !== String(SB_CFG.admin).toLowerCase(); });
  var h = '<section class="card"><h2 style="margin-top:0">מנויים ותוכניות</h2><p class="small">כאן קובעים אם האתר דורש מנוי, מגדירים תוכניות ומחירים, ומנהלים את המנויים של בתי ספר ושל משתמשים. התשלום עצמו נעשה מחוץ לאתר (העברה, אשראי, חשבונית), וכאן מסמנים שהוא התקבל.</p><p class="small" role="status" id="submsg">' + esc(SUBS.msg) + '</p></section>';
  h += '<section class="tiles sbtiles"><div class="tile"><span class="lab">מנויים פעילים</span><b>' + act.length + '</b></div><div class="tile"><span class="lab">מסתיימים ב־30 יום</span><b>' + soon.length + '</b></div><div class="tile"><span class="lab">פעילים שלא שולמו</span><b>' + unpaid.length + '</b></div><div class="tile"><span class="lab">הכנסה חודשית משוערת</span><b>' + Math.round(mrr).toLocaleString("he-IL") + ' ₪</b></div><div class="tile"><span class="lab">חשבונות בלי מנוי</span><b>' + uncovered.length + '</b></div></section>';
  /* settings */
  h += '<section class="card"><h2 style="margin-top:0">הגדרות כלליות</h2><form id="subcf" class="subform">' +
    '<label class="subsw"><input type="checkbox" id="sc_en"' + (c.enforce ? " checked" : "") + '> <b>לדרוש מנוי באתר</b> <span class="small">כשכבוי, כולם משתמשים בכל הכלים בחינם, כמו היום.</span></label>' +
    '<div class="row"><span>מה קורה בלי מנוי</span><button type="button" class="chip" data-sclk="soft" aria-pressed="' + (c.lock !== "hard") + '">רך: הודעה, והכלים בתשלום מוסתרים</button><button type="button" class="chip" data-sclk="hard" aria-pressed="' + (c.lock === "hard") + '">חסום: מסך ׳אין מנוי פעיל׳</button></div>' +
    '<div class="subgrid"><label class="field"><span>ימי ניסיון לחשבון חדש</span><input type="number" id="sc_tr" min="0" max="365" value="' + (c.trial_days || 0) + '"></label><label class="field"><span>להזהיר כמה ימים לפני הסוף</span><input type="number" id="sc_wd" min="0" max="90" value="' + (c.warn_days || 0) + '"></label>' +
    '<label class="field"><span>מייל ליצירת קשר</span><input id="sc_ce" dir="ltr" value="' + esc(c.contact_email || "") + '"></label><label class="field"><span>טלפון ליצירת קשר</span><input id="sc_cp" dir="ltr" value="' + esc(c.contact_phone || "") + '"></label></div>' +
    '<label class="field"><span>ההודעה למשתמש בלי מנוי</span><textarea id="sc_msg" rows="2" maxlength="400">' + esc(c.msg || "") + '</textarea></label>' +
    '<label class="small"><input type="checkbox" id="sc_sp"' + (c.show_plans ? " checked" : "") + '> להציג את התוכניות והמחירים במסך ׳אין מנוי פעיל׳</label>' +
    '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירת ההגדרות</button></div></form></section>';
  /* plans */
  var P2 = SUBS.pedit;
  h += '<section class="card"><div class="adm-tools"><h2 style="margin:0">תוכניות ומחירים</h2><button class="btn sm primary" id="spnew">+ תוכנית חדשה</button></div>';
  if (P2) h += '<form id="spf" class="subform subedit"><h3>' + (P2.id ? "עריכת תוכנית" : "תוכנית חדשה") + '</h3><div class="subgrid">' +
    '<label class="field"><span>שם התוכנית</span><input id="sp_n" maxlength="80" value="' + esc(P2.name || "") + '"></label>' +
    '<label class="field"><span>מחיר</span><input type="number" id="sp_pr" min="0" step="0.01" value="' + (P2.price != null ? P2.price : 0) + '"></label>' +
    '<label class="field"><span>מטבע</span><select id="sp_cu">' + ["ILS", "USD", "EUR"].map(function (x) { return '<option' + (P2.currency === x ? " selected" : "") + '>' + x + '</option>'; }).join("") + '</select></label>' +
    '<label class="field"><span>תקופה</span><select id="sp_pe">' + Object.keys(PERN).map(function (k) { return '<option value="' + k + '"' + (P2.period === k ? " selected" : "") + '>' + PERN[k] + '</option>'; }).join("") + '</select></label>' +
    '<label class="field"><span>אנשי צוות</span><input type="number" id="sp_se" min="0" value="' + (P2.seats != null ? P2.seats : 1) + '"></label>' +
    '<label class="field"><span>תלמידים לכל היותר</span><input type="number" id="sp_lm" min="0" value="' + (P2.learners_max != null ? P2.learners_max : 30) + '"></label>' +
    '<label class="field"><span>ימי ניסיון</span><input type="number" id="sp_td" min="0" value="' + (P2.trial_days || 0) + '"></label>' +
    '<label class="field"><span>סדר הצגה</span><input type="number" id="sp_so" value="' + (P2.sort || 0) + '"></label></div>' +
    '<label class="field"><span>תיאור קצר</span><textarea id="sp_d" rows="2" maxlength="400">' + esc(P2.descr || "") + '</textarea></label>' +
    '<fieldset class="subfeat"><legend>מה כלול בתוכנית</legend>' + FEATS.map(function (f) { return '<label><input type="checkbox" data-spf="' + f[0] + '"' + ((P2.features || []).indexOf(f[0]) >= 0 ? " checked" : "") + '> ' + f[1] + '</label>'; }).join("") + '</fieldset>' +
    '<label class="small"><input type="checkbox" id="sp_ac"' + (P2.active !== false ? " checked" : "") + '> התוכנית פעילה</label> <label class="small"><input type="checkbox" id="sp_pu"' + (P2.public_show !== false ? " checked" : "") + '> מוצגת למשתמשים</label>' +
    '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירה</button><button class="btn quiet" type="button" id="spx">ביטול</button>' + (P2.id ? (SUBS.pdel === P2.id ? '<button class="btn" type="button" id="spdel2">למחוק את התוכנית?</button>' : '<button class="btn quiet" type="button" id="spdel">מחיקה</button>') : '') + '</div></form>';
  h += SUBS.plans.length ? '<div class="subplans">' + SUBS.plans.map(function (p) { var n = rows.filter(function (s) { return s.plan_id === p.id && isAct(s); }).length; return '<div class="subplanw' + (p.active ? '' : ' off') + '">' + subPlanCard(p) + '<p class="small">' + n + ' מנויים פעילים' + (p.active ? '' : ' · לא פעילה') + (p.public_show ? '' : ' · מוסתרת') + '</p><button class="btn sm" data-spe="' + esc(p.id) + '">עריכה</button></div>'; }).join("") + '</div>' : '<p class="small">עוד אין תוכניות. לוחצים ׳תוכנית חדשה׳.</p>';
  h += '</section>';
  /* subscriptions */
  var E = SUBS.edit, q = SUBS.q.toLowerCase(), list = rows.filter(function (s) { return (!SUBS.st || (SUBS.st === "soon" ? (isAct(s) && s.ends && s.ends <= in30) : (SUBS.st === "unpaid" ? isAct(s) && !s.paid : (SUBS.st === "on" ? isAct(s) : s.status === SUBS.st)))) && (!q || (s.org_name + " " + (s.contact_email || "") + " " + (s.members || []).join(" ")).toLowerCase().indexOf(q) >= 0); });
  h += '<section class="card"><div class="adm-tools"><h2 style="margin:0">מנויים</h2><div class="nav-row"><button class="btn sm primary" id="ssnew">+ מנוי חדש</button><button class="btn sm" id="sscsv">ייצוא לאקסל</button></div></div>';
  if (E) {
    var pl = (SUBS.plans || []).filter(function (x) { return x.id === E.plan_id; })[0];
    h += '<form id="ssf" class="subform subedit"><h3>' + (E.id ? "עריכת מנוי" : "מנוי חדש") + '</h3><div class="subgrid">' +
      '<label class="field"><span>שם בית הספר או הלקוח</span><input id="ss_o" maxlength="120" value="' + esc(E.org_name || "") + '"></label>' +
      '<label class="field"><span>איש קשר</span><input id="ss_cn" maxlength="80" value="' + esc(E.contact_name || "") + '"></label>' +
      '<label class="field"><span>מייל איש הקשר</span><input id="ss_ce" dir="ltr" value="' + esc(E.contact_email || "") + '"></label>' +
      '<label class="field"><span>טלפון</span><input id="ss_cp" dir="ltr" value="' + esc(E.contact_phone || "") + '"></label>' +
      '<label class="field"><span>תוכנית</span><select id="ss_pl"><option value="">בלי תוכנית</option>' + SUBS.plans.map(function (p) { return '<option value="' + esc(p.id) + '"' + (E.plan_id === p.id ? " selected" : "") + '>' + esc(p.name) + '</option>'; }).join("") + '</select></label>' +
      '<label class="field"><span>מצב</span><select id="ss_st">' + Object.keys(SUBSTN).map(function (k) { return '<option value="' + k + '"' + (E.status === k ? " selected" : "") + '>' + SUBSTN[k] + '</option>'; }).join("") + '</select></label>' +
      '<label class="field"><span>מתחיל</span><input type="date" id="ss_s" value="' + esc(E.starts || today) + '"></label>' +
      '<label class="field"><span>מסתיים (ריק: בלי סוף)</span><input type="date" id="ss_e" value="' + esc(E.ends || "") + '"></label>' +
      '<label class="field"><span>אנשי צוות (ריק: לפי התוכנית' + (pl ? ', ' + pl.seats : '') + ')</span><input type="number" id="ss_se" min="0" value="' + (E.seats != null ? E.seats : "") + '"></label>' +
      '<label class="field"><span>תלמידים (ריק: לפי התוכנית' + (pl ? ', ' + pl.learners_max : '') + ')</span><input type="number" id="ss_lm" min="0" value="' + (E.learners_max != null ? E.learners_max : "") + '"></label>' +
      '<label class="field"><span>סכום ששולם או שסוכם</span><input type="number" id="ss_am" min="0" step="0.01" value="' + (E.amount != null ? E.amount : "") + '"></label>' +
      '<label class="field"><span>פרטי התשלום (אסמכתה, חשבונית)</span><input id="ss_pn" maxlength="200" value="' + esc(E.pay_note || "") + '"></label></div>' +
      '<label class="small"><input type="checkbox" id="ss_pd"' + (E.paid ? " checked" : "") + '> התשלום התקבל</label> <label class="small"><input type="checkbox" id="ss_ar"' + (E.auto_renew ? " checked" : "") + '> לחדש אוטומטית בסוף התקופה</label>' +
      '<label class="field"><span>המשתמשים במנוי: כתובת מייל בכל שורה</span><textarea id="ss_m" rows="4" dir="ltr">' + esc((E.members || []).join("\n")) + '</textarea></label>' +
      '<div class="row"><span>הוספה מהחשבונות</span><select id="ss_add"><option value="">בחירת חשבון…</option>' + (A.users || []).map(function (u) { return '<option value="' + esc(u.email) + '">' + esc((u.full_name || "") + " · " + u.email) + '</option>'; }).join("") + '</select></div>' +
      '<label class="field"><span>הערות פנימיות</span><textarea id="ss_no" rows="2" maxlength="1000">' + esc(E.notes || "") + '</textarea></label>' +
      '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירה</button><button class="btn quiet" type="button" id="ssx">ביטול</button>' + (E.id ? '<button class="btn" type="button" id="ssren">חידוש לתקופה נוספת</button>' + (SUBS.sdel === E.id ? '<button class="btn" type="button" id="ssdel2">למחוק את המנוי?</button>' : '<button class="btn quiet" type="button" id="ssdel">מחיקה</button>') : '') + '</div></form>';
  }
  h += '<div class="row"><span>הצגה</span>' + [["", "הכול"], ["on", "פעילים"], ["soon", "מסתיימים בקרוב"], ["unpaid", "לא שולמו"], ["trial", "ניסיון"], ["paused", "מושהים"], ["expired", "פג תוקף"], ["cancelled", "בוטלו"]].map(function (x) { return '<button class="chip" data-ssf="' + x[0] + '" aria-pressed="' + (SUBS.st === x[0]) + '">' + x[1] + '</button>'; }).join("") + '</div>' +
    '<label class="field adm-q"><span class="vh">חיפוש</span><input id="ssq" placeholder="חיפוש לפי שם, מייל או משתמש" value="' + esc(SUBS.q) + '"></label>' +
    (list.length ? '<div class="tscroll"><table class="rgtable"><thead><tr><th>לקוח</th><th>תוכנית</th><th>מצב</th><th>תקופה</th><th>משתמשים</th><th>תשלום</th><th></th></tr></thead><tbody>' + list.map(function (s) {
      var exp = s.ends && s.ends < today, st = exp && (s.status === "active" || s.status === "trial") ? "פג תוקף" : SUBSTN[s.status];
      return '<tr><td><b>' + esc(s.org_name) + '</b><br><span class="small">' + esc(s.contact_name || "") + ' ' + esc(s.contact_email || "") + '</span></td><td>' + esc(subPlanName(s.plan_id)) + '</td><td><span class="substat s-' + (exp ? "expired" : s.status) + '">' + st + '</span></td><td class="small">' + esc(new Date(s.starts).toLocaleDateString("he-IL")) + ' – ' + (s.ends ? esc(new Date(s.ends).toLocaleDateString("he-IL")) : "ללא סוף") + '</td><td>' + (s.members || []).length + '</td><td>' + (s.paid ? '✓ ' + (s.amount != null ? Number(s.amount).toLocaleString("he-IL") : "") : '<span class="aplate">לא שולם</span>') + '</td><td><button class="btn sm" data-sse="' + esc(s.id) + '">עריכה</button></td></tr>';
    }).join("") + '</tbody></table></div>' : '<p class="small">אין מנויים להצגה.</p>') + '</section>';
  if (uncovered.length) h += '<section class="card"><h2 style="margin-top:0">חשבונות בלי מנוי פעיל</h2><div class="tscroll"><table class="rgtable"><thead><tr><th>שם</th><th>מייל</th><th>נרשם</th><th>ניסיון</th><th></th></tr></thead><tbody>' + uncovered.map(function (u) {
    var left = Math.ceil((Date.parse(u.created_at) + (c.trial_days || 0) * 864e5 - Date.now()) / 864e5);
    return '<tr><td>' + esc(u.full_name || "—") + '</td><td dir="ltr">' + esc(u.email) + '</td><td class="small">' + esc(new Date(u.created_at).toLocaleDateString("he-IL")) + '</td><td>' + (left > 0 ? "נשארו " + left + " ימים" : "הסתיים") + '</td><td><button class="btn sm" data-ssu="' + esc(u.email) + '" data-ssn="' + esc(u.full_name || "") + '">יצירת מנוי</button></td></tr>';
  }).join("") + '</tbody></table></div></section>';
  host.innerHTML = h; SUBS.msg = "";
  function msg(t) { var e = $("submsg"); if (e) e.textContent = t; window.scrollTo(0, 0); }
  function reload(t) { SUBS.plans = null; SUBS.rows = null; SUBS.msg = t || ""; sbAdmSubs(A); }
  /* settings */
  var lock = c.lock;
  each("[data-sclk]", function (b) { b.addEventListener("click", function () { lock = b.getAttribute("data-sclk"); each("[data-sclk]", function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  $("subcf").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = { enforce: $("sc_en").checked, lock: lock, trial_days: Math.max(0, +$("sc_tr").value || 0), warn_days: Math.max(0, +$("sc_wd").value || 0), contact_email: $("sc_ce").value.trim(), contact_phone: $("sc_cp").value.trim(), msg: $("sc_msg").value.trim() || SUBD.msg, show_plans: $("sc_sp").checked };
    if (v.enforce && !SUBS.plans.some(function (p) { return p.active; })) { msg("לפני שמפעילים דרישת מנוי, יוצרים לפחות תוכנית פעילה אחת."); return; }
    sbCfgPut("subs", v).then(function (r) { if (r && r.error) return msg("השמירה נכשלה: " + (r.error.message || "")); SUBS.cfg = sbMerge(SUBD, v); msg(v.enforce ? "נשמר. מעכשיו האתר דורש מנוי, מלבד בתקופת הניסיון." : "נשמר. האתר פתוח לכולם בלי מנוי."); });
  });
  /* plans */
  $("spnew").addEventListener("click", function () { SUBS.pedit = { active: true, public_show: true, period: "month", currency: "ILS", price: 0, seats: 1, learners_max: 30, features: FEATS.map(function (f) { return f[0]; }) }; sbAdmSubs(A); });
  each("[data-spe]", function (b) { b.addEventListener("click", function () { SUBS.pedit = JSON.parse(JSON.stringify(SUBS.plans.filter(function (p) { return p.id === b.getAttribute("data-spe"); })[0])); SUBS.pdel = null; sbAdmSubs(A); }); });
  if ($("spx")) $("spx").addEventListener("click", function () { SUBS.pedit = null; sbAdmSubs(A); });
  if ($("spdel")) $("spdel").addEventListener("click", function () { SUBS.pdel = P2.id; sbAdmSubs(A); });
  if ($("spdel2")) $("spdel2").addEventListener("click", function () { SB.cli.from("plans").delete().eq("id", P2.id).then(function (r) { SUBS.pedit = null; SUBS.pdel = null; reload(r && r.error ? "המחיקה נכשלה: " + r.error.message : "התוכנית נמחקה. מנויים שהיו בה נשארו בלי תוכנית."); }); });
  if ($("spf")) $("spf").addEventListener("submit", function (e) {
    e.preventDefault();
    var o = { name: $("sp_n").value.trim(), descr: $("sp_d").value.trim() || null, price: Math.max(0, +$("sp_pr").value || 0), currency: $("sp_cu").value, period: $("sp_pe").value, seats: Math.max(0, +$("sp_se").value || 0), learners_max: Math.max(0, +$("sp_lm").value || 0), trial_days: Math.max(0, +$("sp_td").value || 0), sort: +$("sp_so").value || 0, active: $("sp_ac").checked, public_show: $("sp_pu").checked, features: [] };
    each("[data-spf]", function (x) { if (x.checked) o.features.push(x.getAttribute("data-spf")); });
    if (!o.name) { msg("כותבים שם לתוכנית."); return; }
    (P2.id ? SB.cli.from("plans").update(o).eq("id", P2.id) : SB.cli.from("plans").insert(o)).then(function (r) { if (r && r.error) return msg("השמירה נכשלה: " + r.error.message); SUBS.pedit = null; reload("התוכנית נשמרה."); });
  });
  /* subscriptions */
  $("ssnew").addEventListener("click", function () { SUBS.edit = { status: "active", starts: today, members: [], plan_id: (SUBS.plans[0] || {}).id }; SUBS.sdel = null; sbAdmSubs(A); });
  each("[data-ssu]", function (b) { b.addEventListener("click", function () { SUBS.edit = { status: "active", starts: today, members: [b.getAttribute("data-ssu")], contact_email: b.getAttribute("data-ssu"), contact_name: b.getAttribute("data-ssn"), org_name: b.getAttribute("data-ssn") || b.getAttribute("data-ssu"), plan_id: (SUBS.plans[0] || {}).id }; sbAdmSubs(A); window.scrollTo(0, 0); }); });
  each("[data-sse]", function (b) { b.addEventListener("click", function () { SUBS.edit = JSON.parse(JSON.stringify(rows.filter(function (s) { return s.id === b.getAttribute("data-sse"); })[0])); SUBS.sdel = null; sbAdmSubs(A); }); });
  each("[data-ssf]", function (b) { b.addEventListener("click", function () { SUBS.st = b.getAttribute("data-ssf"); sbAdmSubs(A); }); });
  var qi = $("ssq"); qi.addEventListener("input", function () { SUBS.q = qi.value; var pos = qi.selectionStart; sbAdmSubs(A); var n2 = $("ssq"); n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (x) {} });
  $("sscsv").addEventListener("click", function () {
    var qq = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var out = [["לקוח", "איש קשר", "מייל", "טלפון", "תוכנית", "מצב", "מתחיל", "מסתיים", "משתמשים", "שולם", "סכום", "פרטי תשלום", "הערות"]].concat(rows.map(function (s) { return [s.org_name, s.contact_name, s.contact_email, s.contact_phone, subPlanName(s.plan_id), SUBSTN[s.status], s.starts, s.ends || "", (s.members || []).join(" "), s.paid ? "כן" : "לא", s.amount, s.pay_note, s.notes]; }));
    saveFile("מנויים-" + today + ".csv", "﻿" + out.map(function (r) { return r.map(qq).join(","); }).join("\r\n"));
  });
  if (E) {
    $("ssx").addEventListener("click", function () { SUBS.edit = null; sbAdmSubs(A); });
    $("ss_add").addEventListener("change", function () { var v = $("ss_add").value; if (!v) return; var ta = $("ss_m"), cur2 = ta.value.split(/\s+/).filter(Boolean); if (cur2.indexOf(v) < 0) cur2.push(v); ta.value = cur2.join("\n"); $("ss_add").value = ""; });
    if ($("ssdel")) $("ssdel").addEventListener("click", function () { SUBS.sdel = E.id; sbAdmSubs(A); });
    if ($("ssdel2")) $("ssdel2").addEventListener("click", function () { SB.cli.from("subscriptions").delete().eq("id", E.id).then(function (r) { SUBS.edit = null; SUBS.sdel = null; reload(r && r.error ? "המחיקה נכשלה: " + r.error.message : "המנוי נמחק."); }); });
    if ($("ssren")) $("ssren").addEventListener("click", function () {
      var p = SUBS.plans.filter(function (x) { return x.id === $("ss_pl").value; })[0], base = $("ss_e").value && $("ss_e").value > today ? new Date($("ss_e").value) : new Date();
      if (!p || p.period === "once" || p.period === "free") { msg("לתוכנית הזאת אין תקופה לחידוש. משנים את תאריך הסיום ידנית."); return; }
      if (p.period === "year") base.setFullYear(base.getFullYear() + 1); else base.setMonth(base.getMonth() + 1);
      $("ss_e").value = base.toISOString().slice(0, 10); $("ss_st").value = "active"; $("ss_pd").checked = false; msg("תאריך הסיום עודכן ל־" + base.toLocaleDateString("he-IL") + ". מסמנים ׳התשלום התקבל׳ כשמגיע התשלום, ושומרים.");
    });
    $("ssf").addEventListener("submit", function (e) {
      e.preventDefault();
      var mem = $("ss_m").value.split(/[\s,;]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      var bad = mem.filter(function (x) { return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); });
      var num = function (id) { var v = $(id).value; return v === "" ? null : Math.max(0, +v); };
      var o = { org_name: $("ss_o").value.trim(), contact_name: $("ss_cn").value.trim() || null, contact_email: $("ss_ce").value.trim() || null, contact_phone: $("ss_cp").value.trim() || null, plan_id: $("ss_pl").value || null, status: $("ss_st").value, starts: $("ss_s").value || today, ends: $("ss_e").value || null, seats: num("ss_se"), learners_max: num("ss_lm"), amount: num("ss_am"), pay_note: $("ss_pn").value.trim() || null, paid: $("ss_pd").checked, auto_renew: $("ss_ar").checked, members: mem, notes: $("ss_no").value.trim() || null, updated_at: new Date().toISOString() };
      if (!o.org_name) { msg("כותבים את שם הלקוח."); return; }
      if (bad.length) { msg("כתובות לא תקינות: " + bad.join(", ")); return; }
      if (o.ends && o.ends < o.starts) { msg("תאריך הסיום מוקדם מתאריך ההתחלה."); return; }
      var seats = o.seats != null ? o.seats : ((SUBS.plans.filter(function (x) { return x.id === o.plan_id; })[0] || {}).seats);
      (E.id ? SB.cli.from("subscriptions").update(o).eq("id", E.id) : SB.cli.from("subscriptions").insert(o)).then(function (r) { if (r && r.error) return msg("השמירה נכשלה: " + r.error.message); SUBS.edit = null; reload("המנוי נשמר." + (seats != null && mem.length > seats ? " שימו לב: יש " + mem.length + " משתמשים, יותר מ־" + seats + " אנשי הצוות שבתוכנית." : "")); });
    });
  }
}

/* demo tab */
function sbAdmDemo() {
  var host = $("sbtab"), c = JSON.parse(JSON.stringify(DEMO.cfg || DEMOD));
  function L() { return (c.learners || []).map(function (l, i) { return '<div class="demorow"><input data-dln="' + i + '" maxlength="40" value="' + esc(l.name) + '" aria-label="שם"><select data-dls="' + i + '" aria-label="סולם"><option value="read"' + (l.sec !== "write" ? " selected" : "") + '>קריאה</option><option value="write"' + (l.sec === "write" ? " selected" : "") + '>כתיבה</option></select><select data-dll="' + i + '" aria-label="דרגה">' + [1, 2, 3].map(function (x) { return '<option' + (+l.level === x ? " selected" : "") + '>' + x + '</option>'; }).join("") + '</select><select data-dlp="' + i + '" aria-label="מגמה">' + Object.keys(PROFN).map(function (k) { return '<option value="' + k + '"' + (l.prof === k ? " selected" : "") + '>' + PROFN[k] + '</option>'; }).join("") + '</select><button type="button" class="btn sm quiet" data-dlx="' + i + '" aria-label="הסרת ' + esc(l.name) + '">הסרה</button></div>'; }).join(""); }
  function draw(m) {
    host.innerHTML = '<section class="card"><h2 style="margin-top:0">מצב הדגמה</h2><p class="small">כפתור במסך הכניסה שפותח את האתר עם מורה ותלמידים לדוגמה, בלי חשבון. הכול קורה רק בדפדפן של המבקר, ושום דבר לא נשמר בשרת. מתאים להצגה לבתי ספר ולהורים.</p><p class="small" id="demomsg" role="status">' + esc(m || "") + '</p>' +
      '<form id="demof" class="subform"><label class="subsw"><input type="checkbox" id="d_on"' + (c.on ? " checked" : "") + '> <b>ההדגמה פעילה</b> <span class="small">כשכבוי, הכפתור לא מופיע במסך הכניסה.</span></label>' +
      '<div class="subgrid"><label class="field"><span>הכיתוב על הכפתור</span><input id="d_lb" maxlength="40" value="' + esc(c.label) + '"></label><label class="field"><span>כותרת</span><input id="d_ti" maxlength="80" value="' + esc(c.title) + '"></label>' +
      '<label class="field"><span>שם המורה בהדגמה</span><input id="d_te" maxlength="40" value="' + esc(c.teacher) + '"></label><label class="field"><span>זמן הדגמה בדקות</span><input type="number" id="d_mi" min="5" max="240" value="' + c.minutes + '"></label>' +
      '<label class="field"><span>כמה שבועות של נתונים לדוגמה</span><input type="number" id="d_wk" min="2" max="20" value="' + c.weeks + '"></label><label class="field"><span>המסך הראשון</span><select id="d_st"><option value="tdash"' + (c.start !== "plan" ? " selected" : "") + '>לוח המורה</option><option value="plan"' + (c.start === "plan" ? " selected" : "") + '>התוכנית האישית של התלמיד הראשון</option></select></label></div>' +
      '<label class="field"><span>הסבר קצר מתחת לכפתור</span><textarea id="d_in" rows="2" maxlength="300">' + esc(c.intro) + '</textarea></label>' +
      '<label class="field"><span>הפס בראש המסך בזמן ההדגמה</span><input id="d_bn" maxlength="140" value="' + esc(c.banner) + '"></label>' +
      '<fieldset class="subfeat"><legend>מה פתוח בהדגמה</legend>' + FEATS.map(function (f) { return '<label><input type="checkbox" data-dft="' + f[0] + '"' + ((c.feats || []).indexOf(f[0]) >= 0 ? " checked" : "") + '> ' + f[1] + '</label>'; }).join("") + '</fieldset>' +
      '<h3>התלמידים לדוגמה</h3><p class="small">לכל תלמיד: שם, סולם, דרגה ומגמה. המגמה קובעת איך ייראו הגרפים, המבדקים והמטרות.</p><div id="demol">' + L() + '</div><div class="nav-row"><button type="button" class="btn sm" id="d_add">+ תלמיד לדוגמה</button></div>' +
      '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירה</button><button class="btn quiet" type="button" id="d_rs">חזרה לברירת המחדל</button></div>' +
      '<p class="small">כדי לראות את ההדגמה כמו מבקר: פותחים את האתר בחלון גלישה בסתר, ולוחצים על הכפתור במסך הכניסה.</p></form></section>';
    function grab() {
      c.on = $("d_on").checked; c.label = $("d_lb").value.trim() || DEMOD.label; c.title = $("d_ti").value.trim(); c.teacher = $("d_te").value.trim() || DEMOD.teacher; c.minutes = Math.max(5, Math.min(240, +$("d_mi").value || 30)); c.weeks = Math.max(2, Math.min(20, +$("d_wk").value || 8)); c.start = $("d_st").value; c.intro = $("d_in").value.trim(); c.banner = $("d_bn").value.trim() || DEMOD.banner;
      c.feats = []; each("[data-dft]", function (x) { if (x.checked) c.feats.push(x.getAttribute("data-dft")); });
      each("[data-dln]", function (x) { var i = +x.getAttribute("data-dln"); c.learners[i].name = x.value.trim() || ("תלמיד " + (i + 1)); });
      each("[data-dls]", function (x) { c.learners[+x.getAttribute("data-dls")].sec = x.value; });
      each("[data-dll]", function (x) { c.learners[+x.getAttribute("data-dll")].level = +x.value; });
      each("[data-dlp]", function (x) { c.learners[+x.getAttribute("data-dlp")].prof = x.value; });
    }
    $("d_add").addEventListener("click", function () { grab(); if (c.learners.length >= 12) return draw("אפשר עד 12 תלמידים לדוגמה."); c.learners.push({ name: "תלמיד " + (c.learners.length + 1), sec: "read", level: 1, prof: "up" }); draw(); });
    each("[data-dlx]", function (b) { b.addEventListener("click", function () { grab(); c.learners.splice(+b.getAttribute("data-dlx"), 1); draw(); }); });
    $("d_rs").addEventListener("click", function () { c = JSON.parse(JSON.stringify(DEMOD)); draw("הוחזרו הגדרות ברירת המחדל. לוחצים ׳שמירה׳ כדי לקבע."); });
    $("demof").addEventListener("submit", function (e) {
      e.preventDefault(); grab();
      if (!c.learners.length) return draw("צריך לפחות תלמיד אחד לדוגמה.");
      sbCfgPut("demo", c).then(function (r) { if (r && r.error) return draw("השמירה נכשלה: " + r.error.message); DEMO.cfg = sbMerge(DEMOD, c); draw(c.on ? "נשמר. הכפתור מופיע עכשיו במסך הכניסה." : "נשמר. ההדגמה כבויה."); });
    });
  }
  draw();
}

/* weekly email, backup and numbers tab */
function sbAdmBk(A) {
  var host = $("sbtab"), m = SBX.mail || MAILD, now = Date.now(), D = 864e5, mon = new Date(); mon.setDate(1); mon.setHours(0, 0, 0, 0);
  var us = A.users || [], a7 = us.filter(function (u) { return u.last_seen && Date.parse(u.last_seen) >= now - 7 * D; }).length, a30 = us.filter(function (u) { return u.last_seen && Date.parse(u.last_seen) >= now - 30 * D; }).length;
  var L = A.learners || [], la = L.filter(function (x) { return x.last >= now - 7 * D; }).length, pr = 0, cert = 0, wsn = 0, goals = 0, ok = 0, rd = 0;
  L.forEach(function (x) { var p = x.p; pr += (p.aloud || []).filter(function (a) { return a.pr && a.t >= mon; }).length + (p.writes || []).filter(function (a) { return a.pr && a.t >= mon; }).length; cert += (p.certs || []).filter(function (c) { return c.t >= mon; }).length; wsn += (p.ws || []).filter(function (w) { return w.t >= mon; }).length; rd += (p.reads || []).filter(function (w) { return w.t >= mon; }).length;
    (p.goals || []).forEach(function (g) { if (g.auto && !g.closed) { goals++; try { if (apPace(p, g).k === "ok") ok++; } catch (e) {} } }); });
  var byJob = {}; us.forEach(function (u) { var j = u.job || "—"; byJob[j] = (byJob[j] || 0) + 1; });
  var h = '<section class="card"><h2 style="margin-top:0">מדדים</h2><div class="tiles sbtiles"><div class="tile"><span class="lab">חשבונות פעילים ב־7 ימים</span><b>' + a7 + '</b><span class="sub">ב־30 יום: ' + a30 + ' מתוך ' + us.length + '</span></div><div class="tile"><span class="lab">תלמידים פעילים השבוע</span><b>' + la + '</b><span class="sub">מתוך ' + L.length + '</span></div>' +
    '<div class="tile"><span class="lab">מבדקים החודש</span><b>' + pr + '</b></div><div class="tile"><span class="lab">סיפורים שנקראו החודש</span><b>' + rd + '</b></div><div class="tile"><span class="lab">דפי עבודה החודש</span><b>' + wsn + '</b></div><div class="tile"><span class="lab">תעודות החודש</span><b>' + cert + '</b></div><div class="tile"><span class="lab">עומדים בקצב</span><b>' + (goals ? Math.round(ok / goals * 100) + "%" : "—") + '</b><span class="sub">מתוך ' + goals + ' מטרות פעילות</span></div></div>' +
    '<p class="small">חשבונות לפי תפקיד: ' + Object.keys(byJob).map(function (j) { return esc((typeof JOBS === "object" && JOBS[j] ? JOBS[j].n : j)) + " " + byJob[j]; }).join(" · ") + '. פירוט לפי עמודים נמצא בלשונית ׳שימוש באתר׳.</p></section>';
  h += '<section class="card"><h2 style="margin-top:0">מייל שבועי</h2><p class="small">פעם בשבוע נשלח לכל משתמש שהסכים מייל עם סיכום ההתקדמות של התלמידים שלו, ותזכורת על מבדקים שהתאחרו. כל משתמש יכול לכבות את זה באזור האישי. הדיוור דרך Brevo, עד 300 מיילים ביום.</p><p class="small" id="mlmsg" role="status"></p>' +
    '<form id="mlf" class="subform"><label class="subsw"><input type="checkbox" id="ml_on"' + (m.on ? " checked" : "") + '> <b>לשלוח מייל שבועי</b></label><div class="subgrid">' +
    '<label class="field"><span>יום השליחה (בבוקר)</span><select id="ml_d">' + ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"].map(function (d, i) { return i === 6 ? "" : '<option value="' + i + '"' + (+m.day === i ? " selected" : "") + '>יום ' + d + '</option>'; }).join("") + '</select></label>' +
    '<label class="field"><span>נושא המייל</span><input id="ml_s" maxlength="80" value="' + esc(m.subject) + '"></label></div>' +
    '<label class="small"><input type="checkbox" id="ml_p"' + (m.parents ? " checked" : "") + '> להורים</label> <label class="small"><input type="checkbox" id="ml_t"' + (m.staff ? " checked" : "") + '> לאנשי צוות (כולל תזכורות למבדקים)</label>' +
    '<label class="field"><span>שורה בסוף המייל (לא חובה)</span><input id="ml_f" maxlength="200" value="' + esc(m.footer || "") + '"></label>' +
    '<h3>גיבוי</h3><div class="subgrid"><label class="field"><span>יום הגיבוי השבועי</span><select id="ml_bd">' + ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"].map(function (d, i) { return '<option value="' + i + '"' + (+m.backup_day === i ? " selected" : "") + '>יום ' + d + '</option>'; }).join("") + '</select></label><label class="field"><span>כמה גיבויים לשמור</span><input type="number" id="ml_bk" min="2" max="30" value="' + (m.backup_keep || 8) + '"></label></div>' +
    '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירה</button><button class="btn" type="button" id="mltest">שליחת מייל לדוגמה אליי</button></div></form></section>';
  var wa = SBX.wa || {}, wk = function (k) { return wa.on !== false && wa[k] !== false; };
  h += '<section class="card" id="wacard"><h2 style="margin-top:0">עדכונים אוטומטיים</h2><p class="small">עדכון אליך על מה שקורה באתר, בלי פרטים אישיים: בלי שמות, מיילים, טלפונים ותוכן פניות. הפרטים נשארים בלוח הניהול.</p>' +
    '<form id="waf" class="subform"><label class="subsw"><input type="checkbox" id="wa_on"' + (wa.on !== false ? " checked" : "") + '> <b>לשלוח עדכונים</b></label><div style="margin:.3em 0"><b class="small">לאן: </b><label class="small" style="display:inline-block;margin-inline-end:1em"><input type="checkbox" data-wak="mail"' + (wk("mail") ? " checked" : "") + '> למייל שלך</label><label class="small" style="display:inline-block"><input type="checkbox" data-wak="wa"' + (wk("wa") ? " checked" : "") + '> לוואטסאפ' + (SBX.waReady ? "" : " (אחרי חיבור)") + '</label></div><div><b class="small">על מה: </b>' +
    [["signup", "הרשמות חדשות"], ["join", "בקשות הצטרפות"], ["login", "כניסות של מורים ותלמידים"], ["feedback", "פניות מהאתר"], ["daily", "סיכום יומי (בערב)"]].map(function (x) { return '<label class="small" style="display:inline-block;margin-inline-end:1em"><input type="checkbox" data-wak="' + x[0] + '"' + (wk(x[0]) ? " checked" : "") + '> ' + x[1] + '</label>'; }).join("") +
    '</div>' + (SBX.waReady ? '' : '<details class="tip" style="margin:.8em 0"><summary><b>חיבור לוואטסאפ (לא חובה)</b></summary><ol style="margin:.4em 0;padding-inline-start:1.4em"><li>בטלפון, שמור באנשי הקשר את המספר <b dir="ltr">+34 644 97 54 14</b> (CallMeBot).</li><li>שלח לו בוואטסאפ את ההודעה: <b dir="ltr">I allow callmebot to send me messages</b></li><li>תקבל תשובה עם APIKEY (מספר). הדבק אותו כאן ולחץ "חיבור". אם אין תשובה, נסה את <b dir="ltr">+34 644 66 32 62</b>.</li></ol>' +
      '<div class="nav-row"><label class="field" style="flex:1;margin:0"><span>APIKEY</span><input id="wa_key" dir="ltr" inputmode="numeric" autocomplete="off"></label><button class="btn primary" type="button" id="wakey">חיבור</button></div></details>') +
    '<div class="nav-row"><button class="btn primary" type="submit">' + IC.save + 'שמירה</button><button class="btn" type="button" id="watest">שליחת עדכון בדיקה</button><button class="btn" type="button" id="wadaily">שליחת סיכום עכשיו</button></div><p class="small" id="wamsg" aria-live="polite"></p></form></section>';
  h += '<section class="card"><div class="adm-tools"><h2 style="margin:0">גיבויים</h2><button class="btn sm primary" id="bknow">גיבוי עכשיו</button></div><p class="small">גיבוי של כל הנתונים: חשבונות, תלמידים, הערכות, מודעות, מנויים והגדרות. נשמר בתיקייה פרטית בשרת, ורק המנהל יכול להוריד אותו.</p><p class="small" id="bkmsg" role="status">' + esc(SBX.bkmsg) + '</p><div id="bklist">' +
    (SBX.bk ? (SBX.bk.length ? '<table class="rgtable"><thead><tr><th>קובץ</th><th>גודל</th><th></th></tr></thead><tbody>' + SBX.bk.map(function (f) { return '<tr><td dir="ltr">' + esc(f.name) + '</td><td>' + Math.round((f.size || 0) / 1024) + ' KB</td><td><button class="btn sm" data-bkg="' + esc(f.name) + '">הורדה</button></td></tr>'; }).join("") + '</tbody></table>' : '<p class="small">עוד אין גיבויים.</p>') : '<p class="small">טוען…</p>') + '</div></section>';
  host.innerHTML = h; SBX.bkmsg = "";
  function call(body) { return SB.cli.functions.invoke("mailer", { body: body }).then(function (r) { return (r && r.data) || { error: (r && r.error && r.error.message) || "error" }; }, function (e) { return { error: String(e && e.message || e) }; }); }
  if (!SBX.bk) call({ action: "backup_list" }).then(function (d) { SBX.bk = d.files || []; if (d.error) SBX.bkmsg = "לא הצלחתי לקרוא את רשימת הגיבויים."; if (SB.admTab === "bk") sbAdmBk(A); });
  $("mlf").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = { on: $("ml_on").checked, day: +$("ml_d").value, subject: $("ml_s").value.trim() || MAILD.subject, parents: $("ml_p").checked, staff: $("ml_t").checked, footer: $("ml_f").value.trim(), backup_day: +$("ml_bd").value, backup_keep: Math.max(2, Math.min(30, +$("ml_bk").value || 8)) };
    sbCfgPut("mail", v).then(function (r) { $("mlmsg").textContent = r && r.error ? "השמירה נכשלה: " + r.error.message : (v.on ? "נשמר. המייל יישלח בכל יום " + ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"][v.day] + " בבוקר." : "נשמר. המייל השבועי כבוי."); SBX.mail = sbMerge(MAILD, v); });
  });
  function wacall(body) { $("wamsg").textContent = "שולח…"; return SB.cli.functions.invoke("wa-notify", { body: body }).then(function (r) { var d = (r && r.data) || {}; $("wamsg").textContent = d.ok ? "נשלח" + (d.mail ? " למייל" : "") + (d.mail && d.wa ? " ול" : (d.wa ? " ל" : "")) + (d.wa ? "וואטסאפ" : "") + "." : (d.why === "no_secret" ? "השליחה נכשלה. ודא שלפחות ערוץ אחד מסומן." : "השליחה נכשלה" + (d.why ? ": " + d.why : ".")); }, function () { $("wamsg").textContent = "השליחה נכשלה."; }); }
  if (!SBX.wa) sbCfgGet("wa").then(function (v) { SBX.wa = v || {}; if (SB.admTab === "bk" && v) sbAdmBk(A); });
  if (SBX.waReady == null) SB.cli.functions.invoke("wa-notify", { body: { action: "status" } }).then(function (r) { var d = r && r.data; if (d && d.ok) { SBX.waReady = !!d.ready; if (SBX.waReady && SB.admTab === "bk") sbAdmBk(A); } }, function () {});
  if ($("wakey")) $("wakey").addEventListener("click", function () {
    var k = $("wa_key").value.trim(); if (!k) { $("wamsg").textContent = "הדבק את ה־APIKEY שקיבלת מהבוט."; return; }
    $("wamsg").textContent = "מחבר…";
    SB.cli.functions.invoke("wa-notify", { body: { action: "setkey", apikey: k } }).then(function (r) { var d = (r && r.data) || {}; if (d.ok) { SBX.waReady = true; sbAdmBk(A); $("wamsg").textContent = "מחובר! נשלחה אליך הודעה בוואטסאפ."; } else $("wamsg").textContent = d.error === "bad_key" || (r && r.error) ? "המפתח לא נראה תקין. העתק רק את המספר שקיבלת." : "המפתח נשמר, אבל השליחה נכשלה" + (d.why ? ": " + d.why : "") + ". ודא ששלחת את הודעת ההפעלה לבוט."; }, function () { $("wamsg").textContent = "החיבור נכשל."; });
  });
  $("waf").addEventListener("submit", function (e) {
    e.preventDefault(); var v = { on: $("wa_on").checked };
    each("[data-wak]", function (c) { v[c.getAttribute("data-wak")] = c.checked; });
    sbCfgPut("wa", v).then(function (r) { if (r && r.error) $("wamsg").textContent = "השמירה נכשלה: " + r.error.message; else { SBX.wa = v; $("wamsg").textContent = "נשמר."; } });
  });
  $("watest").addEventListener("click", function () { wacall({ action: "test" }); });
  $("wadaily").addEventListener("click", function () { wacall({ action: "daily_now" }); });
  $("mltest").addEventListener("click", function () { $("mlmsg").textContent = "שולח…"; call({ action: "mail_test" }).then(function (d) { $("mlmsg").textContent = d.ok ? "נשלח מייל לדוגמה אל " + (d.to || "המנהל") + "." : "השליחה לא הצליחה" + (d.error ? ": " + d.error : "."); }); });
  $("bknow").addEventListener("click", function () { $("bkmsg").textContent = "מגבה…"; $("bknow").disabled = true; call({ action: "backup_now" }).then(function (d) { SBX.bk = null; SBX.bkmsg = d.ok ? "הגיבוי נשמר: " + d.name : "הגיבוי נכשל" + (d.error ? ": " + d.error : "."); sbAdmBk(A); }); });
  each("[data-bkg]", function (b) { b.addEventListener("click", function () { call({ action: "backup_url", name: b.getAttribute("data-bkg") }).then(function (d) { if (d.url) { var a = document.createElement("a"); a.href = d.url; a.download = b.getAttribute("data-bkg"); document.body.appendChild(a); a.click(); a.remove(); } else $("bkmsg").textContent = "ההורדה לא הצליחה."; }); }); });
}
